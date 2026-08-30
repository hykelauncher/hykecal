import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/auth";
import { cancelBooking } from "@/lib/bookings";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!requireOwner(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const result = await cancelBooking({ id }); // no token: owner-initiated
  if (result === "not-found") {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }
  return new NextResponse(null, { status: 204 });
}
