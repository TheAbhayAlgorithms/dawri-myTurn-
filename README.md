# Ehleqli (احلقلي) — Live Barbershop Queue Platform

Skip the waiting room. Customers join a barbershop's digital queue from their phone, track their live number and ETA, and walk in just in time. Barbers run the queue from a simple live dashboard.

---

## Quick Start (Local Demo Mode)

Ehleqli works out of the box with a pre-seeded local demo store (`Abu Khaled Barbers`) when Supabase credentials are not set:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Two-Window Live Demo (Definition of Done)

1. **Window 1 (Barber):** Open [http://localhost:3000/dashboard](http://localhost:3000/dashboard). You will see `#11` in service and `#12`–`#13` waiting.
2. **Window 2 (Customer):** Open [http://localhost:3000/shop/abu-khaled-barbers](http://localhost:3000/shop/abu-khaled-barbers), tap **Join Queue**, enter a name & phone, pick a service, and confirm.
   - You will see **Your no. 14 / Ahead 2 / Your turn in 24 min**.
   - Tap **Notify me when it's time to leave** to enable browser notifications.
3. In **Window 1 (Barber)**, tap **Done** on `#11`.
   - **Window 2 (Customer)** updates live with no refresh to **Ahead 1 / Your turn in 12 min** and fires a notification.

---

## Environment Variables

Copy `.env.example` to `.env.local` for production Supabase & Web Push support:

| Variable | Required | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | For Supabase | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | For Supabase | Supabase anonymous public key |
| `SUPABASE_SERVICE_ROLE_KEY` | For Supabase | Server-side service role key (never expose to client) |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Optional | Web Push VAPID public key |
| `VAPID_PRIVATE_KEY` | Optional | Web Push VAPID private key |
| `VAPID_SUBJECT` | Optional | Contact URI (e.g. `mailto:hello@ehleqli.com`) |
| `TWILIO_ACCOUNT_SID` | Optional | Twilio SID for SMS/WhatsApp fallback |
| `TWILIO_AUTH_TOKEN` | Optional | Twilio auth token |
| `TWILIO_FROM_NUMBER` | Optional | Twilio sender number |

---

## Supabase Setup

1. Create a new Supabase project.
2. Run the migration SQL in `supabase/migrations/0001_initial_schema.sql` in the Supabase SQL Editor (creates `profiles`, `shops`, `services`, `queue_entries`, `waitlist`, `public_queue_entries` view, RLS policies, and Realtime publications).
3. Seed demo data (`Abu Khaled Barbers` + services + sample queue):
   ```bash
   npm run seed
   ```

---

## Deploying to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in **Vercel** (Next.js App Router is auto-detected).
3. Add the environment variables from `.env.example` in **Project Settings → Environment Variables**.
4. Deploy.

---

## Scripts

- `npm run dev` — Start local development server
- `npm test` — Run Vitest unit tests (`src/lib/queue/eta.test.ts`)
- `npm run lint` — Run ESLint
- `npm run build` — Production build
- `npm run seed` — Seed Supabase with demo shop and queue data
