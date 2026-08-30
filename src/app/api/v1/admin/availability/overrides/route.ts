import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/auth";
import { createOverride } from "@/lib/availability-admin";

export async function POST(request: Request) {
  if (!requireOwner(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const result = await createOverride({
    date: String(body.date || ""),
    isClosed: Boolean(body.isClosed),
    startMinute: body.startMinute != null ? Number(body.startMinute) : null,
    endMinute: body.endMinute != null ? Number(body.endMinute) : null,
    note: body.note ? String(body.note) : null,
  });

  if (!result.ok) {
    const status = result.error.includes("already exists") ? 409 : 400;
    return NextResponse.json({ error: result.error }, { status });
  }
  return NextResponse.json({ override: result.override }, { status: 201 });
}
