'use client'

import { useEffect, useState, useCallback } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from 'recharts'

interface KPI {
  value: number
  change: number
}

interface Stats {
  kpis: {
    revenue: KPI
    activeUsers: KPI
    conversion: KPI
    churnRate: KPI
  }
  timeSeries: Array<{ date: string; revenue: number; users: number; signups: number; events: number }>
  byChannel: Array<{ channel: string; events: number; revenue: number }>
  funnel: Array<{ stage: string; count: number }>
  recentEvents: Array<{ id: string; type: string; channel: string; revenue: number; createdAt: string }>
  totalEvents: number
}

const RANGE_OPTIONS = [
  { label: '7d', value: 7 },
  { label: '30d', value: 30 },
  { label: '60d', value: 60 },
  { label: '90d', value: 90 },
]

const METRIC_OPTIONS = ['revenue', 'users', 'signups', 'events'] as const

const EVENT_COLORS: Record<string, string> = {
  page_view: '#94908A',
  signup: '#22D3EE',
  login: '#8B5CF6',
  purchase: '#22C55E',
  trial_start: '#F59E0B',
  feature_use: '#7C3AED',
  upgrade: '#A78BFA',
  churn: '#EF4444',
}

function formatCurrency(n: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)
}

function formatNumber(n: number) {
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k'
  return n.toString()
}

function TrendIcon({ up }: { up: boolean }) {
  return up ? (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M23 6l-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/></svg>
  ) : (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M23 18l-9.5-9.5-5 5L1 6"/><path d="M17 18h6v-6"/></svg>
  )
}

