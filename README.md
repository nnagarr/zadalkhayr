# Zad Al-Khayr (زاد الخير)

Food donation and volunteer delivery coordination platform for Sadat City, Egypt, built with Next.js App Router, Prisma (PostgreSQL), and NextAuth v5.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your values:
   - `DATABASE_URL` — PostgreSQL connection string
   - `AUTH_SECRET` — strong random secret (`npx auth secret`)
   - `AUTH_URL` — optional canonical URL (default `http://localhost:3000`)
   - `GOOGLE_SITE_VERIFICATION` — optional Search Console verification token
3. Sync the database schema:
   ```bash
   npm run db:generate
   npm run db:push
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Generate Prisma client and build for production |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type check (`tsc --noEmit`) |
| `npm test` | Run unit tests via Node's built-in test runner |
| `npm run db:studio` | Open Prisma Studio |

## Architecture Overview

- `src/app/` — App Router pages and Server Actions
  - `/` — public landing page (Server Component with small interactive islands)
  - `/donate` — two-step food donation flow (no account required)
  - `/volunteer` — volunteer registration, `/volunteer/pending`, and `/volunteer/dashboard` (split into `components/` tab modules)
  - `/admin` — admin panel split into `components/` tab modules
  - `/profile` — user profile, password change, volunteer settings, and donation history
- `src/components/`
  - `refresh-controls.tsx` — shared manual + interval refresh controls for dashboards
  - `feedback-banner.tsx` — auto-dismissing status banner for dashboard actions
  - `auth-shell.tsx` — shared layout and input primitives for `/login` and `/signup`
- `src/lib/`
  - `validation.ts` — shared Zod schemas, Egyptian phone/national ID rules, Cairo-safe `calculateAge`, `MAX_LENGTHS`
  - `egypt-time.ts` — host-timezone-independent `Africa/Cairo` scheduling, day ranges, and date/time formatters
  - `guards.ts` — DB-verified `requireUser`, `requireAdmin`, `requireVolunteer`, and `isPhoneBlocked` helpers
  - `settings.ts` — singleton `SystemSettings` loader
  - `constants.ts` — site/contact constants, Arabic labels, badge styles, role config, limits, and valid status transitions
  - `rate-limit.ts` — bounded per-process rate limiter and login lockout tracker
- `src/auth.ts` — NextAuth v5 credentials configuration (JWT sessions)
- `prisma/schema.prisma` — PostgreSQL schema (`Donation`, `User`, `Beneficiary`, `HelpRequest`, `BlockedPhone`, `SystemSettings`)
