export const dynamic = 'force-dynamic'

import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const orgId = searchParams.get('orgId')
  const days = parseInt(searchParams.get('days') || '30')

  if (!orgId) return NextResponse.json({ error: 'orgId required' }, { status: 400 })

  const since = new Date()
  since.setDate(since.getDate() - days)

  const prevSince = new Date()
  prevSince.setDate(prevSince.getDate() - days * 2)

  // Current period events
  const events = await prisma.event.findMany({
    where: { orgId, createdAt: { gte: since } },
    orderBy: { createdAt: 'asc' },
  })

  // Previous period for comparison
  const prevEvents = await prisma.event.findMany({
    where: { orgId, createdAt: { gte: prevSince, lt: since } },
  })

  // KPIs
  const totalRevenue = events.reduce((s, e) => s + e.revenue, 0)
  const prevRevenue = prevEvents.reduce((s, e) => s + e.revenue, 0)
  const activeUsers = new Set(events.filter(e => ['login', 'signup', 'feature_use'].includes(e.type)).map(e => e.channel + e.createdAt.toDateString())).size
  const prevActiveUsers = new Set(prevEvents.filter(e => ['login', 'signup', 'feature_use'].includes(e.type)).map(e => e.channel + e.createdAt.toDateString())).size
  const signups = events.filter(e => e.type === 'signup').length
  const prevSignups = prevEvents.filter(e => e.type === 'signup').length
  const purchases = events.filter(e => e.type === 'purchase').length
  const conversion = signups > 0 ? (purchases / signups * 100) : 0
  const prevPurchases = prevEvents.filter(e => e.type === 'purchase').length
  const prevConversion = prevSignups > 0 ? (prevPurchases / prevSignups * 100) : 0
  const churns = events.filter(e => e.type === 'churn').length
  const churnRate = activeUsers > 0 ? (churns / activeUsers * 100) : 0
  const prevChurns = prevEvents.filter(e => e.type === 'churn').length
  const prevChurnRate = prevActiveUsers > 0 ? (prevChurns / prevActiveUsers * 100) : 0

  function pctChange(curr: number, prev: number) {
    if (prev === 0) return curr > 0 ? 100 : 0
    return Math.round(((curr - prev) / prev) * 100)
  }

  // Daily time series
  const dailyMap = new Map<string, { revenue: number; users: number; signups: number; events: number }>()
  for (let d = 0; d < days; d++) {
    const date = new Date()
    date.setDate(date.getDate() - (days - 1 - d))
    const key = date.toISOString().split('T')[0]
    dailyMap.set(key, { revenue: 0, users: 0, signups: 0, events: 0 })
  }
  for (const e of events) {
    const key = e.createdAt.toISOString().split('T')[0]
    const entry = dailyMap.get(key)
    if (entry) {
      entry.revenue += e.revenue
      entry.events += 1
      if (e.type === 'signup') entry.signups += 1
      if (['login', 'signup', 'feature_use'].includes(e.type)) entry.users += 1
    }
  }
  const timeSeries = Array.from(dailyMap.entries()).map(([date, data]) => ({ date, ...data }))

  // By channel
  const channelMap = new Map<string, { events: number; revenue: number }>()
  for (const e of events) {
    const entry = channelMap.get(e.channel) || { events: 0, revenue: 0 }
    entry.events += 1
    entry.revenue += e.revenue
    channelMap.set(e.channel, entry)
  }
  const byChannel = Array.from(channelMap.entries()).map(([channel, data]) => ({ channel, ...data })).sort((a, b) => b.events - a.events)

  // Funnel
  const funnelStages = [
    { stage: 'Page Views', count: events.filter(e => e.type === 'page_view').length },
    { stage: 'Sign Ups', count: signups },
    { stage: 'Trial Starts', count: events.filter(e => e.type === 'trial_start').length },
    { stage: 'Purchases', count: purchases },
    { stage: 'Upgrades', count: events.filter(e => e.type === 'upgrade').length },
  ]

  // Recent events
  const recentEvents = events.slice(-50).reverse().map(e => ({
    id: e.id,
    type: e.type,
    channel: e.channel,
    revenue: e.revenue,
    createdAt: e.createdAt,
    projectId: e.projectId,
  }))

  return NextResponse.json({
    kpis: {
      revenue: { value: totalRevenue, change: pctChange(totalRevenue, prevRevenue) },
      activeUsers: { value: activeUsers, change: pctChange(activeUsers, prevActiveUsers) },
      conversion: { value: Math.round(conversion * 10) / 10, change: pctChange(conversion, prevConversion) },
      churnRate: { value: Math.round(churnRate * 10) / 10, change: pctChange(churnRate, prevChurnRate) },
    },
    timeSeries,
    byChannel,
    funnel: funnelStages,
    recentEvents,
    totalEvents: events.length,
  })
}
