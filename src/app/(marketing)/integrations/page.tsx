import Link from "next/link";
import { Card, Badge, buttonClass } from "@/components/ui";
import { IconCalendarClock, IconLink, IconGitHub, IconUsers } from "@/components/icons";

const INTEGRATIONS = [
  {
    icon: IconCalendarClock,
    name: "Google Calendar",
    status: "Built in",
    body: "Two-way sync: your real calendar's busy times block HykeCal slots, and confirmed bookings show up on your calendar too.",
    href: "/docs/google-calendar",
    cta: "Setup guide",
  },
  {
    icon: IconLink,
    name: "hykecal-client",
    status: "npm package",
    body: "A typed client wrapping the REST API in one function per endpoint, for any Node.js or browser project.",
    href: "/developers",
    cta: "See usage",
    external: "https://www.npmjs.com/package/hykecal-client",
  },
  {
    icon: IconUsers,
    name: "hykewebcreator",
    status: "Real example",
    body: "A live embedded booking calendar built on hykecal-client, rendering a real HykeCal event type inline on a published website.",
    href: "https://github.com/hykelauncher/hykewebcreator",
    cta: "View source",
    external: "https://github.com/hykelauncher/hykewebcreator",
  },
  {
    icon: IconGitHub,
    name: "Build your own",
    status: "Open API",
    body: "The public API is CORS-open by design — no SDK, no API key needed to read availability or create a booking from any language.",
    href: "/developers",
    cta: "API reference",
  },
];

export default function IntegrationsPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 pb-24 pt-10">
      <Badge tone="accent">Integrations</Badge>
      <h1 className="mt-4 font-display text-3xl font-bold">Connects wherever you need it</h1>
      <p className="mt-3 max-w-xl leading-relaxed text-muted">
        A small, honest list — everything here is real and working, not a roadmap.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {INTEGRATIONS.map((i) => (
          <Card key={i.name} className="!p-5">
            <div className="flex items-start justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <i.icon className="h-5 w-5" />
              </div>
              <Badge tone="success">{i.status}</Badge>
            </div>
            <p className="mt-3 font-display text-lg font-bold">{i.name}</p>
            <p className="mt-1 text-sm text-muted">{i.body}</p>
            {i.external ? (
              <a
                href={i.external}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-4 inline-block text-sm font-semibold text-accent"
              >
                {i.cta} →
              </a>
            ) : (
              <Link href={i.href} className="mt-4 inline-block text-sm font-semibold text-accent">
                {i.cta} →
              </Link>
            )}
          </Card>
        ))}
      </div>

      <Card className="mt-8 flex flex-wrap items-center justify-between gap-4 !p-6">
        <div>
          <p className="font-semibold">Want to build a new integration?</p>
          <p className="mt-1 text-sm text-muted">
            The REST API is public and documented — nothing here required a change on
            HykeCal&apos;s side to support.
          </p>
        </div>
        <Link href="/developers" className={buttonClass("primary", "sm")}>
          Read the API docs
        </Link>
      </Card>
    </main>
  );
}
