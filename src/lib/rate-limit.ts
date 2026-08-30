import { and, gte, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { bookings } from "@/db/schema";

/**
 * A simple hourly cap on bookings, the same shape as hykewebcreator's
 * enquiry cap — cheap to reason about, no external service, good enough
 * against casual abuse of a public POST endpoint. Counts every booking
 * (cancelled or not) created in the last hour, since a cancel-and-resubmit
 * loop is exactly the pattern this exists to slow down.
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
