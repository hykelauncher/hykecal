import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/auth";
import { deleteEventType, updateEventType } from "@/lib/event-types";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!requireOwner(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const result = await updateEventType(id, {
    slug: body.slug != null ? String(body.slug) : undefined,
    name: body.name != null ? String(body.name) : undefined,
    description: body.description != null ? String(body.description) : undefined,
    durationMinutes: body.durationMinutes != null ? Number(body.durationMinutes) : undefined,
    bufferBeforeMinutes:
      body.bufferBeforeMinutes != null ? Number(body.bufferBeforeMinutes) : undefined,
    bufferAfterMinutes:
      body.bufferAfterMinutes != null ? Number(body.bufferAfterMinutes) : undefined,
    active: body.active != null ? Boolean(body.active) : undefined,
  });

  if (!result.ok) {
    const status = result.error === "Event type not found."
      ? 404
      : result.error.includes("already exists")
        ? 409
        : 400;
    return NextResponse.json({ error: result.error }, { status });
  }
  return NextResponse.json({ eventType: result.eventType });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!requireOwner(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const deleted = await deleteEventType(id);
  if (!deleted) {
    return NextResponse.json({ error: "Event type not found." }, { status: 404 });
  }
  return new NextResponse(null, { status: 204 });
}
