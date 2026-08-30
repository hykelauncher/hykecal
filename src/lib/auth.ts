import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

/**
 * Owner authentication for a single-owner tool.
 *
 * There is exactly one owner, so this is a shared secret rather than a user
 * system: no signup, no second Clerk app, no session table. Two credentials
 * cover the two shapes callers actually come in —
 *
 * - A browser gets a signed, `httpOnly` session cookie after logging in with
 *   `ADMIN_PASSWORD`. Stateless: the cookie carries its own expiry and an
 *   HMAC over it, so nothing needs to be looked up to verify one.
 * - A script in another project (any language) sends
 *   `Authorization: Bearer <HYKECAL_API_KEY>` instead — a cookie flow isn't
 *   reachable from a server-to-server call, and a static key is.
 *
 * Every check here fails closed: if the relevant env var is unset, that
 * credential can never succeed. A fresh deploy missing its config exposes
 * nothing rather than defaulting open.
 */

const COOKIE_NAME = "hykecal_session";
const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60; // 30 days

function hash(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

/** Constant-time string comparison, safe for secrets of differing length. */
function timingSafeEqualStrings(a: string, b: string): boolean {
  return timingSafeEqual(hash(a), hash(b));
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

/**
 * Checks a submitted password against `ADMIN_PASSWORD`. Both sides are
 * hashed to a fixed length first — `timingSafeEqual` requires equal-length
 * buffers, and hashing avoids leaking the password's length as a side
 * channel too.
 */
export function checkPassword(submitted: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  return timingSafeEqualStrings(submitted, expected);
}

/** The value to store in the session cookie after a successful login. */
export function createSessionCookieValue(): string | null {
  const secret = process.env.SESSION_SECRET;
  if (!secret) return null;
  const expires = Date.now() + SESSION_MAX_AGE_SECONDS * 1000;
  const payload = `owner.${expires}`;
  return `${payload}.${sign(payload, secret)}`;
}

/** Verifies a session cookie's value: correctly signed, and not expired. */
export function verifySessionCookieValue(value: string | undefined): boolean {
  if (!value) return false;
  const secret = process.env.SESSION_SECRET;
  if (!secret) return false;

  const lastDot = value.lastIndexOf(".");
  if (lastDot === -1) return false;
  const payload = value.slice(0, lastDot);
  const sig = value.slice(lastDot + 1);

  if (!timingSafeEqualStrings(sig, sign(payload, secret))) return false;

  const [, expiresRaw] = payload.split(".");
  const expires = Number(expiresRaw);
  return Number.isFinite(expires) && Date.now() < expires;
}

/** Sets the session cookie on a successful login. Call from a Server Action. */
export async function setSessionCookie(): Promise<boolean> {
  const value = createSessionCookieValue();
  if (!value) return false;
  const store = await cookies();
  store.set(COOKIE_NAME, value, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/",
  });
  return true;
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

/** For Server Components/Actions, which read cookies via `next/headers`. */
export async function isOwnerSession(): Promise<boolean> {
  const store = await cookies();
  return verifySessionCookieValue(store.get(COOKIE_NAME)?.value);
}

/**
 * For Route Handlers, which get a `Request` rather than the `cookies()`
 * helper's ambient access. Accepts either credential — the dashboard's own
 * `fetch()` calls send the cookie automatically, an external project sends
 * the bearer key. One path, two valid proofs, both fail closed.
 */
export function requireOwner(request: Request): boolean {
  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const key = authHeader.slice("Bearer ".length);
    const expected = process.env.HYKECAL_API_KEY;
    if (!expected) return false;
    return timingSafeEqualStrings(key, expected);
  }

  const cookieHeader = request.headers.get("cookie") ?? "";
  const match = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE_NAME}=`));
  if (!match) return false;
  const value = decodeURIComponent(match.slice(COOKIE_NAME.length + 1));
  return verifySessionCookieValue(value);
}
