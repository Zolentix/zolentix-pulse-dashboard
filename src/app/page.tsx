'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'

const FEATURES = [
  { num: '01', title: 'Real-time KPIs', desc: 'Revenue, active users, conversion rate, and churn — all updating live with percentage change tracking across configurable time ranges.' },
  { num: '02', title: 'Time-Series Charts', desc: 'Interactive area charts with metric toggles — switch between revenue, users, signups, and events to see performance trends over 7, 30, 60, or 90 days.' },
  { num: '03', title: 'Channel Breakdown', desc: 'Horizontal bar charts showing event distribution and revenue by acquisition channel, so you know where your users come from.' },
  { num: '04', title: 'Conversion Funnel', desc: 'Visual funnel from page view through signup, trial, and purchase — see exactly where and how many users advance at each stage.' },
  { num: '05', title: 'Event Stream', desc: 'Filterable real-time event feed with type badges, channel labels, revenue amounts, and timestamps — the full picture of what just happened.' },
]

const MARQUEE_ITEMS = ['KPI Tracking', 'Time-Series Charts', 'Funnel Analysis', 'Channel Insights', 'Revenue Metrics', 'Event Filtering', 'Multi-Org Support', 'Recharts Visuals']

export default function LandingPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    function resize() { canvas!.width = canvas!.offsetWidth; canvas!.height = canvas!.offsetHeight }
    resize()
    window.addEventListener('resize', resize)

    const particles: Array<{ x: number; y: number; vx: number; vy: number; r: number }> = []
    for (let i = 0; i < 40; i++) {
      particles.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, r: Math.random() * 2 + 1 })
    }

    let raf: number
    function draw() {
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height)
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy
        if (p.x < 0) p.x = canvas!.width; if (p.x > canvas!.width) p.x = 0
        if (p.y < 0) p.y = canvas!.height; if (p.y > canvas!.height) p.y = 0
        ctx!.beginPath(); ctx!.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx!.fillStyle = 'rgba(124,58,237,0.12)'; ctx!.fill()
      })
      particles.forEach((a, i) => {
        particles.slice(i + 1).forEach(b => {
          const d = Math.hypot(a.x - b.x, a.y - b.y)
          if (d < 120) { ctx!.beginPath(); ctx!.moveTo(a.x, a.y); ctx!.lineTo(b.x, b.y); ctx!.strokeStyle = `rgba(124,58,237,${0.04 * (1 - d / 120)})`; ctx!.stroke() }
        })
      })
      raf = requestAnimationFrame(draw)
    }
    draw()

    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [])

  return (
    <div className="min-h-screen bg-pulse-bg text-pulse-ink">
      {/* Floating nav pill */}
      <nav className="fixed left-1/2 top-6 z-50 -translate-x-1/2">
        <div className="flex items-center gap-2 rounded-full border border-pulse-border bg-white/85 px-4 py-3 shadow-lg shadow-black/5 backdrop-blur-xl">
          <a href="https://zolentix.com" className="text-pulse-muted transition-colors hover:text-pulse-violet">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
          </a>
          <span className="px-3 font-display text-base font-extrabold text-pulse-violet">Pulse</span>
          <a href="#dashboard" className="rounded-full px-3.5 py-2 font-body text-[13px] font-medium text-pulse-muted transition-all hover:bg-black/[0.04] hover:text-pulse-ink">Dashboard</a>
          <a href="#features" className="rounded-full px-3.5 py-2 font-body text-[13px] font-medium text-pulse-muted transition-all hover:bg-black/[0.04] hover:text-pulse-ink">Features</a>
          <a href="#stack" className="rounded-full px-3.5 py-2 font-body text-[13px] font-medium text-pulse-muted transition-all hover:bg-black/[0.04] hover:text-pulse-ink">Stack</a>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative flex min-h-screen flex-col justify-center overflow-hidden px-16 pb-24 pt-44">
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full opacity-40" />
        <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none font-display text-[18vw] font-extrabold leading-none" style={{ WebkitTextStroke: '1px rgba(0,0,0,0.04)', color: 'transparent' }}>ANALYTICS</div>

        <div className="relative z-10">
          <div className="mb-10 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.15em] text-pulse-violet">
            <span className="h-2 w-2 animate-pulse rounded-full bg-pulse-violet" />
            SaaS Analytics Platform
          </div>

          <h1 className="mb-12 max-w-4xl font-display text-[clamp(56px,8vw,120px)] font-extrabold leading-[0.95] tracking-[-0.04em]">
            Data<br />
            <span className="pulse-gradient-text">made</span>{' '}
            <em className="font-normal italic">visible</em>
          </h1>

          <div className="flex items-end justify-between gap-12">
            <p className="max-w-md text-[17px] leading-relaxed text-pulse-muted">
              Real-time analytics dashboard that turns raw event data into clear, actionable insights. Built with Next.js, Prisma, and Recharts.
            </p>
            <Link
              href="/app"
              className="group inline-flex items-center gap-2.5 rounded-full bg-pulse-ink px-8 py-4 font-mono text-xs uppercase tracking-[0.06em] text-white transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-pulse-violet/20"
            >
              <span className="relative z-10">Open Dashboard</span>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="relative z-10"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Marquee */}
      <div className="overflow-hidden border-y border-pulse-border py-5">
        <div className="flex gap-12" style={{ animation: 'marquee 25s linear infinite', width: 'max-content' }}>
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={i} className="flex items-center gap-4 whitespace-nowrap font-display text-sm font-bold uppercase tracking-[0.08em] text-pulse-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-pulse-orange" />
              {item}
            </span>
          ))}
        </div>
        <style>{`@keyframes marquee { 0% { transform: translateX(0) } 100% { transform: translateX(-50%) } }`}</style>
      </div>

      {/* Dashboard preview */}
      <section className="px-16 py-28" id="dashboard">
        <div className="mb-12 font-mono text-[11px] uppercase tracking-[0.15em] text-pulse-muted">01 — Live Dashboard</div>
        <div className="relative overflow-hidden rounded-[20px] bg-pulse-ink p-8 shadow-2xl shadow-black/15">
          <div className="absolute left-1/2 top-0 h-1 w-48 -translate-x-1/2 rounded-b bg-gradient-to-r from-pulse-violet to-pulse-orange" />

          {/* Top bar */}
          <div className="mb-6 flex items-center justify-between border-b border-white/[0.06] pb-6">
            <span className="font-display text-base font-bold text-white">Analytics Overview</span>
            <div className="flex gap-2">
              {['24h', '7d', '30d', '90d'].map((p, i) => (
                <span key={p} className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] ${i === 0 ? 'border-pulse-violet bg-pulse-violet text-white' : 'border-white/[0.08] text-white/40'}`}>{p}</span>
              ))}
            </div>
          </div>

          {/* Metric cards */}
          <div className="mb-6 grid grid-cols-4 gap-4">
            {[
              { label: 'Revenue', val: '€12.4K', change: '+18%', spark: '0,28 15,24 30,20 45,22 60,14 75,10 90,16 105,8 120,4' },
              { label: 'Conversion Rate', val: '3.8%', change: '+0.6%', spark: '0,24 15,22 30,20 45,18 60,16 75,14 90,12 105,10 120,6' },
              { label: 'Active Users', val: '842', change: '+12%', spark: '0,20 15,18 30,22 45,16 60,12 75,14 90,10 105,8 120,6' },
              { label: 'Churn Rate', val: '2.1%', change: '-0.3%', spark: '0,8 15,12 30,10 45,16 60,14 75,18 90,20 105,22 120,24' },
            ].map(m => (
              <div key={m.label} className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-5">
                <div className="mb-2 font-mono text-[9px] uppercase tracking-[0.1em] text-white/30">{m.label}</div>
                <div className="font-display text-[28px] font-bold text-white">{m.val}</div>
                <div className={`mt-1 font-mono text-[11px] ${m.change.startsWith('-') ? 'text-pulse-error' : 'text-pulse-success'}`}>{m.change}</div>
                <div className="mt-3 h-8">
                  <svg viewBox="0 0 120 32" className="h-full w-full"><polyline points={m.spark} fill="none" stroke={m.change.startsWith('-') ? '#EF4444' : '#7C3AED'} strokeWidth="2" /></svg>
                </div>
              </div>
            ))}
          </div>

          {/* Chart + List */}
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-6">
              <div className="mb-4 font-mono text-[9px] uppercase tracking-[0.1em] text-white/30">Performance Trend</div>
              <div className="h-40">
                <svg viewBox="0 0 500 160" preserveAspectRatio="none" className="h-full w-full">
                  <defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7C3AED" stopOpacity="0.3"/><stop offset="1" stopColor="#7C3AED" stopOpacity="0"/></linearGradient></defs>
                  <path d="M0,120 C40,100 80,80 120,90 C160,100 200,60 240,50 C280,40 320,70 360,40 C400,10 440,30 500,20 L500,160 L0,160Z" fill="url(#cg)"/>
                  <path d="M0,120 C40,100 80,80 120,90 C160,100 200,60 240,50 C280,40 320,70 360,40 C400,10 440,30 500,20" fill="none" stroke="#7C3AED" strokeWidth="2.5"/>
                  <path d="M0,140 C40,130 80,110 120,120 C160,130 200,100 240,90 C280,80 320,100 360,80 C400,60 440,70 500,60" fill="none" stroke="#F97316" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.5"/>
                </svg>
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-6">
              <div className="mb-4 font-mono text-[9px] uppercase tracking-[0.1em] text-white/30">Top Channels</div>
              {[
                { ch: 'Organic', pct: 92 },
                { ch: 'Direct', pct: 72 },
                { ch: 'Social', pct: 55 },
                { ch: 'Referral', pct: 46 },
                { ch: 'Email', pct: 25 },
              ].map(r => (
                <div key={r.ch} className="flex items-center justify-between border-b border-white/[0.04] py-2.5 text-[13px] text-white/60">
                  <span className="text-white/85">{r.ch}</span>
                  <div className="ml-4 h-1 w-24 rounded-full bg-white/[0.06]">
                    <div className="h-full rounded-full bg-gradient-to-r from-pulse-violet to-pulse-orange" style={{ width: `${r.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features — horizontal scroll */}
      <section className="overflow-hidden py-28" id="features">
        <div className="mb-16 px-16">
          <h2 className="font-display text-[clamp(36px,5vw,56px)] font-extrabold leading-tight tracking-[-0.03em]">
            Everything you need<br />to <em className="font-normal italic pulse-gradient-text">understand</em> your data
          </h2>
        </div>
        <div className="flex gap-6 overflow-x-auto px-16 pb-4" style={{ scrollbarWidth: 'none' }}>
          {FEATURES.map(f => (
            <div key={f.num} className="relative min-w-[380px] flex-shrink-0 overflow-hidden rounded-[20px] border border-pulse-border bg-white p-10 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-black/[0.08]">
              <div className="absolute right-6 top-5 font-display text-7xl font-extrabold leading-none text-black/[0.04]">{f.num}</div>
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-[14px]" style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.08), rgba(249,115,22,0.08))' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
              </div>
              <h3 className="mb-3 font-display text-[22px] font-bold tracking-[-0.02em]">{f.title}</h3>
              <p className="text-sm leading-relaxed text-pulse-muted">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tech stack */}
      <section className="px-16 py-28 text-center" id="stack">
        <h2 className="mb-4 font-display text-[clamp(36px,5vw,48px)] font-extrabold tracking-[-0.03em]">
          Built with the <em className="font-normal italic pulse-gradient-text">best</em>
        </h2>
        <p className="mb-20 text-base text-pulse-muted">Production-ready stack for speed, reliability, and developer experience</p>

        <div className="relative mx-auto h-[400px] w-[400px]">
          <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full">
            {[
              [200, 200, 200, 48],
              [200, 200, 344, 120],
              [200, 200, 344, 280],
              [200, 200, 200, 352],
              [200, 200, 56, 280],
              [200, 200, 56, 120],
            ].map(([x1, y1, x2, y2], i) => (
              <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(0,0,0,0.08)" strokeWidth="1" />
            ))}
          </svg>
          {/* Center node */}
          <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2">
            <div className="pulse-gradient flex h-[72px] w-[72px] items-center justify-center rounded-full font-display text-sm font-bold text-white shadow-lg">Pulse</div>
          </div>
          {/* Orbiting nodes */}
          {[
            { label: 'Next', sub: 'Next.js 14', top: '12%', left: '50%' },
            { label: 'TS', sub: 'TypeScript', top: '30%', left: '86%' },
            { label: 'DB', sub: 'Prisma', top: '70%', left: '86%' },
            { label: 'RC', sub: 'Recharts', top: '88%', left: '50%' },
            { label: 'TW', sub: 'Tailwind', top: '70%', left: '14%' },
            { label: 'SQL', sub: 'SQLite', top: '30%', left: '14%' },
          ].map(n => (
            <div key={n.label} className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2 transition-transform hover:scale-110" style={{ top: n.top, left: n.left }}>
              <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-pulse-border bg-white font-display text-[11px] font-bold shadow-md transition-all hover:border-pulse-violet hover:shadow-lg hover:shadow-pulse-violet/10">{n.label}</div>
              <span className="font-mono text-[10px] tracking-[0.05em] text-pulse-muted">{n.sub}</span>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative px-16 py-48 text-center">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.05), transparent 70%)' }} />
        <h2 className="mb-6 font-display text-[clamp(48px,7vw,88px)] font-extrabold leading-[0.95] tracking-[-0.04em]">
          Stop guessing.<br /><em className="font-normal italic pulse-gradient-text">Start knowing.</em>
        </h2>
        <p className="mx-auto mb-12 max-w-md text-[17px] text-pulse-muted">
          Real-time analytics for your SaaS — revenue, users, funnels, and channels, all in one dashboard.
        </p>
        <Link
          href="/app"
          className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full bg-pulse-ink px-9 py-5 font-mono text-xs uppercase tracking-[0.06em] text-white transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-pulse-violet/30"
        >
          <span className="relative z-10">Open Dashboard</span>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="relative z-10"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </Link>
      </section>

      {/* Footer */}
      <footer className="flex items-center justify-between border-t border-pulse-border px-16 py-12">
        <span className="font-display text-base font-extrabold text-pulse-violet">Pulse</span>
        <div className="flex gap-6">
          {['Docs', 'GitHub', 'Changelog'].map(l => (
            <a key={l} href="#" className="text-[13px] text-pulse-muted transition-colors hover:text-pulse-ink">{l}</a>
          ))}
        </div>
        <span className="font-mono text-[11px] text-pulse-muted">Built with Next.js, TypeScript, Prisma</span>
      </footer>
    </div>
  )
}
