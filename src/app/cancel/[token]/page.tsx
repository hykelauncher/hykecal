import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { bookings } from "@/db/schema";
import { getSettings } from "@/lib/settings";
import { Card, Button } from "@/components/ui";
import { cancelByTokenAction } from "./actions";

/**
 * A confirm step rather than cancelling as soon as the link is opened — mail
 * clients and link scanners sometimes pre-fetch links, and a GET that
 * silently cancels a booking is exactly the kind of thing that breaks.
 */
export default async function CancelPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const db = getDb();
  const booking = await db.query.bookings.findFirst({
    where: eq(bookings.cancelToken, token),
    with: { eventType: true },
  });

  if (!booking) {
    return (
      <main data-force-light className="flex min-h-screen items-center justify-center p-6">
        <Card className="w-full max-w-sm text-center">
          <h1 className="font-display text-xl font-bold">Not found</h1>
          <p className="mt-2 text-sm text-muted">That cancellation link isn&apos;t valid.</p>
        </Card>
      </main>
    );
  }

  if (booking.status === "cancelled") {
    return (
      <main data-force-light className="flex min-h-screen items-center justify-center p-6">
        <Card className="w-full max-w-sm text-center">
          <h1 className="font-display text-xl font-bold">Already cancelled</h1>
          <p className="mt-2 text-sm text-muted">This booking is no longer active.</p>
        </Card>
      </main>
    );
  }

  const settings = await getSettings();
  const when = booking.startAt.toLocaleString("en-US", {
    timeZone: settings.timezone,
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });

  async function confirmCancel() {
    "use server";
    await cancelByTokenAction(token);
  }

  return (
    <main data-force-light className="flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-sm text-center">
        <h1 className="font-display text-xl font-bold">Cancel this booking?</h1>
        <p className="mt-2 text-sm text-muted">
          {booking.eventType.name} — {when}
        </p>
        <form action={confirmCancel} className="mt-6">
          <Button type="submit" variant="danger" className="w-full">
            Cancel this booking
          </Button>
        </form>
      </Card>
    </main>
  );
}
