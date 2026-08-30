import { Resend } from "resend";

/**
 * Sending email, via Resend.
 *
 * Two rules hold everywhere in here:
 *
 * 1. **Fail closed.** With `RESEND_API_KEY` unset nothing is sent and nothing
 *    is claimed to have been sent — the same posture as the admin auth vars.
 *    A deploy missing its config should do nothing rather than half a thing.
 * 2. **Never throw.** A booking is already recorded by the time an email is
 *    attempted; a provider outage must not turn a successful booking into a
 *    failed request. Failures are reported by return value and logged, never
 *    raised.
 */

/**
 * The envelope sender. `onboarding@resend.dev` is Resend's shared testing
 * address and only delivers to the Resend account's own email — fine for
 * checking the wiring, useless for real visitors. Set `EMAIL_FROM` to an
 * address at a domain verified in Resend before this reaches anyone else.
 */
const FROM = process.env.EMAIL_FROM || "HykeCal <onboarding@resend.dev>";

let client: Resend | null = null;

function getClient(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  if (!client) client = new Resend(key);
  return client;
}

export function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

/**
 * Escapes a string for interpolation into an HTML email body. Names, notes
 * and other visitor-supplied text are written by strangers and land in the
 * owner's mail client, so everything user-supplied goes through here.
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendEmail(message: {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}): Promise<boolean> {
  const resend = getClient();
  if (!resend) {
    console.warn("[email] RESEND_API_KEY is not set — nothing sent.");
    return false;
  }

  try {
    const { error } = await resend.emails.send({
      from: FROM,
      to: [message.to],
      subject: message.subject,
      html: message.html,
      text: message.text,
      ...(message.replyTo ? { replyTo: message.replyTo } : {}),
    });
    if (error) {
      console.error("[email] send failed:", error.message);
      return false;
    }
    return true;
  } catch (error) {
    console.error("[email] send threw:", (error as Error).message);
    return false;
  }
}
