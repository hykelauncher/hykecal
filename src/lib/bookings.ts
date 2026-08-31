import { randomUUID } from "crypto";
import { after } from "next/server";
import { and, eq, gt, lt, ne } from "drizzle-orm";
import { getDb } from "@/db";
import { bookings, eventTypes } from "@/db/schema";
import { isSlotBookable, type BusyRange } from "@/lib/availability";
import { listWeeklyRules, listOverrides } from "@/lib/availability-admin";
import { getSettings } from "@/lib/settings";
import { getEventTypeBySlug } from "@/lib/event-types";
import {
  sendBookingCancelledEmails,
  sendBookingConfirmationToInvitee,
  sendBookingNotificationToOwner,
} from "@/lib/booking-emails";
import { createEvent, deleteEvent, queryFreeBusy } from "@/lib/google-calendar";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Every confirmed booking, across every event type, expanded by *that*
 * booking's own event type's buffers — not the buffers of whatever event
 * type is being booked right now. There is one owner and one calendar; what
 * blocks a new slot is every meeting already on it, padded the way each of
 * those meetings itself asked to be padded.
 */
async function loadBusyRanges(params: {
  rangeStart: Date;
  rangeEnd: Date;
  excludeBookingId?: string;
}): Promise<BusyRange[]> {
  const db = getDb();
  const rows = await db
    .select({
      startAt: bookings.startAt,
      endAt: bookings.endAt,
      bufferBeforeMinutes: eventTypes.bufferBeforeMinutes,
      bufferAfterMinutes: eventTypes.bufferAfterMinutes,
    })
    .from(bookings)
    .innerJoin(eventTypes, eq(bookings.eventTypeId, eventTypes.id))
    .where(
      and(
        eq(bookings.status, "confirmed"),
        gt(bookings.endAt, params.rangeStart),
        lt(bookings.startAt, params.rangeEnd),
        params.excludeBookingId ? ne(bookings.id, params.excludeBookingId) : undefined,
      ),
    );

  const hykecalBusy = rows.map((r) => ({
    start: new Date(r.startAt.getTime() - r.bufferBeforeMinutes * 60_000),
    end: new Date(r.endAt.getTime() + r.bufferAfterMinutes * 60_000),
  }));

  // Google Calendar's own busy times, unbuffered — a meeting already on the
  // owner's real calendar blocks exactly its own span, since it was never
  // created through an event type with buffer settings to apply. Degrades
  // to [] (not connected, or the query failed) rather than throwing, same
  // as every other Google Calendar call in this project.
  const googleBusy = await queryFreeBusy(params.rangeStart, params.rangeEnd);

  return [...hykecalBusy, ...googleBusy];
}

export type CreateBookingInput = {
  eventTypeSlug: string;
  start: string; // ISO instant
  name: string;
  email: string;
  notes?: string;
};

export type CreateBookingResult =
  | { ok: true; booking: typeof bookings.$inferSelect }
  | { ok: false; status: 400 | 404 | 409; error: string };

export async function createBooking(input: CreateBookingInput): Promise<CreateBookingResult> {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const notes = input.notes?.trim() || null;
  const slotStart = new Date(input.start);

  if (!name) return { ok: false, status: 400, error: "Name is required." };
  if (!EMAIL_PATTERN.test(email)) {
    return { ok: false, status: 400, error: "That doesn't look like an email address." };
  }
  if (Number.isNaN(slotStart.getTime())) {
    return { ok: false, status: 400, error: "start must be a valid date/time." };
  }

  const eventType = await getEventTypeBySlug(input.eventTypeSlug);
  if (!eventType || !eventType.active) {
    return { ok: false, status: 404, error: "Unknown or inactive event type." };
  }

  const [settings, weeklyRules, overrides] = await Promise.all([
    getSettings(),
    listWeeklyRules(),
    listOverrides(),
  ]);

  const dayMs = 24 * 60 * 60 * 1000;
  const busy = await loadBusyRanges({
    rangeStart: new Date(slotStart.getTime() - dayMs),
    rangeEnd: new Date(slotStart.getTime() + dayMs),
  });

  const eventTypeShape = {
    durationMinutes: eventType.durationMinutes,
    bufferBeforeMinutes: eventType.bufferBeforeMinutes,
    bufferAfterMinutes: eventType.bufferAfterMinutes,
  };

  const bookable = isSlotBookable({
    weeklyRules,
    overrides,
    busy,
    eventType: eventTypeShape,
    timezone: settings.timezone,
    slotStart,
    minNoticeMinutes: settings.minNoticeMinutes,
  });
  if (!bookable) {
    return { ok: false, status: 409, error: "That time is no longer available." };
  }

  const slotEnd = new Date(slotStart.getTime() + eventType.durationMinutes * 60_000);
  const db = getDb();
  try {
    const [booking] = await db
      .insert(bookings)
      .values({
        eventTypeId: eventType.id,
        inviteeName: name,
        inviteeEmail: email,
        notes,
        startAt: slotStart,
        endAt: slotEnd,
        cancelToken: randomUUID(),
      })
      .returning();

    // The booking is safely recorded by this point, so email runs after the
    // response: the visitor waits on the database, never on a mail
    // provider. `sendEmail` is a no-op unless RESEND_API_KEY is set, and
    // never throws.
    after(async () => {
      await sendBookingConfirmationToInvitee(booking, eventType, settings.timezone);
      await sendBookingNotificationToOwner(
        booking,
        eventType,
        settings.timezone,
        settings.ownerEmail,
      );

      const googleEventId = await createEvent({
        summary: `${eventType.name} with ${booking.inviteeName}`,
        description: booking.notes ?? undefined,
        start: booking.startAt,
        end: booking.endAt,
        attendeeEmail: booking.inviteeEmail,
      });
      if (googleEventId) {
        await db.update(bookings).set({ googleEventId }).where(eq(bookings.id, booking.id));
      }
    });

    return { ok: true, booking };
  } catch {
    // The exclusion constraint is the actual source of truth for
    // overlap-safety — `isSlotBookable` above is only a friendly pre-check,
    // so a concurrent booking for the same window still has to be caught
    // here as a normal "someone got there first" outcome, not a crash.
    return { ok: false, status: 409, error: "That time is no longer available." };
  }
}

export type CancelResult = "ok" | "already-cancelled" | "forbidden" | "not-found";

export async function cancelBooking(params: {
  id: string;
  token?: string; // required for a visitor cancelling their own booking; omit for the owner
}): Promise<CancelResult> {
  const db = getDb();
  const booking = await db.query.bookings.findFirst({
    where: eq(bookings.id, params.id),
    with: { eventType: true },
  });
  if (!booking) return "not-found";
  if (params.token !== undefined && booking.cancelToken !== params.token) return "forbidden";
  if (booking.status === "cancelled") return "already-cancelled";

  await db
    .update(bookings)
    .set({ status: "cancelled", cancelledAt: new Date() })
    .where(eq(bookings.id, params.id));

  after(async () => {
    const settings = await getSettings();
    await sendBookingCancelledEmails(booking, booking.eventType, settings.timezone, settings.ownerEmail);
    if (booking.googleEventId) await deleteEvent(booking.googleEventId);
  });

  return "ok";
}

export { loadBusyRanges };
