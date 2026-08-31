import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  date,
  timestamp,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

/**
 * A kind of bookable meeting. The owner defines one or more of these; each
 * gets its own public booking page at /book/[slug].
 */
export const eventTypes = pgTable(
  "event_types",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    durationMinutes: integer("duration_minutes").notNull(),
    // Padding around a booking so back-to-back meetings don't collide —
    // applied when checking overlap, never stored on the booking itself.
    bufferBeforeMinutes: integer("buffer_before_minutes").notNull().default(0),
    bufferAfterMinutes: integer("buffer_after_minutes").notNull().default(0),
    // Inactive event types keep their history but stop accepting bookings
    // and drop out of the public list endpoint.
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [uniqueIndex("event_types_slug_idx").on(table.slug)],
);

/**
 * Recurring weekly availability, in the owner's timezone (see `settings`).
 * More than one row per day is allowed on purpose — a lunch-break gap
 * (9-12, 13-17) is common enough that forcing a single range per day would
 * be a real limitation, not a simplification.
 */
export const weeklyAvailability = pgTable(
  "weekly_availability",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // 0 = Sunday .. 6 = Saturday, matching JS Date#getDay().
    dayOfWeek: integer("day_of_week").notNull(),
    // Minutes since local midnight — avoids a `time` column's ambiguous
    // timezone interpretation.
    startMinute: integer("start_minute").notNull(),
    endMinute: integer("end_minute").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("weekly_availability_day_idx").on(table.dayOfWeek)],
);

/**
 * A one-off exception to the weekly pattern: a holiday (`isClosed`), or a
 * date with different hours than usual. When present, an override replaces
 * that date's weekly rules entirely rather than merging with them.
 */
export const availabilityOverrides = pgTable(
  "availability_overrides",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // A calendar date in the owner's timezone, stored with no time
    // component so it never shifts across a UTC day boundary.
    date: date("date", { mode: "string" }).notNull(),
    isClosed: boolean("is_closed").notNull().default(false),
    startMinute: integer("start_minute"),
    endMinute: integer("end_minute"),
    // Owner-facing only ("Public holiday") — never shown to visitors.
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [uniqueIndex("availability_overrides_date_idx").on(table.date)],
);

/**
 * A confirmed (or cancelled) booking of an event type. `cancelToken` is the
 * proof a visitor needs to cancel their own booking without an account.
 *
 * Overlap safety is NOT enforced here in the schema alone — see the
 * `bookings_no_overlap` exclusion constraint applied by hand after
 * `drizzle-kit push` (documented in the README), since Drizzle doesn't model
 * generated columns or GiST exclusion constraints natively.
 */
export const bookings = pgTable(
  "bookings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    eventTypeId: uuid("event_type_id")
      .notNull()
      .references(() => eventTypes.id, { onDelete: "cascade" }),
    inviteeName: text("invitee_name").notNull(),
    inviteeEmail: text("invitee_email").notNull(),
    notes: text("notes"),
    startAt: timestamp("start_at", { withTimezone: true }).notNull(),
    endAt: timestamp("end_at", { withTimezone: true }).notNull(),
    status: text("status").notNull().default("confirmed"), // "confirmed" | "cancelled"
    cancelToken: text("cancel_token").notNull(),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    // Set after a successful Google Calendar event.insert, so cancellation
    // can delete the same event. Null when Google Calendar isn't connected,
    // or the sync attempt failed — a sync hiccup never blocks the booking
    // itself (see src/lib/google-calendar.ts).
    googleEventId: text("google_event_id"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("bookings_cancel_token_idx").on(table.cancelToken),
    // Every slot/overlap query filters by event type + time range.
    index("bookings_event_type_time_idx").on(table.eventTypeId, table.startAt),
  ],
);

/**
 * A singleton row (id is always 1, enforced in application code — see
 * `src/lib/settings.ts`) holding the owner's identity and booking-wide
 * rules. One row because this is a single-owner tool: there is no
 * multi-tenant concept here.
 */
export const settings = pgTable("settings", {
  id: integer("id").primaryKey().default(1),
  ownerName: text("owner_name").notNull().default(""),
  // Where booking notifications and the "someone booked" copy go.
  ownerEmail: text("owner_email").notNull().default(""),
  timezone: text("timezone").notNull().default("UTC"), // IANA name, e.g. "Europe/London"
  // Can't book a slot starting sooner than this from now.
  minNoticeMinutes: integer("min_notice_minutes").notNull().default(60),
  // Can't book further out than this many days.
  maxAdvanceDays: integer("max_advance_days").notNull().default(60),
  // Google Calendar two-way sync. `googleRefreshToken` presence is what
  // "connected" means — it's the one that doesn't expire on its own.
  // `googleAccessToken`/`googleTokenExpiresAt` are refreshed on demand by
  // `getValidAccessToken()` (src/lib/google-calendar.ts) rather than at a
  // fixed interval, since Google exposes no push-expiry notification.
  googleAccessToken: text("google_access_token"),
  googleRefreshToken: text("google_refresh_token"),
  googleTokenExpiresAt: timestamp("google_token_expires_at", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/**
 * One row per public-API attempt (booking creation or a slot lookup),
 * keyed by caller IP — the source of truth for per-IP rate limiting (see
 * `src/lib/rate-limit.ts`). Logged regardless of outcome, since a spammer
 * sending malformed requests shouldn't dodge the count by never producing
 * a real booking. Rows older than the longest limiter window are deleted
 * opportunistically after each check, so this never needs its own cron.
 */
export const apiRequestLog = pgTable(
  "api_request_log",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ip: text("ip").notNull(),
    kind: text("kind").notNull(), // "booking" | "slots"
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("api_request_log_kind_ip_time_idx").on(table.kind, table.ip, table.createdAt)],
);

export const eventTypesRelations = relations(eventTypes, ({ many }) => ({
  bookings: many(bookings),
}));

export const bookingsRelations = relations(bookings, ({ one }) => ({
  eventType: one(eventTypes, {
    fields: [bookings.eventTypeId],
    references: [eventTypes.id],
  }),
}));
