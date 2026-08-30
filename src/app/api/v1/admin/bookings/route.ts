import { and, eq, gte, lte } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { bookings } from "@/db/schema";
import { requireOwner } from "@/lib/auth";

export async function GET(request: Request) {
  if (!requireOwner(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const status = searchParams.get("status");

  const conditions = [];
  if (from) conditions.push(gte(bookings.startAt, new Date(from)));
  if (to) conditions.push(lte(bookings.startAt, new Date(to)));
  if (status) conditions.push(eq(bookings.status, status));

  const db = getDb();
  const rows = await db.query.bookings.findMany({
    where: conditions.length ? and(...conditions) : undefined,
    with: { eventType: true },
    orderBy: (b, { asc: a }) => a(b.startAt),
  });

  return NextResponse.json({ bookings: rows });
}
