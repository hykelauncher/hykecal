import Link from "next/link";
import { Card } from "@/components/ui";

export default function DocsGettingStartedPage() {
  return (
    <article className="pt-10">
      <h1 className="font-display text-3xl font-bold">Getting started</h1>
      <p className="mt-4 leading-relaxed text-muted">
        HykeCal is a self-hosted, single-owner scheduling tool. There is exactly one owner — you
        — who manages event types and availability from a password-protected dashboard. Anyone
        else, from any project in any language, can link to a hosted booking page or call a plain
        HTTP API to read availability and create bookings. No SDK, no account system for visitors.
      </p>

      <h2 className="mt-10 font-display text-xl font-bold">Why single-owner</h2>
      <p className="mt-3 leading-relaxed text-muted">
        There is exactly one owner. That shapes several decisions: no multi-tenant concept, no
        second identity provider for one person to log into, and a settings table that&apos;s a
        singleton row rather than one row per account. If this ever needs to serve more than one
        owner, that&apos;s a real redesign, not a config flag.
      </p>

      <h2 className="mt-10 font-display text-xl font-bold">The two credentials</h2>
      <p className="mt-3 leading-relaxed text-muted">
        A password logs you into the dashboard at <code>/login</code>, setting a signed session
        cookie. A separate API key (<code>Authorization: Bearer &lt;key&gt;</code>) unlocks the
        same admin actions for scripts and other projects calling in directly. Both fail closed —
        unset either and that credential can never succeed.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <Link href="/docs/event-types-and-availability">
          <Card className="!p-5 transition hover:-translate-y-0.5 hover:shadow-lifted">
            <p className="font-semibold">Event types & availability →</p>
            <p className="mt-1 text-sm text-muted">Set up what people can book and when.</p>
          </Card>
        </Link>
        <Link href="/developers">
          <Card className="!p-5 transition hover:-translate-y-0.5 hover:shadow-lifted">
            <p className="font-semibold">Developers →</p>
            <p className="mt-1 text-sm text-muted">The REST API and the npm client.</p>
          </Card>
        </Link>
      </div>
    </article>
  );
}
