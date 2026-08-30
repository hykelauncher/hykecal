import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/auth";
import { deleteOverride } from "@/lib/availability-admin";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!requireOwner(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const deleted = await deleteOverride(id);
  if (!deleted) {
    return NextResponse.json({ error: "Override not found." }, { status: 404 });
  }
  return new NextResponse(null, { status: 204 });
}
