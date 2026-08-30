import { describe, expect, it } from "vitest";
import { fromZonedTime } from "date-fns-tz";
import { computeAvailableSlots, isSlotBookable } from "./availability";

const TZ = "America/New_York";
const EVENT = { durationMinutes: 30, bufferBeforeMinutes: 0, bufferAfterMinutes: 0 };
// Mon-Fri 09:00-17:00.
const WEEKDAY_RULES = [1, 2, 3, 4, 5].map((dayOfWeek) => ({
  dayOfWeek,
  startMinute: 9 * 60,
  endMinute: 17 * 60,
}));

function at(dateKey: string, hhmm: string): Date {
  return fromZonedTime(`${dateKey} ${hhmm}:00`, TZ);
}

describe("computeAvailableSlots", () => {
  it("offers slots only inside a plain weekday window", () => {
    // 2026-09-01 is a Tuesday.
    const slots = computeAvailableSlots({
      weeklyRules: WEEKDAY_RULES,
      overrides: [],
      busy: [],
      eventType: EVENT,
      timezone: TZ,
      rangeStart: at("2026-09-01", "00:00"),
      rangeEnd: at("2026-09-01", "23:59"),
      minNoticeMinutes: 0,
      now: at("2026-08-01", "00:00"), // well before, so notice never filters
    });

    expect(slots[0].getTime()).toBe(at("2026-09-01", "09:00").getTime());
    expect(slots.at(-1)!.getTime()).toBe(at("2026-09-01", "16:30").getTime());
    // 8 hours / 30 min = 16 slots.
    expect(slots).toHaveLength(16);
  });

  it("has no slots on a weekend day with no weekly rule", () => {
    // 2026-09-05 is a Saturday — no weekly rule covers day 6.
    const slots = computeAvailableSlots({
      weeklyRules: WEEKDAY_RULES,
      overrides: [],
      busy: [],
      eventType: EVENT,
      timezone: TZ,
      rangeStart: at("2026-09-05", "00:00"),
      rangeEnd: at("2026-09-05", "23:59"),
      minNoticeMinutes: 0,
      now: at("2026-08-01", "00:00"),
    });
    expect(slots).toHaveLength(0);
  });

  it("an override that closes a date removes all of that day's slots, even a weekday", () => {
    // 2026-09-01 is a Tuesday, normally open 09:00-17:00.
    const slots = computeAvailableSlots({
      weeklyRules: WEEKDAY_RULES,
      overrides: [{ date: "2026-09-01", isClosed: true, startMinute: null, endMinute: null }],
      busy: [],
      eventType: EVENT,
      timezone: TZ,
      rangeStart: at("2026-09-01", "00:00"),
      rangeEnd: at("2026-09-01", "23:59"),
      minNoticeMinutes: 0,
      now: at("2026-08-01", "00:00"),
    });
    expect(slots).toHaveLength(0);
  });

  it("an override with custom hours replaces (not merges with) the weekly rule", () => {
    // 2026-09-05 is a Saturday — no weekly rule, but an override opens it
    // 10:00-12:00 only.
    const slots = computeAvailableSlots({
      weeklyRules: WEEKDAY_RULES,
      overrides: [
        { date: "2026-09-05", isClosed: false, startMinute: 10 * 60, endMinute: 12 * 60 },
      ],
      busy: [],
      eventType: EVENT,
      timezone: TZ,
      rangeStart: at("2026-09-05", "00:00"),
      rangeEnd: at("2026-09-05", "23:59"),
      minNoticeMinutes: 0,
      now: at("2026-08-01", "00:00"),
    });
    expect(slots).toHaveLength(4); // 2 hours / 30 min
    expect(slots[0].getTime()).toBe(at("2026-09-05", "10:00").getTime());
    expect(slots.at(-1)!.getTime()).toBe(at("2026-09-05", "11:30").getTime());
  });

  it("a booking's buffer blocks the slots immediately around it", () => {
    // A 30-min booking at 10:00 with a 15-min buffer on each side should
    // block 09:45-10:45, leaving 09:00-09:30 and 11:00 onward bookable
    // (10:30 is blocked because its buffer-expanded range overlaps 10:45).
    const bookingStart = at("2026-09-01", "10:00");
    const bookingEnd = at("2026-09-01", "10:30");
    const eventWithBuffers = { ...EVENT, bufferBeforeMinutes: 15, bufferAfterMinutes: 15 };

    const slots = computeAvailableSlots({
      weeklyRules: WEEKDAY_RULES,
      overrides: [],
      busy: [{ start: bookingStart, end: bookingEnd }],
      eventType: eventWithBuffers,
      timezone: TZ,
      rangeStart: at("2026-09-01", "09:00"),
      rangeEnd: at("2026-09-01", "12:00"),
      minNoticeMinutes: 0,
      now: at("2026-08-01", "00:00"),
    });

    const slotTimes = slots.map((s) => s.getTime());
    expect(slotTimes).toContain(at("2026-09-01", "09:00").getTime());
    expect(slotTimes).not.toContain(at("2026-09-01", "09:30").getTime());
    expect(slotTimes).not.toContain(at("2026-09-01", "10:00").getTime());
    expect(slotTimes).not.toContain(at("2026-09-01", "10:30").getTime());
    expect(slotTimes).toContain(at("2026-09-01", "11:00").getTime());
  });

  it("produces correctly-spaced UTC instants across a DST transition", () => {
    // America/New_York falls back on 2026-11-01. A 09:00-17:00 rule on the
    // day before and the day after should both start at 09:00 local time,
    // which is a *different* UTC offset (-4 vs -5) — if the walk were doing
    // naive UTC-day arithmetic instead of per-date local conversion, one of
    // these would be off by an hour.
    const beforeRules = [{ dayOfWeek: 6, startMinute: 9 * 60, endMinute: 17 * 60 }]; // Sat
    const afterRules = [{ dayOfWeek: 1, startMinute: 9 * 60, endMinute: 17 * 60 }]; // Mon

    const before = computeAvailableSlots({
      weeklyRules: beforeRules,
      overrides: [],
      busy: [],
      eventType: EVENT,
      timezone: TZ,
      rangeStart: at("2026-10-31", "00:00"),
      rangeEnd: at("2026-10-31", "23:59"),
      minNoticeMinutes: 0,
      now: at("2026-08-01", "00:00"),
    });
    const after = computeAvailableSlots({
      weeklyRules: afterRules,
      overrides: [],
      busy: [],
      eventType: EVENT,
      timezone: TZ,
      rangeStart: at("2026-11-02", "00:00"),
      rangeEnd: at("2026-11-02", "23:59"),
      minNoticeMinutes: 0,
      now: at("2026-08-01", "00:00"),
    });

    expect(before[0].getTime()).toBe(at("2026-10-31", "09:00").getTime());
    expect(after[0].getTime()).toBe(at("2026-11-02", "09:00").getTime());
    // The UTC offset genuinely differs — this is the case that breaks under
    // naive arithmetic.
    expect(before[0].getUTCHours()).not.toBe(after[0].getUTCHours());
  });

  it("respects the minimum-notice window", () => {
    const slots = computeAvailableSlots({
      weeklyRules: WEEKDAY_RULES,
      overrides: [],
      busy: [],
      eventType: EVENT,
      timezone: TZ,
      rangeStart: at("2026-09-01", "00:00"),
      rangeEnd: at("2026-09-01", "23:59"),
      minNoticeMinutes: 60,
      // earliestBookable = 10:15, but slots are quantized to 30-min
      // boundaries from 09:00, so the first one at or after 10:15 is 10:30.
      now: at("2026-09-01", "09:15"),
    });
    expect(slots[0].getTime()).toBe(at("2026-09-01", "10:30").getTime());
  });
});

describe("isSlotBookable", () => {
  it("agrees with computeAvailableSlots for a valid slot", () => {
    const ok = isSlotBookable({
      weeklyRules: WEEKDAY_RULES,
      overrides: [],
      busy: [],
      eventType: EVENT,
      timezone: TZ,
      slotStart: at("2026-09-01", "09:00"),
      minNoticeMinutes: 0,
      now: at("2026-08-01", "00:00"),
    });
    expect(ok).toBe(true);
  });

  it("rejects a slot outside any window", () => {
    const ok = isSlotBookable({
      weeklyRules: WEEKDAY_RULES,
      overrides: [],
      busy: [],
      eventType: EVENT,
      timezone: TZ,
      slotStart: at("2026-09-01", "20:00"),
      minNoticeMinutes: 0,
      now: at("2026-08-01", "00:00"),
    });
    expect(ok).toBe(false);
  });
});
