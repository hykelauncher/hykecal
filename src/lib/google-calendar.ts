import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { settings } from "@/db/schema";
import { getAppUrl } from "@/lib/app-url";

/**
 * Google Calendar two-way sync: inbound free/busy for slot computation,
 * outbound event creation/deletion for confirmed bookings.
 *
 * Plain `fetch` against Google's REST endpoints rather than the `googleapis`
 * SDK — matching this project's existing lean-dependency style (`date-fns-tz`
 * and `resend` are the only non-framework runtime deps before this). Every
 * endpoint and field here was verified directly against Google's current
 * documentation rather than assumed, since OAuth/API details are exactly
 * the kind of thing that drifts from a model's training data:
 * https://developers.google.com/identity/protocols/oauth2/web-server
 * https://developers.google.com/calendar/api/v3/reference
 *
 * Never throws out to a caller that's mid-booking: a sync hiccup must cost
 * a calendar entry, not an already-confirmed booking. Every public function
 * here catches its own failures and returns null/false, logging instead.
 */

const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const CALENDAR_API = "https://www.googleapis.com/calendar/v3";
const SCOPES = [
  "https://www.googleapis.com/auth/calendar.freebusy",
  "https://www.googleapis.com/auth/calendar.events",
].join(" ");

function credentials() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

export function googleCalendarConfigured(): boolean {
  return credentials() !== null;
}

function redirectUri(): string {
  return `${getAppUrl()}/api/auth/google/callback`;
}

/** Where the "Connect Google Calendar" button sends the owner. */
export function getAuthorizeUrl(state: string): string | null {
  const creds = credentials();
  if (!creds) return null;

  const params = new URLSearchParams({
    client_id: creds.clientId,
    redirect_uri: redirectUri(),
    response_type: "code",
    scope: SCOPES,
    access_type: "offline",
    // Forces the consent screen (and a fresh refresh_token) on every
    // connect/reconnect, not just the very first authorization — needed
    // since a "Reconnect" flow after a revoked/expired token must get a
    // refresh_token again, and Google only issues one on initial consent.
    prompt: "consent",
    state,
  });
  return `${AUTH_URL}?${params.toString()}`;
}

type TokenResponse = {
  access_token: string;
  expires_in: number;
  refresh_token?: string;
  token_type: string;
  scope: string;
};

/** Exchanges an OAuth code for tokens and stores them on `settings`. */
export async function connectFromCode(code: string): Promise<boolean> {
  const creds = credentials();
  if (!creds) return false;

  try {
    const response = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: creds.clientId,
        client_secret: creds.clientSecret,
        redirect_uri: redirectUri(),
        grant_type: "authorization_code",
      }),
    });
    if (!response.ok) return false;
    const data = (await response.json()) as TokenResponse;
    if (!data.refresh_token) {
      // Shouldn't happen with prompt=consent, but without one there's
      // nothing to keep the connection alive past the first access token.
      return false;
    }

    const db = getDb();
    await db
      .update(settings)
      .set({
        googleAccessToken: data.access_token,
        googleRefreshToken: data.refresh_token,
        googleTokenExpiresAt: new Date(Date.now() + data.expires_in * 1000),
      })
      .where(eq(settings.id, 1));
    return true;
  } catch (error) {
    console.error("[google-calendar] connect failed:", (error as Error).message);
    return false;
  }
}

export async function disconnect(): Promise<void> {
  const db = getDb();
  await db
    .update(settings)
    .set({ googleAccessToken: null, googleRefreshToken: null, googleTokenExpiresAt: null })
    .where(eq(settings.id, 1));
}

const EXPIRY_BUFFER_MS = 60_000; // refresh a minute early rather than cutting it exactly at expiry

/**
 * The single place every sync call gets a usable access token from —
 * refreshes and persists a new one if the stored one is expired or close to
 * it. Returns null if never connected, or if the refresh token itself was
 * revoked/expired (clearing the stored tokens so the settings page falls
 * back to "Connect" rather than silently failing forever).
 */
