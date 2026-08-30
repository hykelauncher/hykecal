import { fromZonedTime, toZonedTime } from "date-fns-tz";

/**
 * Computing when a booking can actually happen: weekly rules, minus date
 * overrides, minus buffers around existing bookings. Pure — no DB access —
 * so it's directly unit-testable (see availability.test.ts) and the only
 * place timezone math happens.
 *
 * Timezone correctness is the entire reason for `date-fns-tz` here rather
 * than hand-rolled `Date` arithmetic: converting "9:00 AM in
 * America/New_York" to a UTC instant needs that date's DST-aware offset,
 * which changes twice a year. Getting this wrong means either double-booking
 * or an owner's real availability silently shifting by an hour.
 *
 * One care point for anyone touching this file: `toZonedTime(utcDate, tz)`
 * returns a `Date` whose *local* (non-UTC) getters — `getDate()`,
 * `getDay()`, `getHours()` — read as the wall-clock time in `tz`, regardless
 * of the process's own system timezone. Its UTC getters do NOT. Verified
 * directly against `formatInTimeZone` before relying on it here.
 */

export type WeeklyRule = { dayOfWeek: number; startMinute: number; endMinute: number };
export type Override = {
  date: string; // "YYYY-MM-DD"
  isClosed: boolean;
  startMinute: number | null;
  endMinute: number | null;
};
export type BusyRange = { start: Date; end: Date }; // already buffer-expanded, UTC instants
export type EventTypeShape = {
  durationMinutes: number;
  bufferBeforeMinutes: number;
  bufferAfterMinutes: number;
};

const DAY_MS = 24 * 60 * 60 * 1000;

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function dateKeyFromUtcCalendarCursor(cursorMs: number): string {
  const d = new Date(cursorMs);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

function minutesToHHMMSS(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${pad(h)}:${pad(m)}:00`;
}

/** Windows (in minutes-since-midnight) that apply on one calendar date. */
function windowsForDate(
  dateKey: string,
  dayOfWeek: number,
  weeklyByDay: Map<number, WeeklyRule[]>,
  overridesByDate: Map<string, Override>,
): { start: number; end: number }[] {
  const override = overridesByDate.get(dateKey);
  if (override) {
    if (override.isClosed) return [];
    return [{ start: override.startMinute!, end: override.endMinute! }];
  }
  return (weeklyByDay.get(dayOfWeek) ?? []).map((r) => ({
    start: r.startMinute,
    end: r.endMinute,
  }));
}

function overlapsAnyBusy(start: Date, end: Date, busy: BusyRange[]): boolean {
  return busy.some((b) => start < b.end && end > b.start);
}

export function computeAvailableSlots(params: {
  weeklyRules: WeeklyRule[];
  overrides: Override[];
  busy: BusyRange[];
  eventType: EventTypeShape;
  timezone: string;
  rangeStart: Date;
  rangeEnd: Date;
  minNoticeMinutes: number;
  now?: Date;
}): Date[] {
  const {
    weeklyRules,
    overrides,
    busy,
    eventType,
    timezone,
    rangeStart,
    rangeEnd,
    minNoticeMinutes,
  } = params;
  const now = params.now ?? new Date();
  const earliestBookable = now.getTime() + minNoticeMinutes * 60_000;

  const overridesByDate = new Map(overrides.map((o) => [o.date, o]));
  const weeklyByDay = new Map<number, WeeklyRule[]>();
  for (const rule of weeklyRules) {
    const list = weeklyByDay.get(rule.dayOfWeek) ?? [];
    list.push(rule);
    weeklyByDay.set(rule.dayOfWeek, list);
  }

  const startLocal = toZonedTime(rangeStart, timezone);
  const endLocal = toZonedTime(rangeEnd, timezone);
  // A pure calendar-date cursor built with Date.UTC — its UTC getters are
  // unambiguous here because no timezone conversion is involved: once the
  // Y/M/D components are fixed, "what weekday is this" doesn't depend on TZ.
  const startCursor = Date.UTC(startLocal.getFullYear(), startLocal.getMonth(), startLocal.getDate());
  const endCursor = Date.UTC(endLocal.getFullYear(), endLocal.getMonth(), endLocal.getDate());

  const stepMs = eventType.durationMinutes * 60_000;
  const bufferBeforeMs = eventType.bufferBeforeMinutes * 60_000;
  const bufferAfterMs = eventType.bufferAfterMinutes * 60_000;

  const slots: Date[] = [];

  for (let cursor = startCursor; cursor <= endCursor; cursor += DAY_MS) {
    const dateKey = dateKeyFromUtcCalendarCursor(cursor);
    const dayOfWeek = new Date(cursor).getUTCDay();
    const windows = windowsForDate(dateKey, dayOfWeek, weeklyByDay, overridesByDate);

    for (const window of windows) {
      const windowStart = fromZonedTime(
        `${dateKey} ${minutesToHHMMSS(window.start)}`,
        timezone,
      ).getTime();
      const windowEnd = fromZonedTime(
        `${dateKey} ${minutesToHHMMSS(window.end)}`,
        timezone,
      ).getTime();

      for (let slotStart = windowStart; slotStart + stepMs <= windowEnd; slotStart += stepMs) {
        const slotEnd = slotStart + stepMs;
        if (slotStart < earliestBookable) continue;
        if (slotStart < rangeStart.getTime() || slotStart > rangeEnd.getTime()) continue;

        const expandedStart = new Date(slotStart - bufferBeforeMs);
        const expandedEnd = new Date(slotEnd + bufferAfterMs);
        if (overlapsAnyBusy(expandedStart, expandedEnd, busy)) continue;

        slots.push(new Date(slotStart));
      }
    }
  }

  return slots.sort((a, b) => a.getTime() - b.getTime());
}

/**
 * Whether one specific instant is bookable — the fast, friendly pre-check
 * `POST /api/v1/bookings` runs before the database's exclusion constraint
 * has the final say (see sql/booking-exclusion-constraint.sql). Reuses
 * `computeAvailableSlots` over a single-day window rather than duplicating
 * the windowing logic, so there is exactly one implementation of "what
 * counts as available" to keep correct.
 */
export function isSlotBookable(params: {
  weeklyRules: WeeklyRule[];
  overrides: Override[];
  busy: BusyRange[];
  eventType: EventTypeShape;
  timezone: string;
  slotStart: Date;
  minNoticeMinutes: number;
  now?: Date;
}): boolean {
  const dayStart = new Date(params.slotStart.getTime() - DAY_MS);
  const dayEnd = new Date(params.slotStart.getTime() + DAY_MS);
  const slots = computeAvailableSlots({
    weeklyRules: params.weeklyRules,
    overrides: params.overrides,
    busy: params.busy,
    eventType: params.eventType,
    timezone: params.timezone,
    rangeStart: dayStart,
    rangeEnd: dayEnd,
    minNoticeMinutes: params.minNoticeMinutes,
    now: params.now,
  });
  const target = params.slotStart.getTime();
  return slots.some((s) => s.getTime() === target);
}
