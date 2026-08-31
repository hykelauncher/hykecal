import { and, eq, gte, lt, sql } from "drizzle-orm";
import { after } from "next/server";
import { getDb } from "@/db";
import { apiRequestLog, bookings } from "@/db/schema";

/**
 * A simple hourly cap on bookings, the same shape as hykewebcreator's
 * enquiry cap — cheap to reason about, no external service, good enough
 * against casual abuse of a public POST endpoint. Counts every booking
 * (cancelled or not) created in the last hour, since a cancel-and-resubmit
 * loop is exactly the pattern this exists to slow down. This is an
 * instance-wide backstop, on top of the per-IP caps below.
 */
const HOURLY_CAP = 20;

export async function hourlyBookingCountExceeded(): Promise<boolean> {
  const db = getDb();
  const anHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(bookings)
    .where(and(gte(bookings.createdAt, anHourAgo)));
  return count >= HOURLY_CAP;
}

/**
 * Vercel (and most reverse proxies) put the real client IP first in
 * `x-forwarded-for`; `x-real-ip` is a fallback for other setups. There's no
 * way to verify either header, but that's fine here — the goal is slowing
 * down casual scripted abuse, not authenticating the caller.
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

const IP_BOOKING_CAP = 5;
const IP_BOOKING_WINDOW_MS = 60 * 60 * 1000; // 1 hour

const IP_SLOTS_CAP = 60;
const IP_SLOTS_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

// The longer of the two windows — anything older than this is safe to
// delete regardless of `kind`.
const CLEANUP_OLDER_THAN_MS = IP_BOOKING_WINDOW_MS;

async function logAttemptAndCount(kind: "booking" | "slots", ip: string, windowMs: number): Promise<number> {
  const db = getDb();
  await db.insert(apiRequestLog).values({ ip, kind });

  after(async () => {
    const cutoff = new Date(Date.now() - CLEANUP_OLDER_THAN_MS);
    await getDb().delete(apiRequestLog).where(lt(apiRequestLog.createdAt, cutoff));
  });

  const windowStart = new Date(Date.now() - windowMs);
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(apiRequestLog)
    .where(
      and(eq(apiRequestLog.kind, kind), eq(apiRequestLog.ip, ip), gte(apiRequestLog.createdAt, windowStart)),
    );
  return count;
}

export async function ipBookingCountExceeded(ip: string): Promise<boolean> {
  const count = await logAttemptAndCount("booking", ip, IP_BOOKING_WINDOW_MS);
  return count > IP_BOOKING_CAP;
}

export async function ipSlotsCountExceeded(ip: string): Promise<boolean> {
  const count = await logAttemptAndCount("slots", ip, IP_SLOTS_WINDOW_MS);
  return count > IP_SLOTS_CAP;
}
