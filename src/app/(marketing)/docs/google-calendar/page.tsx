import { Badge } from "@/components/ui";

export default function DocsGoogleCalendarPage() {
  return (
    <article className="pt-10">
      <h1 className="font-display text-3xl font-bold">Google Calendar sync</h1>
      <p className="mt-4 leading-relaxed text-muted">
        Two-way, once connected from Settings: your real calendar&apos;s busy times block HykeCal
        slots, and confirmed HykeCal bookings appear as real events on your calendar.
      </p>

      <h2 className="mt-10 font-display text-xl font-bold">Setting it up</h2>
      <ol className="mt-3 flex list-decimal flex-col gap-2 pl-5 leading-relaxed text-muted">
        <li>Enable the Google Calendar API in Google Cloud Console.</li>
        <li>Create an OAuth client (Web application type) under Credentials.</li>
        <li>
          Register <code>&lt;your-app-url&gt;/api/auth/google/callback</code> as the redirect URI.
        </li>
        <li>
          Set <code>GOOGLE_CLIENT_ID</code> and <code>GOOGLE_CLIENT_SECRET</code> as environment
          variables.
        </li>
        <li>Click &quot;Connect Google Calendar&quot; on the Settings page.</li>
      </ol>

      <h2 className="mt-10 font-display text-xl font-bold">Scopes</h2>
      <p className="mt-3 leading-relaxed text-muted">
        Only <code>calendar.freebusy</code> and <code>calendar.events</code> are requested —
        deliberately not the full <code>calendar</code> scope, which also grants calendar
        management HykeCal never needs.
      </p>

      <h2 className="mt-10 font-display text-xl font-bold">If sync ever fails</h2>
      <p className="mt-3 leading-relaxed text-muted">
        Silently, on purpose. A calendar-sync hiccup logs an error but never blocks or reverses an
        already-confirmed booking — the booking itself is always the source of truth.
      </p>

      <Badge tone="muted" className="mt-8">
        Heads up: while the Google OAuth consent screen is in &quot;Testing&quot; publishing
        status, refresh tokens auto-expire after 7 days and need reconnecting.
      </Badge>
    </article>
  );
}
