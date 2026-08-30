# HykeCal

A self-hosted booking/scheduling tool — the thing this exists to replace is
depending on Calendly or Cal.com for a "book a time with me" link. One owner
manages event types and availability; anyone, from any project in any
language, can link to a hosted booking page or call a plain HTTP API to read
availability and create bookings. No SDK, no account system for visitors.

Live: https://hykecal.vercel.app
Repo: https://github.com/hykelauncher/hykecal

## Getting started

```bash
git clone https://github.com/hykelauncher/hykecal.git
cd hykecal
npm install
vercel link                    # links this folder to a Vercel project
vercel integration add neon    # provisions Postgres and pulls DATABASE_URL etc.
vercel env pull                # writes .env.local
```

Then add the three auth secrets (see Environment variables below) to
`.env.local` yourself — nothing generates or displays these for you, since
they're the credentials that guard the whole admin surface:

```bash
# .env.local
ADMIN_PASSWORD=choose-one
SESSION_SECRET=$(openssl rand -hex 32)
HYKECAL_API_KEY=$(openssl rand -hex 32)
```

```bash
npm run db:push        # create the tables
```

Then apply `sql/booking-exclusion-constraint.sql` by hand (`psql`, or the
Neon SQL editor — see "Double-booking is a database guarantee" below for
why it can't be part of `db:push`), and:

```bash
npm run dev             # http://localhost:3000
npm test                # vitest — availability.test.ts
```

Sign in at `/login` with `ADMIN_PASSWORD`, create an event type and some
weekly availability, and `/book/<slug>` is live.

## Ecosystem

HykeCal is designed to be the one thing another project points at, not a
library another project imports:

- **[`hykecal-client`](https://github.com/hykelauncher/hykecal-client)** — a
  published npm package wrapping this API in typed functions
  (`listEventTypes`, `getSlots`, `createBooking`, `admin.*`), for any
  Node.js or browser project.
- **[hykewebcreator](https://github.com/hykelauncher/hykewebcreator)**'s
  Booking plugin uses `hykecal-client` to embed a real booking calendar
  directly on a published site, calling this API straight from the
  visitor's browser — no backend proxy in that project at all.

Nothing here is aware either integration exists — the public API is
CORS-open and self-describing specifically so new integrations never
require a change on this side.

## Stack

| | |
|---|---|
| Framework | Next.js 16 (App Router) |
| Database | Neon Postgres + Drizzle ORM |
| Email | Resend |
| Timezones | `date-fns-tz` |
| Styling | Tailwind CSS v4 |
| Tests | Vitest (slot computation only — see below) |
| Hosting | Vercel |

## Why single-owner

There is exactly one owner. That shapes several decisions: no multi-tenant
`sites` concept, no second Clerk/Auth0 app for one person to log into, and a
`settings` table that's a singleton row rather than one row per account. If
this ever needs to serve more than one owner, that's a real redesign, not a
config flag — the schema, auth, and API all assume one calendar.

## Auth: two credentials, both fail closed

- **Dashboard**: `ADMIN_PASSWORD` logs in and sets a signed, `httpOnly`
  session cookie (`SESSION_SECRET` signs it). No signup, no session table —
  see `src/lib/auth.ts`.
- **API**: `Authorization: Bearer <HYKECAL_API_KEY>` on every
  `/api/v1/admin/*` route, for scripts and other projects calling in
  directly rather than through the dashboard.

With any of `ADMIN_PASSWORD` / `SESSION_SECRET` / `HYKECAL_API_KEY` unset,
that credential can never succeed — a fresh deploy missing its config
exposes nothing rather than defaulting open.

## The public API — the point of this project

Base path `/api/v1/`. No auth, CORS-open (`Access-Control-Allow-Origin: *`)
— call these from a browser in any other project, not just its backend:

- `GET /event-types` — active event types: slug, name, description, duration.
- `GET /event-types/:slug/slots?from=<ISO>&to=<ISO>` — available UTC instants
  in that range (max 31 days).
- `POST /bookings` — `{ eventTypeSlug, start, name, email, notes? }` →
  `201 { id, cancelUrl }`. `409` if the slot's gone, `429` past the hourly
  cap (20/hour, see `src/lib/rate-limit.ts`).
- `DELETE /bookings/:id?token=<cancelToken>` — a visitor cancelling their own
  booking. `204` on success, `403` on a wrong token, `404` if already
  cancelled or missing.

Owner-authenticated (`requireOwner()` — session cookie or bearer key; no
CORS, since a bearer key belongs in a server-to-server call, never exposed
in another origin's browser JS): full CRUD on `/admin/event-types`,
`/admin/availability` (`weekly` full-replace, `overrides` create/delete),
and `/admin/bookings` (list with `from`/`to`/`status` filters, owner-cancel).

## Double-booking is a database guarantee, not an application race

`sql/booking-exclusion-constraint.sql` adds a Postgres `EXCLUDE` constraint
(via `btree_gist`) over every confirmed booking's time range —
**deliberately not partitioned by event type**: there is one owner and one
calendar, so a "15 min call" and a "1 hour consult" booked at overlapping
times are just as much a double-booking as two of the same event type. Run
this by hand against the database after `npm run db:push` — Drizzle doesn't
model generated columns or exclusion constraints, so it lives outside
`schema.ts`.

`isSlotBookable()` (`src/lib/availability.ts`) is only a fast, friendly
pre-check so a visitor gets a normal "that time's gone" instead of a raw
constraint error. The constraint is what actually holds under concurrent
requests — verified directly by inserting an overlapping row at the SQL
level, bypassing the application entirely.

## Slot computation and timezones

`src/lib/availability.ts` is pure (no DB access) and unit-tested
(`npm test`) — weekly rules, minus date overrides (which **replace**, not
merge with, that date's weekly hours), minus existing bookings expanded by
*their own* event type's buffers, filtered by minimum notice.

`date-fns-tz` handles the DST-aware conversion between the owner's local
wall-clock hours and UTC instants — hand-rolled `Date` arithmetic here is a
well-known source of bugs that only show up twice a year. One thing worth
knowing if you touch this file: `toZonedTime(utcDate, tz)` returns a `Date`
whose *local* (non-UTC) getters read as the target zone's wall clock,
regardless of the server's own system timezone — verified directly against
`formatInTimeZone` before relying on it, and there's a DST-transition test
case in `availability.test.ts` covering exactly this.

## Buffers are global, not per event type

A booking's buffer blocks time on the *owner's whole calendar*, not just
against bookings of the same event type — see `loadBusyRanges()` in
`src/lib/bookings.ts`, which joins every confirmed booking to its own event
type for buffer minutes rather than assuming the new booking's buffers apply
everywhere.

## Data model

`src/db/schema.ts` — five tables, no multi-tenant concept (see "Why
single-owner" above):

- **`event_types`** — a kind of bookable meeting: `slug` (unique, used in
  `/book/[slug]`), `name`, `description`, `durationMinutes`,
  `bufferBeforeMinutes`/`bufferAfterMinutes`, `active`.
- **`weekly_availability`** — recurring rules: `dayOfWeek` (0=Sun..6=Sat),
  `startMinute`/`endMinute` (minutes since local midnight). More than one row
  per day is allowed on purpose — a lunch-break gap is a real case.
- **`availability_overrides`** — one-off exceptions keyed by `date`:
  `isClosed`, or `startMinute`/`endMinute` that *replace* (not merge with)
  that date's weekly rules.
- **`bookings`** — `eventTypeId`, invitee name/email/notes, `startAt`/`endAt`,
  `status` (`confirmed`/`cancelled`), `cancelToken` (the proof a visitor
  needs to cancel without an account). See "Double-booking is a database
  guarantee" above for the exclusion constraint that lives outside this file.
- **`settings`** — a singleton row (`id` always `1`): owner name/email,
  `timezone`, `minNoticeMinutes`, `maxAdvanceDays`.

## Directory structure

```
src/
  db/
    schema.ts, index.ts        # Drizzle schema + lazy getDb()
  lib/
    auth.ts                    # session cookie + API key, both fail closed
    availability.ts            # pure slot computation — see below
    availability-admin.ts      # weekly rules / overrides CRUD
    event-types.ts             # event type CRUD, shared by dashboard + API
    bookings.ts                # create/cancel, loadBusyRanges (global buffers)
    booking-emails.ts          # confirmation/cancellation email content
    email.ts                   # Resend wrapper, fail-closed
    settings.ts                # the singleton settings row
    rate-limit.ts              # hourly booking cap
    app-url.ts                 # canonical URL for links in emails
  app/
    login/                     # password → session cookie
    (admin)/                   # gated by the session cookie (layout.tsx)
      dashboard/, event-types/, availability/, bookings/, settings/
    book/[slug]/                # the public booking page + calendar
    cancel/[token]/             # visitor-initiated cancellation
    api/v1/
      event-types/, bookings/   # public, CORS-open
      admin/                    # owner-authenticated, no CORS
sql/
  booking-exclusion-constraint.sql   # applied by hand — see below
```

## Environment variables

- `DATABASE_URL`, `DATABASE_URL_UNPOOLED` — Neon (also pulls in the various
  `PG*`/`POSTGRES_*` variants Neon provisions alongside them)
- `RESEND_API_KEY` — set by the Marketplace integration; `EMAIL_FROM` — the
  sender address, e.g. `HykeCal <hello@yourdomain.com>`. Without
  `EMAIL_FROM` it falls back to Resend's shared `onboarding@resend.dev`,
  which **only delivers to the Resend account's own address**. With
  `RESEND_API_KEY` unset, nothing is sent and nothing is claimed to have
  been sent.
- `ADMIN_PASSWORD`, `SESSION_SECRET`, `HYKECAL_API_KEY` — see Auth above. All
  three fail closed when unset.
- `NEXT_PUBLIC_APP_URL` — the canonical URL used in cancellation links.
  Falls back to `VERCEL_PROJECT_PRODUCTION_URL` automatically, so a fresh
  Vercel deploy never mails out a dead `localhost` link.

```bash
npm run dev            # local dev server
npm run db:push        # push schema.ts changes to Neon (drizzle-kit push)
npm run db:studio      # Drizzle Studio GUI
npm test               # vitest — availability.test.ts
```

After `db:push`, apply `sql/booking-exclusion-constraint.sql` by hand
(`psql`, or the Neon SQL editor) — see above for why it can't live in
`schema.ts`.

## Deploying

```bash
vercel link                            # new project
vercel integration add neon            # provisions Postgres, sets DATABASE_URL etc.
vercel integration add resend          # requires accepting Resend's marketplace
                                        # terms in a browser first — vercel will
                                        # print the URL if this is the first install
vercel env add ADMIN_PASSWORD
vercel env add SESSION_SECRET          # e.g. `openssl rand -hex 32`
vercel env add HYKECAL_API_KEY         # e.g. `openssl rand -hex 32`
vercel env add EMAIL_FROM              # once a domain is verified in Resend
vercel deploy --prod
```

## Known limitations / next steps

- **The dashboard's weekly-hours editor is one range per day.** The data
  model (`weekly_availability`) supports several rows per day — a
  lunch-break gap, say — but the dashboard UI only edits one. Anyone needing
  that can still do it through the API directly.
- **Slots are quantized to the event type's own duration**, starting from
  each window's opening minute. A 20-minute meeting inside a 9:00-17:00
  window won't be offered at every 5-minute mark, only every 20 from 9:00.
  Reasonable for a first version; a separate "slot interval" setting would
  be the natural next step if it turns out to matter.
- **No calendar sync** (Google Calendar, etc.) — availability is only what's
  configured here plus what's already booked here. Anything booked
  elsewhere on the owner's actual calendar isn't known to this tool.
- **No recurring event exceptions beyond date overrides** — a single closed
  day or a day with different hours is supported; a recurring pattern
  change (e.g. "every other Friday") isn't.