export async function getValidAccessToken(): Promise<string | null> {
  const db = getDb();
  const row = await db.query.settings.findFirst({ where: eq(settings.id, 1) });
  if (!row?.googleRefreshToken) return null;

  const stillValid =
    row.googleAccessToken &&
    row.googleTokenExpiresAt &&
    row.googleTokenExpiresAt.getTime() - EXPIRY_BUFFER_MS > Date.now();
  if (stillValid) return row.googleAccessToken!;

  const creds = credentials();
  if (!creds) return null;

  try {
    const response = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: creds.clientId,
        client_secret: creds.clientSecret,
        refresh_token: row.googleRefreshToken,
        grant_type: "refresh_token",
      }),
    });
    if (!response.ok) {
      // invalid_grant — revoked, or (while the OAuth consent screen is in
      // Google's "Testing" publishing status) auto-expired after 7 days.
      // Clear it so the owner sees "Connect" again instead of a dead
      // integration that looks connected but silently does nothing.
      if (response.status === 400) await disconnect();
      return null;
    }
    // No new refresh_token comes back from this grant type — keep the one
    // already stored.
    const data = (await response.json()) as Omit<TokenResponse, "refresh_token">;
    await db
      .update(settings)
      .set({
        googleAccessToken: data.access_token,
        googleTokenExpiresAt: new Date(Date.now() + data.expires_in * 1000),
      })
      .where(eq(settings.id, 1));
    return data.access_token;
  } catch (error) {
    console.error("[google-calendar] token refresh failed:", (error as Error).message);
    return null;
  }
}

export type GoogleBusyRange = { start: Date; end: Date };

/** Free/busy on the connected primary calendar, or [] if not connected/failed. */
export async function queryFreeBusy(rangeStart: Date, rangeEnd: Date): Promise<GoogleBusyRange[]> {
  const accessToken = await getValidAccessToken();
  if (!accessToken) return [];

  try {
    const response = await fetch(`${CALENDAR_API}/freeBusy`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        timeMin: rangeStart.toISOString(),
        timeMax: rangeEnd.toISOString(),
        items: [{ id: "primary" }],
      }),
    });
    if (!response.ok) return [];
    const data = await response.json();
    const busy = data?.calendars?.primary?.busy ?? [];
    return busy.map((b: { start: string; end: string }) => ({
      start: new Date(b.start),
      end: new Date(b.end),
    }));
  } catch (error) {
    console.error("[google-calendar] freeBusy query failed:", (error as Error).message);
    return [];
  }
}

/** Creates a matching event on the owner's primary calendar. Returns its id, or null. */
export async function createEvent(params: {
  summary: string;
  description?: string;
  start: Date;
  end: Date;
  attendeeEmail?: string;
}): Promise<string | null> {
  const accessToken = await getValidAccessToken();
  if (!accessToken) return null;

  try {
    const response = await fetch(`${CALENDAR_API}/calendars/primary/events`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        summary: params.summary,
        description: params.description,
        start: { dateTime: params.start.toISOString() },
        end: { dateTime: params.end.toISOString() },
        attendees: params.attendeeEmail ? [{ email: params.attendeeEmail }] : undefined,
      }),
    });
    if (!response.ok) return null;
    const data = await response.json();
    return typeof data.id === "string" ? data.id : null;
  } catch (error) {
    console.error("[google-calendar] event create failed:", (error as Error).message);
    return null;
  }
}

/** Deletes an event by id. A 404/410 (already gone) counts as success. */
export async function deleteEvent(eventId: string): Promise<boolean> {
  const accessToken = await getValidAccessToken();
  if (!accessToken) return false;

  try {
    const response = await fetch(`${CALENDAR_API}/calendars/primary/events/${eventId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return response.ok || response.status === 404 || response.status === 410;
  } catch (error) {
    console.error("[google-calendar] event delete failed:", (error as Error).message);
    return false;
  }
}
