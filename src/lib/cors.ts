import { NextResponse } from "next/server";

/**
 * CORS for the public API only (`/api/v1/event-types`, `/slots`, `POST
 * /bookings`) — these carry no secret, and "usable from any project" means
 * another project's frontend JS should be able to call them directly, not
 * just its own backend. The owner-authenticated `/api/v1/admin/*` routes
 * never get this: a bearer key belongs in a server-to-server call, never in
 * browser JS on another origin.
 */
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export function corsJson(data: unknown, init?: ResponseInit): NextResponse {
  const response = NextResponse.json(data, init);
  for (const [key, value] of Object.entries(CORS_HEADERS)) {
    response.headers.set(key, value);
  }
  return response;
}

export function corsResponse(body: BodyInit | null, init?: ResponseInit): NextResponse {
  const response = new NextResponse(body, init);
  for (const [key, value] of Object.entries(CORS_HEADERS)) {
    response.headers.set(key, value);
  }
  return response;
}

export function corsPreflight(): NextResponse {
  return corsResponse(null, { status: 204 });
}
