import { getDb } from "@/db";
import { getSettings } from "@/lib/settings";
import { Card, Badge, Button } from "@/components/ui";
import { cancelBookingAction } from "./actions";

export default async function BookingsPage() {
  const db = getDb();
  const [rows, settings] = await Promise.all([
    db.query.bookings.findMany({
      with: { eventType: true },
      orderBy: (b, { desc }) => desc(b.startAt),
    }),
    getSettings(),
  ]);

  return (
    <div className="mx-auto max-w-3xl p-8">
      <h1 className="font-display text-2xl font-bold">Bookings</h1>
      <p className="mt-1 text-muted">Everyone who&apos;s booked time with you.</p>

      <div className="mt-6 flex flex-col gap-3">
        {rows.map((b) => (
          <Card key={b.id} className="flex items-center justify-between gap-4 !p-4">
            <div>
              <div className="flex items-center gap-2">
                <p className="font-semibold">{b.eventType.name}</p>
                {b.status === "cancelled" ? <Badge tone="muted">Cancelled</Badge> : <Badge tone="accent">Confirmed</Badge>}
              </div>
              <p className="text-sm text-muted">
                {b.startAt.toLocaleString("en-US", {
                  timeZone: settings.timezone,
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                })}{" "}
                · {b.inviteeName} · {b.inviteeEmail}
              </p>
              {b.notes ? <p className="mt-1 text-sm">{b.notes}</p> : null}
            </div>
            {b.status !== "cancelled" ? (
              <form action={cancelBookingAction}>
                <input type="hidden" name="id" value={b.id} />
                <Button variant="danger" size="sm" type="submit">
                  Cancel
                </Button>
              </form>
            ) : null}
          </Card>
        ))}
        {rows.length === 0 ? <Card className="text-center text-sm text-muted">No bookings yet.</Card> : null}
      </div>
    </div>
  );
}
