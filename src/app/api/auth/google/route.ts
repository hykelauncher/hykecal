import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { isOwnerSession } from "@/lib/auth";
import { getAuthorizeUrl } from "@/lib/google-calendar";

/**
 * Starts the connect flow. Owner-gated the same way the dashboard is —
 * this isn't part of the public API, and there's no reason a visitor
 * should ever be able to trigger an OAuth redirect toward the owner's own
 * Google account.
 */
export async function GET() {
  if (!(await isOwnerSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // A real CSRF token would need somewhere to verify it against on the way
  // back; a single-owner tool's whole session already proves who's asking,
  // so this just needs to be unguessable, not verified round-trip.
  const state = randomUUID();
  const url = getAuthorizeUrl(state);
  if (!url) {
    return NextResponse.json(
      { error: "Google Calendar isn't configured on this deployment (GOOGLE_CLIENT_ID/SECRET missing)." },
      { status: 400 },
    );
  }
  return NextResponse.redirect(url);
}
