-- Run once against the database, after `npm run db:push` has created the
-- `bookings` table, via `psql` or the Neon SQL editor. Drizzle doesn't model
-- generated columns or GiST exclusion constraints, so this lives outside
-- schema.ts rather than being expressed (incompletely) there.
--
-- Without this, two concurrent requests booking overlapping times is a plain
-- application-level race: the `isSlotBookable` check in
-- src/lib/availability.ts is only a fast, friendly pre-check for the
-- visitor's sake. This constraint is what actually guarantees no
-- double-booking, no matter how the application code is written or how
-- requests are timed.
--
-- Deliberately NOT partitioned by event_type_id: there is exactly one owner
-- (see src/db/schema.ts's `settings` comment), so a "15 min call" and a
-- "1 hour consult" booked at overlapping times are just as much a
-- double-booking as two of the same event type would be. The constraint
-- covers the owner's whole calendar, not each event type's own slice of it.

CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS time_range tstzrange
  GENERATED ALWAYS AS (tstzrange(start_at, end_at, '[)')) STORED;

ALTER TABLE bookings
  ADD CONSTRAINT bookings_no_overlap
  EXCLUDE USING gist (time_range WITH &&)
  WHERE (status = 'confirmed');
