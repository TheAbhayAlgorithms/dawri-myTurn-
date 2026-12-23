# Ehleqli (`dawri-myTurn-`)

Live barbershop queue platform where customers join a digital queue from their phone, track their live number and ETA, and barbers manage the queue from a dashboard.

## Key Features

- **Two-Window Local Demo Mode**: Runs out of the box with a pre-seeded in-memory store (`Abu Khaled Barbers`) when Supabase credentials are not configured.
- **Barber Dashboard (`/dashboard`)**: Manage active and waiting customers in real time.
- **Customer QR Queue**: QR code generation (`qrcode.react`) and live ETA tracking.
- **Supabase Backend**: Optional PostgreSQL + Supabase SSR persistence and seeding (`npm run seed`).

## Tech Stack

- **Framework**: Next.js 16.4 (App Router), React 19, TypeScript 5, Tailwind CSS v4
- **Backend**: Supabase (`@supabase/supabase-js`, `@supabase/ssr`)
- **Utilities & Testing**: `qrcode.react`, `lucide-react`, Vitest

## Prerequisites

- Node.js 20+ and npm
- Optional: Supabase project (falls back to local demo store if omitted)

## Installation & Running

```bash
git clone https://github.com/TheAbhayAlgorithms/dawri-myTurn-.git
cd dawri-myTurn-
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the customer view and [http://localhost:3000/dashboard](http://localhost:3000/dashboard) for the barber dashboard.

Available scripts in `package.json`:

- `npm run dev` / `npm run build` / `npm run start` — Next.js dev, production build, and start
- `npm run lint` — Run ESLint
- `npm test` — Run Vitest suite (`vitest run`)
- `npm run seed` — Seed Supabase (`tsx supabase/seed.ts`)

## Environment Variables

Optional for local demo mode; required for Supabase persistence (see `.env.example`):

| Variable | Purpose |
| :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase public anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (used by `supabase/seed.ts` and admin client) |

## Tests

```bash
npm test
```

## Folder Structure

```text
.
├── public/         # Static assets
├── src/            # Next.js App Router pages, components, and Supabase clients
├── supabase/       # Database schema and seed.ts
└── .env.example    # Environment variable template
```

## Contributing

1. Fork the repository and create a feature branch.
2. Run `npm run lint`, `npm test`, and `npm run build` before opening a pull request.
