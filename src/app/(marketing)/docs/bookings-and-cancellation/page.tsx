export default function DocsBookingsPage() {
  return (
    <article className="pt-10">
      <h1 className="font-display text-3xl font-bold">Bookings & cancellation</h1>

      <h2 className="mt-10 font-display text-xl font-bold">Booking, without an account</h2>
      <p className="mt-3 leading-relaxed text-muted">
        A visitor picks a time on <code>/book/[slug]</code> and submits their name, email, and an
        optional note — no account, no password. You get a notification email, they get a
        confirmation with a cancellation link.
      </p>

      <h2 className="mt-10 font-display text-xl font-bold">Double-booking is a database guarantee</h2>
      <p className="mt-3 leading-relaxed text-muted">
        A Postgres <code>EXCLUDE</code> constraint (via <code>btree_gist</code>) spans every
        confirmed booking&apos;s time range — deliberately not partitioned by event type, since
        there&apos;s one owner and one calendar. Two concurrent requests for overlapping times
        will have one fail at the database level regardless of timing. The API&apos;s own
        pre-check exists only to give a visitor a normal &quot;that time&apos;s gone&quot; message
        instead of a raw constraint error — the constraint is what actually holds.
      </p>

      <h2 className="mt-10 font-display text-xl font-bold">Cancelling</h2>
      <p className="mt-3 leading-relaxed text-muted">
        The confirmation email includes a link to <code>/cancel/[token]</code> — a confirm step,
        not an instant cancel, since mail clients and link scanners sometimes pre-fetch links.
        The token is single-use proof that whoever holds it made the original booking; you, the
        owner, can also cancel any booking directly from the dashboard without one.
      </p>
    </article>
  );
}
