import { escapeHtml, sendEmail } from "@/lib/email";
import { getAppUrl } from "@/lib/app-url";

/**
 * The emails a booking generates: a confirmation to the visitor, a heads-up
 * to the owner, and a cancellation notice to both. Kept apart from
 * `email.ts` — that module knows how to send, this one knows what to say.
 */

export type NotifiableBooking = {
  id: string;
  inviteeName: string;
  inviteeEmail: string;
  notes: string | null;
  startAt: Date;
  cancelToken: string;
};

export type NotifiableEventType = {
  name: string;
  durationMinutes: number;
};

const WRAPPER_OPEN =
  '<div style="font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0f172a;line-height:1.5">';
const WRAPPER_CLOSE = "</div>";
const FOOTER_STYLE =
  'style="margin-top:32px;padding-top:16px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b"';

function formatWhen(startAt: Date, timezone: string): string {
  return startAt.toLocaleString("en-US", {
    timeZone: timezone,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

export async function sendBookingConfirmationToInvitee(
  booking: NotifiableBooking,
  eventType: NotifiableEventType,
  timezone: string,
): Promise<boolean> {
  const when = formatWhen(booking.startAt, timezone);
  const cancelUrl = `${getAppUrl()}/cancel/${booking.cancelToken}`;

  return sendEmail({
    to: booking.inviteeEmail,
    subject: `Confirmed: ${eventType.name}`,
    html:
      WRAPPER_OPEN +
      `<h1 style="font-size:20px;margin:0 0 16px">You're booked</h1>` +
      `<p style="margin:0 0 4px"><strong>${escapeHtml(eventType.name)}</strong></p>` +
      `<p style="margin:0 0 20px;color:#475569">${escapeHtml(when)} · ${eventType.durationMinutes} min</p>` +
      `<p style="margin:0 0 8px;font-size:13px;color:#475569">Need to change plans?</p>` +
      `<p style="margin:0 0 24px"><a href="${cancelUrl}" style="color:#2563eb">Cancel this booking</a></p>` +
      `<p ${FOOTER_STYLE}>This confirms a booking you made — nothing further is needed.</p>` +
      WRAPPER_CLOSE,
    text: [
      `You're booked: ${eventType.name}`,
      `${when} · ${eventType.durationMinutes} min`,
      "",
      `Need to cancel? ${cancelUrl}`,
    ].join("\n"),
  });
}

export async function sendBookingNotificationToOwner(
  booking: NotifiableBooking,
  eventType: NotifiableEventType,
  timezone: string,
  ownerEmail: string,
): Promise<boolean> {
  if (!ownerEmail) return false;
  const when = formatWhen(booking.startAt, timezone);

  return sendEmail({
    to: ownerEmail,
    replyTo: booking.inviteeEmail,
    subject: `New booking: ${eventType.name} with ${booking.inviteeName}`,
    html:
      WRAPPER_OPEN +
      `<h1 style="font-size:20px;margin:0 0 16px">New booking</h1>` +
      `<p style="margin:0 0 4px"><strong>${escapeHtml(eventType.name)}</strong></p>` +
      `<p style="margin:0 0 4px;color:#475569">${escapeHtml(when)} · ${eventType.durationMinutes} min</p>` +
      `<p style="margin:16px 0 4px">${escapeHtml(booking.inviteeName)} — <a href="mailto:${escapeHtml(booking.inviteeEmail)}" style="color:#2563eb">${escapeHtml(booking.inviteeEmail)}</a></p>` +
      (booking.notes
        ? `<div style="margin-top:12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;white-space:pre-wrap;font-size:14px">${escapeHtml(booking.notes)}</div>`
        : "") +
      WRAPPER_CLOSE,
    text: [
      `New booking: ${eventType.name}`,
      `${when} · ${eventType.durationMinutes} min`,
      `${booking.inviteeName} <${booking.inviteeEmail}>`,
      booking.notes ? `\n${booking.notes}` : "",
    ].join("\n"),
  });
}

export async function sendBookingCancelledEmails(
  booking: NotifiableBooking,
  eventType: NotifiableEventType,
  timezone: string,
  ownerEmail: string,
): Promise<void> {
  const when = formatWhen(booking.startAt, timezone);

  await sendEmail({
    to: booking.inviteeEmail,
    subject: `Cancelled: ${eventType.name}`,
    html:
      WRAPPER_OPEN +
      `<h1 style="font-size:20px;margin:0 0 16px">Booking cancelled</h1>` +
      `<p style="margin:0">${escapeHtml(eventType.name)} on ${escapeHtml(when)} has been cancelled.</p>` +
      WRAPPER_CLOSE,
    text: `${eventType.name} on ${when} has been cancelled.`,
  });

  if (ownerEmail) {
    await sendEmail({
      to: ownerEmail,
      subject: `Cancelled: ${eventType.name} with ${booking.inviteeName}`,
      html:
        WRAPPER_OPEN +
        `<h1 style="font-size:20px;margin:0 0 16px">Booking cancelled</h1>` +
        `<p style="margin:0">${escapeHtml(booking.inviteeName)}'s ${escapeHtml(eventType.name)} on ${escapeHtml(when)} has been cancelled.</p>` +
        WRAPPER_CLOSE,
      text: `${booking.inviteeName}'s ${eventType.name} on ${when} has been cancelled.`,
    });
  }
}
