import { notFound } from "next/navigation";
import { getEventTypeBySlug } from "@/lib/event-types";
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
    <main className="mx-auto max-w-lg p-6">
      <h1 className="text-xl font-semibold">{eventType.name}</h1>
      {eventType.description ? (
        <p className="mt-1 text-sm text-muted">{eventType.description}</p>
      ) : null}
      <p className="mt-1 text-sm text-muted">{eventType.durationMinutes} minutes</p>

      <div className="mt-6">
        <BookingCalendar slug={eventType.slug} />
      </div>
    </main>
  );
}
