import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

function hash(pw: string) {
  // Simple hash for seeding — in production use bcrypt
  let h = 0
  for (let i = 0; i < pw.length; i++) {
    h = ((h << 5) - h + pw.charCodeAt(i)) | 0
  }
  return `seeded:${Math.abs(h).toString(36)}`
}

function randomBetween(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function daysAgo(n: number): Date {
  const d = new Date()
  d.setDate(d.getDate() - n)
  d.setHours(randomBetween(6, 22), randomBetween(0, 59), randomBetween(0, 59))
  return d
}

const CHANNELS = ['organic', 'paid', 'referral', 'direct', 'social', 'email']
const EVENT_TYPES = ['page_view', 'signup', 'login', 'purchase', 'trial_start', 'feature_use', 'upgrade', 'churn']

async function main() {
  await prisma.event.deleteMany()
  await prisma.project.deleteMany()
  await prisma.user.deleteMany()
  await prisma.organisation.deleteMany()

  // Create orgs
  const org1 = await prisma.organisation.create({
    data: { name: 'Acme Corp', slug: 'acme' },
  })
  const org2 = await prisma.organisation.create({
    data: { name: 'NovaTech', slug: 'novatech' },
  })

  // Create users
  await prisma.user.create({
    data: {
      email: 'demo@pulse.zolentix.com',
      name: 'Demo User',
      passwordHash: hash('demo1234'),
      role: 'admin',
      orgId: org1.id,
    },
  })
  await prisma.user.create({
    data: {
      email: 'sarah@acme.com',
      name: 'Sarah Chen',
      passwordHash: hash('password'),
      role: 'member',
      orgId: org1.id,
    },
  })
  await prisma.user.create({
    data: {
      email: 'alex@novatech.io',
      name: 'Alex Rivera',
      passwordHash: hash('password'),
      role: 'admin',
      orgId: org2.id,
    },
  })

  // Create projects
  const projects1 = await Promise.all([
    prisma.project.create({ data: { name: 'Web App', orgId: org1.id } }),
    prisma.project.create({ data: { name: 'Mobile App', orgId: org1.id } }),
    prisma.project.create({ data: { name: 'API Platform', orgId: org1.id } }),
  ])
  const projects2 = await Promise.all([
    prisma.project.create({ data: { name: 'Dashboard', orgId: org2.id } }),
    prisma.project.create({ data: { name: 'Landing Page', orgId: org2.id } }),
  ])

  // Generate 90 days of events for org1
  const events = []
  for (let day = 0; day < 90; day++) {
    // More events on weekdays, growth trend
    const dayOfWeek = new Date(daysAgo(day)).getDay()
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6
    const growthFactor = 1 + (90 - day) * 0.008
    const baseCount = isWeekend ? randomBetween(8, 25) : randomBetween(20, 60)
    const eventCount = Math.floor(baseCount * growthFactor)

    for (let i = 0; i < eventCount; i++) {
      const type = randomChoice(EVENT_TYPES)
      let revenue = 0
      if (type === 'purchase') revenue = randomBetween(29, 299)
      if (type === 'upgrade') revenue = randomBetween(50, 499)

      events.push({
        type,
        channel: randomChoice(CHANNELS),
        revenue,
        orgId: org1.id,
        projectId: randomChoice(projects1).id,
        createdAt: daysAgo(day),
        metadata: JSON.stringify({ browser: randomChoice(['Chrome', 'Firefox', 'Safari', 'Edge']), country: randomChoice(['DE', 'NL', 'FR', 'SE', 'GB', 'US']) }),
      })
    }
  }

  // Smaller dataset for org2
  for (let day = 0; day < 60; day++) {
    const count = randomBetween(5, 20)
    for (let i = 0; i < count; i++) {
      const type = randomChoice(EVENT_TYPES)
      events.push({
        type,
        channel: randomChoice(CHANNELS),
        revenue: type === 'purchase' ? randomBetween(19, 99) : 0,
        orgId: org2.id,
        projectId: randomChoice(projects2).id,
        createdAt: daysAgo(day),
        metadata: '{}',
      })
    }
  }

  // Batch insert
  await prisma.event.createMany({ data: events })

  console.log(`Seeded ${events.length} events across 2 orgs`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
