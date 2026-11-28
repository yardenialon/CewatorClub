# PNIMA · כל ערב, סיפור אחר

Website and booking system for PNIMA, intimate story evenings in Ramat HaSharon (45 seats).
The brief is in [`CLAUDE.md`](CLAUDE.md); the Hebrew brand/booking spec is in [`docs/`](docs/brand-and-booking-spec.he.md).

**Stack:** Next.js 16 (App Router, TypeScript) · Tailwind CSS 4 · Postgres (Supabase in production) · Resend for email · Vercel.

## Run locally

Requires Node 20+ and a Postgres database (local Postgres or a Supabase project).

```bash
npm install
cp .env.example .env.local     # then fill DATABASE_URL, SESSION_SECRET, ADMIN_EMAILS
npm run db:migrate             # creates the tables
npm run db:seed                # the known schedule (pilots, sample public stories, NYE draft)
npm run dev                    # http://localhost:3000
```

For a demo with fictional bookings (never in production): `npx tsx --env-file=.env.local scripts/seed.ts --demo`.

**Admin:** open `/admin`, enter one of the `ADMIN_EMAILS`. A single-use login link (15 min) is emailed.
Without `RESEND_API_KEY` no email leaves the server: in development the login page shows the link directly,
and every email the system "sends" is visible at `/admin/outbox`.

## Checks

```bash
npm run typecheck
npm run lint
npm test          # needs a Postgres test DB: TEST_DATABASE_URL (default postgres://pnima:pnima@localhost:5432/pnima_test)
```

The booking tests run against real Postgres and cover: 12 parties racing for the last seats, a party larger than the
remaining seats (waitlist, never partial), duplicate phone, hold expiry and sweep, hold capped at event start,
late payment after the seats were resold, 12:00 cutoff and custom cutoff, offer-seat from waitlist, manual bookings.

## How booking works

- `src/lib/booking.ts` is the engine. Every write that changes seat usage locks the story row (`select … for update`)
  inside a transaction, so seat math is serialised per story. A partial unique index prevents two active bookings per phone.
- Seats taken = `paid` + `held` whose hold has not expired. Holds expire lazily on every availability read, plus a daily
  sweep via Vercel Cron (`/api/cron/expire-holds`, `CRON_SECRET`; the Hobby plan allows one run a day, on Pro it can run every 15 minutes). Each expiry sends one "hold expired" email.
- Payment is manual in v1 (Bit/PayBox link per story; an owner clicks **סימון שולם**). `src/lib/payments.ts` is the
  seam for an Israeli card provider later; booking logic doesn't change.
- Guests get a private, unguessable page `/booking/[token]` with status, payment instructions and an `.ics` calendar file.
  A second attempt with the same phone never shows booking details on screen; the details are re-sent to the email on file.

## Deploy (Vercel + Supabase)

1. Create a Supabase project. Copy the **pooler** connection string into `DATABASE_URL`, set `DATABASE_SSL=true`.
2. Create the tables and stories once: paste [`db/setup-supabase.sql`](db/setup-supabase.sql) into Supabase → SQL Editor → Run
   (or run `npm run db:setup` from your machine with that `DATABASE_URL`).
3. Import the repo in Vercel, add the env vars from `.env.example`, set the domain `pnima.club`.
4. In Resend, verify the `pnima.club` domain and set `RESEND_API_KEY` and `EMAIL_FROM`.

RLS is enabled on every table with no policies: Supabase's public API can't read or write anything.
The site talks to Postgres only from the server.

## The scroll experience

- **Hero (home):** the soonest *public* story is featured automatically. To change it, publish or reschedule stories in the admin; the animation code never changes.
- **Photos:** in the admin story editor set *צילום האורח* (a public https URL, e.g. from a Supabase Storage public bucket), its focal point (*מיקוד הפנים*) so the face stays inside the arch, alt text, and up to four dish photos for the menu edges. Use only photos the artist or owners approved for publication. Without a photo the arch shows the story's neutral line illustration.
- **Motion code:** `src/components/motion/ThresholdFrame.tsx` (arch → wide frame, reversible function of scroll progress) and `RevealOnView.tsx` (one soft menu-photo reveal). Styles: `.threshold*` and `.edge-photo` in `globals.css`.
- **Draft preview:** while logged in as an owner, a draft's page `/stories/<slug>` opens with a preview banner (form inactive).

## Brand swaps

- **Colours:** `src/app/globals.css`, `:root` block. One place.
- **Logo:** put the SVG in `public/brand/` and set `BRAND_LOGO_SRC` in `src/components/brand/Brand.tsx`.
- **Fonts:** `src/app/layout.tsx` (`next/font`). Share-image fonts: `assets/fonts/` (OFL, Frank Ruhl Libre / Cormorant Garamond).
- **Story images:** only owner-approved photos, set per story in the admin. Until then each story uses a neutral line
  illustration (guitar, chair, microphone, shapes, table, glass, door). No people.
