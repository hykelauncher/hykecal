import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/auth";
import { createEventType, listEventTypes } from "@/lib/event-types";

export async function GET(request: Request) {
  if (!requireOwner(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const eventTypes = await listEventTypes({ activeOnly: false });
  return NextResponse.json({ eventTypes });
}

export async function POST(request: Request) {
  if (!requireOwner(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const result = await createEventType({
    slug: String(body.slug || ""),
    name: String(body.name || ""),
    description: body.description ? String(body.description) : undefined,
    durationMinutes: Number(body.durationMinutes),
    bufferBeforeMinutes:
      body.bufferBeforeMinutes != null ? Number(body.bufferBeforeMinutes) : undefined,
    bufferAfterMinutes:
      body.bufferAfterMinutes != null ? Number(body.bufferAfterMinutes) : undefined,
  });

  if (!result.ok) {
    const status = result.error.includes("already exists") ? 409 : 400;
    return NextResponse.json({ error: result.error }, { status });
  }
  return NextResponse.json({ eventType: result.eventType }, { status: 201 });
}
