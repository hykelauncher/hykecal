import Link from "next/link";
import { and, eq, gte, lt } from "drizzle-orm";
import { getDb } from "@/db";
import { bookings } from "@/db/schema";
import { getSettings } from "@/lib/settings";
import { listEventTypes } from "@/lib/event-types";
import { Card, Badge, buttonClass } from "@/components/ui";
import { IconCalendarClock, IconUsers, IconClock, IconChevronRight } from "@/components/icons";

export default async function DashboardPage() {
  const db = getDb();
  const now = new Date();
  const weekEnd = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const [upcoming, thisWeek, eventTypes, settings] = await Promise.all([
    db.query.bookings.findMany({
      where: and(eq(bookings.status, "confirmed"), gte(bookings.startAt, now)),
      with: { eventType: true },
      orderBy: (b, { asc }) => asc(b.startAt),
      limit: 5,
    }),
    db
      .select({ id: bookings.id })
      .from(bookings)
      .where(
        and(eq(bookings.status, "confirmed"), gte(bookings.startAt, now), lt(bookings.startAt, weekEnd)),
      ),
    listEventTypes({ activeOnly: true }),
    getSettings(),
  ]);

  return (
    <div className="mx-auto max-w-4xl p-8">
      <h1 className="font-display text-2xl font-bold">
        Hi{settings.ownerName ? `, ${settings.ownerName}` : ""} 👋
      </h1>
      <p className="mt-1 text-muted">Here&apos;s what&apos;s coming up.</p>

      <div className="mt-6 grid grid-cols-3 gap-4">
        <Card className="!p-5">
          <div className="flex items-center gap-2 text-muted">
            <IconUsers className="h-4 w-4" />
            <span className="text-sm font-medium">This week</span>
          </div>
          <p className="mt-2 font-display text-3xl font-bold">{thisWeek.length}</p>
        </Card>
        <Card className="!p-5">
          <div className="flex items-center gap-2 text-muted">
            <IconCalendarClock className="h-4 w-4" />
            <span className="text-sm font-medium">Event types</span>
          </div>
          <p className="mt-2 font-display text-3xl font-bold">{eventTypes.length}</p>
        </Card>
        <Card className="!p-5">
          <div className="flex items-center gap-2 text-muted">
            <IconClock className="h-4 w-4" />
            <span className="text-sm font-medium">Time zone</span>
          </div>
          <p className="mt-2 truncate font-display text-lg font-bold">{settings.timezone}</p>
        </Card>
      </div>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="font-display text-lg font-bold">Upcoming bookings</h2>
        <Link href="/bookings" className="flex items-center gap-1 text-sm font-medium text-accent">
          View all <IconChevronRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-3 flex flex-col gap-3">
        {upcoming.map((b) => (
          <Card key={b.id} className="!p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">{b.eventType.name}</p>
                <p className="text-sm text-muted">
                  {b.startAt.toLocaleString("en-US", {
                    timeZone: settings.timezone,
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}{" "}
                  · {b.inviteeName}
                </p>
              </div>
              <Badge tone="accent">Confirmed</Badge>
            </div>
          </Card>
        ))}
        {upcoming.length === 0 ? (
          <Card className="text-center text-sm text-muted">Nothing booked yet.</Card>
        ) : null}
      </div>

      {eventTypes.length === 0 ? (
        <Card className="mt-8 flex items-center justify-between !p-5">
          <div>
            <p className="font-medium">Create your first event type</p>
            <p className="text-sm text-muted">You&apos;ll need one before anyone can book you.</p>
          </div>
          <Link href="/event-types" className={buttonClass("primary", "sm")}>
            Get started
          </Link>
        </Card>
      ) : null}
    </div>
  );
}
