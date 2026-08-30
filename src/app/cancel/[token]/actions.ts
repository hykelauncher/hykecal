"use server";

import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { bookings } from "@/db/schema";
import { cancelBooking, type CancelResult } from "@/lib/bookings";

export async function cancelByTokenAction(token: string): Promise<CancelResult> {
  const db = getDb();
  const booking = await db.query.bookings.findFirst({
    where: eq(bookings.cancelToken, token),
  });
  if (!booking) return "not-found";
  return cancelBooking({ id: booking.id, token });
}
