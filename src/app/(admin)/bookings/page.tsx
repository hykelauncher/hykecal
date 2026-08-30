import { getDb } from "@/db";
import { getSettings } from "@/lib/settings";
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
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-xl font-semibold">Bookings</h1>
      <div className="mt-6 flex flex-col gap-3">
        {rows.map((b) => (
          <div
            key={b.id}
            className="flex items-center justify-between gap-4 rounded-xl border border-line p-4"
          >
            <div>
              <p className="font-medium">
                {b.eventType.name}{" "}
                {b.status === "cancelled" ? (
                  <span className="text-sm text-muted">(cancelled)</span>
                ) : null}
              </p>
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
                <button className="shrink-0 rounded-full border border-line px-3 py-1 text-sm text-red-500">
                  Cancel
                </button>
              </form>
            ) : null}
          </div>
        ))}
        {rows.length === 0 ? <p className="text-sm text-muted">No bookings yet.</p> : null}
      </div>
    </main>
  );
}
