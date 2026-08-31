export default function DocsEventTypesPage() {
  return (
    <article className="pt-10">
      <h1 className="font-display text-3xl font-bold">Event types & availability</h1>

      <h2 className="mt-10 font-display text-xl font-bold">Event types</h2>
      <p className="mt-3 leading-relaxed text-muted">
        A kind of bookable meeting — a name, a slug (used in <code>/book/[slug]</code>), a
        duration, and optional buffers before/after so back-to-back meetings don&apos;t collide.
        Deactivating one stops it from accepting new bookings without deleting its history.
      </p>

      <h2 className="mt-10 font-display text-xl font-bold">Weekly hours</h2>
      <p className="mt-3 leading-relaxed text-muted">
        Recurring rules per day of the week, in your own timezone. The underlying data model
        supports more than one range per day — a lunch-break gap, say — even though the dashboard
        UI currently edits one range per day; anyone needing a gap can still set it through the
        API directly.
      </p>

      <h2 className="mt-10 font-display text-xl font-bold">Date overrides</h2>
      <p className="mt-3 leading-relaxed text-muted">
        A one-off exception for a specific date — closed all day, or a different set of hours.
        An override <strong>replaces</strong>, not merges with, that date&apos;s weekly rules.
      </p>

      <h2 className="mt-10 font-display text-xl font-bold">Buffers are global, not per event type</h2>
      <p className="mt-3 leading-relaxed text-muted">
        A booking&apos;s buffer blocks time on your <em>whole</em> calendar, not just against
        bookings of the same event type — there is one owner and one calendar, so a 15-minute call
        and a 1-hour consult booked at overlapping times are just as much a double-booking as two
        of the same event type would be.
      </p>

      <h2 className="mt-10 font-display text-xl font-bold">Timezones and DST</h2>
      <p className="mt-3 leading-relaxed text-muted">
        Slot computation converts your local wall-clock hours to UTC instants using{" "}
        <code>date-fns-tz</code>, unit-tested including a real DST-transition case — the class of
        bug where hand-rolled date arithmetic quietly breaks twice a year.
      </p>
    </article>
  );
}
