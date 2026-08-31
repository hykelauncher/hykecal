import { createBooking } from "@/lib/bookings";
import { corsJson, corsPreflight } from "@/lib/cors";
import { getClientIp, hourlyBookingCountExceeded, ipBookingCountExceeded } from "@/lib/rate-limit";
import { getAppUrl } from "@/lib/app-url";

export async function POST(request: Request) {
  if (await ipBookingCountExceeded(getClientIp(request))) {
    return corsJson({ error: "Too many bookings right now. Try again later." }, { status: 429 });
  }
  if (await hourlyBookingCountExceeded()) {
    return corsJson({ error: "Too many bookings right now. Try again later." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return corsJson({ error: "Invalid JSON body." }, { status: 400 });
  }

  const result = await createBooking({
    eventTypeSlug: String(body.eventTypeSlug || ""),
    start: String(body.start || ""),
    name: String(body.name || ""),
    email: String(body.email || ""),
    notes: body.notes ? String(body.notes) : undefined,
  });

  if (!result.ok) {
    return corsJson({ error: result.error }, { status: result.status });
  }

  return corsJson(
    {
      id: result.booking.id,
      cancelUrl: `${getAppUrl()}/cancel/${result.booking.cancelToken}`,
    },
    { status: 201 },
  );
}

export async function OPTIONS() {
  return corsPreflight();
}
