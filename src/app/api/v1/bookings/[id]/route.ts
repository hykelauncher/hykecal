import { cancelBooking } from "@/lib/bookings";
import { corsJson, corsPreflight, corsResponse } from "@/lib/cors";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const token = new URL(request.url).searchParams.get("token");
  if (!token) {
    return corsJson({ error: "token query param is required." }, { status: 400 });
  }

  const result = await cancelBooking({ id, token });
  switch (result) {
    case "ok":
      return corsResponse(null, { status: 204 });
    case "already-cancelled":
      return corsJson({ error: "Already cancelled." }, { status: 404 });
    case "not-found":
      return corsJson({ error: "Booking not found." }, { status: 404 });
    case "forbidden":
      return corsJson({ error: "Wrong cancellation token." }, { status: 403 });
  }
}

export async function OPTIONS() {
  return corsPreflight();
}
