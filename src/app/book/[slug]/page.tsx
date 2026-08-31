import { notFound } from "next/navigation";
import { getEventTypeBySlug } from "@/lib/event-types";
import { Card, Badge } from "@/components/ui";
import { IconClock } from "@/components/icons";
import { BookingCalendar } from "./booking-calendar";

export default async function BookPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const eventType = await getEventTypeBySlug(slug);
  if (!eventType || !eventType.active) notFound();

  return (
    <main
      data-force-light
      className="flex min-h-screen justify-center bg-[radial-gradient(circle_at_15%_0%,var(--accent-soft),transparent_45%)] px-6 py-12"
    >
      <Card className="h-fit w-full max-w-xl !p-8">
        <h1 className="font-display text-2xl font-bold">{eventType.name}</h1>
        {eventType.description ? <p className="mt-2 text-muted">{eventType.description}</p> : null}
        <Badge tone="accent" className="mt-3">
          <IconClock className="h-3.5 w-3.5" />
          {eventType.durationMinutes} minutes
        </Badge>

        <div className="mt-8 border-t border-line pt-6">
          <BookingCalendar slug={eventType.slug} />
        </div>
      </Card>
    </main>
  );
}