function KPICard({ title, value, change, prefix, suffix, color }: {
  title: string; value: number; change: number; prefix?: string; suffix?: string; color: string
}) {
  const isPositive = title === 'Churn Rate' ? change <= 0 : change >= 0
  return (
    <div className="rounded-2xl border border-pulse-border bg-pulse-surface p-5 transition-all hover:shadow-lg hover:shadow-pulse-violet/5">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-pulse-muted">{title}</span>
        <div className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${isPositive ? 'bg-pulse-success/10 text-pulse-success' : 'bg-pulse-error/10 text-pulse-error'}`}>
          <TrendIcon up={isPositive} />
          {Math.abs(change)}%
        </div>
      </div>
      <div className="mt-3 font-display text-3xl font-bold tracking-tight" style={{ color }}>
        {prefix}{typeof value === 'number' && value >= 1000 && !suffix ? formatNumber(value) : value}{suffix}
      </div>
    </div>
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-pulse-border bg-pulse-ink px-4 py-3 shadow-xl">
      <p className="mb-1 font-mono text-[10px] uppercase tracking-wider text-white/40">{label}</p>
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      {payload.map((p: any) => (
        <p key={p.name} className="text-sm font-semibold" style={{ color: p.color }}>
          {p.name}: {p.name === 'revenue' ? formatCurrency(p.value) : formatNumber(p.value)}
        </p>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [range, setRange] = useState(30)
  const [metric, setMetric] = useState<typeof METRIC_OPTIONS[number]>('revenue')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [eventFilter, setEventFilter] = useState('')
  const [orgId, setOrgId] = useState('')

  const fetchStats = useCallback(async (oid: string) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/stats?orgId=${oid}&days=${range}`)
      const data = await res.json()
      setStats(data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [range])

  useEffect(() => {
    fetch('/api/org').then(r => r.json()).then(data => {
      if (data.orgs?.length) {
        setOrgId(data.orgs[0].id)
        fetchStats(data.orgs[0].id)
      }
    }).catch(() => {})
  }, [])

  useEffect(() => {
    if (orgId) fetchStats(orgId)
  }, [range, orgId, fetchStats])

  const filteredEvents = stats?.recentEvents.filter(e =>
    !eventFilter || e.type.includes(eventFilter) || e.channel.includes(eventFilter)
  ) || []

  const funnelMax = stats?.funnel?.[0]?.count || 1

  return (
    <div className="flex min-h-screen bg-pulse-bg">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-pulse-border bg-pulse-surface transition-transform lg:relative lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center gap-3 border-b border-pulse-border px-5">
          <div className="pulse-gradient grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 6 H18 L7 18 H18" />
            </svg>
          </div>
          <div>
            <span className="font-display text-base font-bold tracking-tight text-pulse-ink">Pulse</span>
            <span className="block font-mono text-[9px] font-medium uppercase tracking-[0.15em] text-pulse-muted">by Zolentix</span>
          </div>
        </div>

        <nav className="space-y-1 p-3">
          <a href="#" className="flex items-center gap-3 rounded-xl bg-pulse-violet/10 px-4 py-2.5 text-sm font-medium text-pulse-violet">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
            Dashboard
          </a>
          <a href="#" className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-pulse-muted hover:bg-pulse-surface-hover hover:text-pulse-ink">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>
            Reports
          </a>
          <a href="#" className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-pulse-muted hover:bg-pulse-surface-hover hover:text-pulse-ink">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
            Alerts
          </a>
          <a href="#" className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-pulse-muted hover:bg-pulse-surface-hover hover:text-pulse-ink">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
            Settings
          </a>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 border-t border-pulse-border p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-8 w-8 place-items-center rounded-full bg-pulse-violet/15 font-mono text-xs font-bold text-pulse-violet">DU</div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium text-pulse-ink">Demo User</div>
              <div className="truncate font-mono text-[10px] text-pulse-muted">demo@pulse.zolentix.com</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-pulse-border bg-pulse-bg/80 px-6 backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <button className="grid h-9 w-9 place-items-center rounded-lg text-pulse-muted hover:bg-pulse-surface-hover lg:hidden" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
            </button>
            <h1 className="font-display text-lg font-bold text-pulse-ink">Dashboard</h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-xl border border-pulse-border bg-pulse-surface p-0.5">
              {RANGE_OPTIONS.map(r => (
                <button
                  key={r.value}
                  onClick={() => setRange(r.value)}
                  className={`rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition-all ${range === r.value ? 'bg-pulse-violet text-white' : 'text-pulse-muted hover:text-pulse-ink'}`}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <button onClick={() => orgId && fetchStats(orgId)} className="grid h-9 w-9 place-items-center rounded-xl border border-pulse-border text-pulse-muted hover:bg-pulse-surface-hover hover:text-pulse-ink">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={loading ? 'animate-spin' : ''}><path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
            </button>
          </div>
        </header>

        <div className="space-y-6 p-6">
          {loading && !stats ? (
            <div className="flex h-64 items-center justify-center">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="animate-spin text-pulse-violet"><path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
            </div>
          ) : stats ? (
            <>
              {/* KPI Cards */}
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <KPICard title="Revenue" value={stats.kpis.revenue.value} change={stats.kpis.revenue.change} prefix="€" color="#22C55E" />
                <KPICard title="Active Users" value={stats.kpis.activeUsers.value} change={stats.kpis.activeUsers.change} color="#22D3EE" />
                <KPICard title="Conversion" value={stats.kpis.conversion.value} change={stats.kpis.conversion.change} suffix="%" color="#8B5CF6" />
                <KPICard title="Churn Rate" value={stats.kpis.churnRate.value} change={stats.kpis.churnRate.change} suffix="%" color="#EF4444" />
              </div>

              {/* Charts row */}
              <div className="grid gap-6 lg:grid-cols-3">
                {/* Main chart */}
                <div className="rounded-2xl border border-pulse-border bg-pulse-surface p-5 lg:col-span-2">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-pulse-ink">Performance</h2>
                    <div className="flex rounded-lg border border-pulse-border bg-pulse-bg p-0.5">
                      {METRIC_OPTIONS.map(m => (
                        <button
                          key={m}
                          onClick={() => setMetric(m)}
                          className={`rounded-md px-3 py-1 font-mono text-[10px] font-medium capitalize tracking-wider transition-all ${metric === m ? 'bg-pulse-violet/10 text-pulse-violet' : 'text-pulse-muted hover:text-pulse-ink'}`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={stats.timeSeries}>
                        <defs>
                          <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.15} />
                            <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                        <XAxis dataKey="date" tick={{ fill: '#94908A', fontSize: 11 }} tickFormatter={v => v.slice(5)} />
                        <YAxis tick={{ fill: '#94908A', fontSize: 11 }} tickFormatter={v => metric === 'revenue' ? `€${formatNumber(v as number)}` : formatNumber(v as number)} />
                        <Tooltip content={<CustomTooltip />} />
                        <Area type="monotone" dataKey={metric} stroke="#7C3AED" strokeWidth={2} fill="url(#grad)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Channel bar chart */}
                <div className="rounded-2xl border border-pulse-border bg-pulse-surface p-5">
                  <h2 className="mb-4 font-display text-base font-bold text-pulse-ink">By Channel</h2>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats.byChannel} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" horizontal={false} />
                        <XAxis type="number" tick={{ fill: '#94908A', fontSize: 11 }} />
                        <YAxis dataKey="channel" type="category" tick={{ fill: '#94908A', fontSize: 11 }} width={70} />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="events" fill="#7C3AED" radius={[0, 6, 6, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Funnel + Recent events */}
              <div className="grid gap-6 lg:grid-cols-2">
                {/* Funnel */}
                <div className="rounded-2xl border border-pulse-border bg-pulse-surface p-5">
                  <h2 className="mb-5 font-display text-base font-bold text-pulse-ink">Conversion Funnel</h2>
                  <div className="space-y-3">
                    {stats.funnel.map((stage, i) => (
                      <div key={stage.stage}>
                        <div className="mb-1 flex items-center justify-between text-sm">
                          <span className="text-pulse-muted">{stage.stage}</span>
                          <span className="font-mono font-semibold text-pulse-ink">{formatNumber(stage.count)}</span>
                        </div>
                        <div className="h-3 overflow-hidden rounded-full bg-pulse-surface-hover">
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{
                              width: `${Math.max((stage.count / funnelMax) * 100, 2)}%`,
                              background: `linear-gradient(90deg, #7C3AED, ${['#8B5CF6','#22D3EE','#F59E0B','#22C55E','#A78BFA'][i] || '#8B5CF6'})`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent events table */}
                <div className="rounded-2xl border border-pulse-border bg-pulse-surface p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-pulse-ink">Recent Events</h2>
                    <div className="relative">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="absolute left-3 top-1/2 -translate-y-1/2 text-pulse-muted"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
                      <input
                        type="text"
                        placeholder="Filter..."
                        value={eventFilter}
                        onChange={e => setEventFilter(e.target.value)}
                        className="h-8 rounded-lg border border-pulse-border bg-pulse-bg pl-8 pr-3 font-mono text-xs text-pulse-ink placeholder:text-pulse-muted focus:border-pulse-violet focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="sticky top-0 bg-pulse-surface font-mono text-[9px] uppercase tracking-wider text-pulse-muted">
                        <tr>
                          <th className="pb-2 font-medium">Type</th>
                          <th className="pb-2 font-medium">Channel</th>
                          <th className="pb-2 font-medium text-right">Revenue</th>
                          <th className="pb-2 font-medium text-right">Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-pulse-border">
                        {filteredEvents.slice(0, 20).map(e => (
                          <tr key={e.id} className="hover:bg-pulse-surface-hover/50">
                            <td className="py-2">
                              <span className="inline-flex items-center gap-1.5">
                                <span className="h-2 w-2 rounded-full" style={{ background: EVENT_COLORS[e.type] || '#94908A' }} />
                                {e.type.replace(/_/g, ' ')}
                              </span>
                            </td>
                            <td className="py-2 text-pulse-muted">{e.channel}</td>
                            <td className="py-2 text-right font-mono">{e.revenue > 0 ? `€${e.revenue}` : '—'}</td>
                            <td className="py-2 text-right text-pulse-muted">{new Date(e.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="rounded-2xl border border-pulse-border bg-pulse-surface p-4 text-center font-mono text-[10px] uppercase tracking-wider text-pulse-muted">
                Pulse Analytics Dashboard &mdash; Built by <a href="https://zolentix.com" className="text-pulse-violet hover:underline">Zolentix</a> &middot; {stats.totalEvents.toLocaleString()} events tracked
              </div>
            </>
          ) : null}
        </div>
      </main>
    </div>
  )
}
