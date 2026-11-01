# Pulse — SaaS Analytics Dashboard

> Real-time business intelligence dashboard built by [Zolentix](https://zolentix.com)

![Pulse Dashboard](screenshot.jpg)

## Features

- **Real-time KPIs** — MRR, active users, churn rate, ARPU at a glance
- **Interactive Charts** — Revenue trends, user growth, and churn analysis with Recharts
- **Org Management** — Multi-org switching with team member management
- **Activity Feed** — Live timeline of user signups, upgrades, and cancellations
- **Dark Theme** — Zolentix signature dark/violet design system

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Charts:** Recharts
- **Database:** Prisma ORM + SQLite
- **Fonts:** Space Grotesk + Inter

## Getting Started

```bash
npm install
npx prisma db push
npx prisma db seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the dashboard.

## License

MIT — [Zolentix](https://zolentix.com)
