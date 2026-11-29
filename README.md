# Kira Takip: Rent Tracker Dashboard

[![CI](https://github.com/burkay-erdem/rent-tracker-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/burkay-erdem/rent-tracker-dashboard/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue)

A Turkish-language landlord dashboard built with the Next.js App Router. It shows occupancy, this month's rent collection, overdue tenants and a monthly income/expense chart.

It is the frontend for [**rental-management-api**](https://github.com/burkay-erdem/rental-management-api), and it also runs on its own in **demo mode** with a realistic, generated sample portfolio.

![Dashboard](docs/dashboard.png)

## Highlights

- **Server-first.** Every page is a React Server Component. Data is fetched on the server, and the chart is plain SVG rendered on the server, so the dashboard ships almost no client JavaScript.
- **One data layer, two sources.** `lib/data.ts` serves either the deterministic demo portfolio or the real API, so components never know the difference.
- **Secure session handling.** Login runs as a server action. The JWT is stored in an **httpOnly** cookie and never reaches client-side JavaScript. A `401` from the API sends the user back to `/login`.
- **Built for Turkey.** Amounts are integers in kuruş, formatted as `₺15.000,50`. Percentages use Turkish style (`%87,5`), and month names and the expense categories (aidat, emlak vergisi, DASK) are local.
- **Accessible and responsive.** It uses semantic tables, `aria` labels on navigation and progress bars, and a layout that collapses to a mobile navigation bar.

![Installments](docs/installments.png)

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000, in demo mode by default
```

To use real data, start [rental-management-api](https://github.com/burkay-erdem/rental-management-api) and point the dashboard at it:

```bash
cp .env.example .env.local
# RENTAL_API_URL=http://localhost:3000/api/v1
npm run dev -- -p 3001
```

## Project structure

```
app/
├── (app)/                # authenticated area with sidebar layout
│   ├── page.tsx          # overview: KPIs, income/expense chart, overdue list
│   ├── installments/     # rent schedule with status filters (?status=overdue)
│   └── leases/           # lease cards
└── login/                # server action login, httpOnly cookie
components/               # KPI card, SVG chart, status badge, navigation
lib/
├── data.ts               # data access: demo portfolio or rental-management-api
├── demo-data.ts          # deterministic sample portfolio (seeded PRNG)
├── format.ts             # tr-TR currency, percent and date formatting
└── types.ts              # API response types
test/                     # Vitest unit tests
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build (`output: 'standalone'`, Docker-friendly) |
| `npm test` | Unit tests (formatting, demo data consistency) |
| `npm run typecheck` | TypeScript in strict mode |

## License

MIT © Burkay Erdem
