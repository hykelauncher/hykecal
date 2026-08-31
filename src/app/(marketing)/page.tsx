import Link from "next/link";
import { Card, Badge, buttonClass } from "@/components/ui";
import {
  IconCalendarClock,
  IconClock,
  IconLink,
  IconUsers,
  IconGitHub,
  IconChevronRight,
} from "@/components/icons";

const FEATURES = [
  {
    icon: IconCalendarClock,
    title: "Event types with buffers",
    body: "Different meeting lengths, each with padding before and after so nothing books back-to-back by accident.",
  },
  {
    icon: IconClock,
    title: "Weekly hours + date overrides",
    body: "Set your recurring week once. A holiday or a one-off different day replaces, not merges with, the usual hours.",
  },
  {
    icon: IconCalendarClock,
    title: "Google Calendar, both ways",
    body: "Busy time on your real calendar blocks HykeCal slots, and confirmed bookings show up on your calendar too.",
  },
  {
    icon: IconClock,
    title: "Timezone-correct, DST included",
    body: "Slot computation is unit-tested against a real daylight-saving transition, not just the easy cases.",
  },
  {
    icon: IconLink,
    title: "A public, CORS-open API",
    body: "No SDK required — call it directly from any browser or backend, in any language.",
  },
  {
    icon: IconUsers,
    title: "No accounts for visitors",
    body: "Anyone can book a time without signing up. Only you, the owner, ever log in.",
  },
];

const INTEGRATIONS = [
  { name: "Google Calendar", body: "Two-way sync, built in.", href: "/integrations" },
  { name: "hykecal-client", body: "A typed npm package for any Node/JS project.", href: "/integrations" },
  { name: "hykewebcreator", body: "A real embedded booking calendar, live in production.", href: "/integrations" },
  { name: "Build your own", body: "The REST API is open — no SDK required.", href: "/developers" },
];

export default function HomePage() {
  return (
    <main>
      <section className="mx-auto max-w-4xl px-6 pt-16 pb-20 text-center">
        <Badge tone="accent">Self-hosted · MIT licensed</Badge>
        <h1 className="mt-5 font-display text-4xl font-extrabold leading-tight sm:text-5xl">
          Your own scheduling tool,
          <br />
          not someone else&apos;s SaaS.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-muted">
          HykeCal is a real Calendly/Cal.com alternative you deploy and own outright — your
          database, your domain, your data. No signup funnel, because there&apos;s nothing to
          sign up for but your own instance.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href="https://github.com/hykelauncher/hykecal"
            target="_blank"
            rel="noreferrer noopener"
            className={buttonClass("primary")}
          >
            <IconGitHub className="h-4 w-4" />
            View the code
          </a>
          <Link href="/book/15-min-call" className={buttonClass("secondary")}>
            See a live demo
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 pb-20">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { step: "1", title: "Deploy your own instance", body: "Clone the repo, push to Vercel, connect a database." },
            { step: "2", title: "Set your availability", body: "Weekly hours, buffers, and any date-specific exceptions." },
            { step: "3", title: "Share your booking link", body: "Anyone can book a time — no account needed on either side." },
          ].map((s) => (
            <Card key={s.step} className="!p-5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft font-display font-bold text-accent">
                {s.step}
              </span>
              <p className="mt-3 font-semibold">{s.title}</p>
              <p className="mt-1 text-sm text-muted">{s.body}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <h2 className="text-center font-display text-2xl font-bold">Everything a scheduler needs</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <Card key={f.title} className="!p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <f.icon className="h-4.5 w-4.5" />
              </div>
              <p className="mt-3 font-semibold">{f.title}</p>
              <p className="mt-1 text-sm text-muted">{f.body}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold">Integrations</h2>
          <Link href="/integrations" className="flex items-center gap-1 text-sm font-semibold text-accent">
            See all <IconChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {INTEGRATIONS.map((i) => (
            <Link key={i.name} href={i.href}>
              <Card className="!p-5 transition hover:-translate-y-0.5 hover:shadow-lifted">
                <p className="font-semibold">{i.name}</p>
                <p className="mt-1 text-sm text-muted">{i.body}</p>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 pb-24">
        <Card className="!p-8">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div>
              <h2 className="font-display text-xl font-bold">Built for developers</h2>
              <p className="mt-1 max-w-sm text-sm text-muted">
                A public REST API and a typed npm client — no account or SDK required to just
                read availability.
              </p>
              <Link
                href="/developers"
                className="mt-4 flex w-fit items-center gap-1 text-sm font-semibold text-accent"
              >
                Read the API docs <IconChevronRight className="h-4 w-4" />
              </Link>
            </div>
            <pre className="max-w-sm overflow-x-auto rounded-xl bg-surface-muted p-4 text-xs leading-relaxed">
              <code>{`import { createHykeCalClient } from "hykecal-client";

const hykecal = createHykeCalClient({
  baseUrl: "https://hykecal.vercel.app",
});

const slots = await hykecal.getSlots(
  "15-min-call", from, to
);`}</code>
            </pre>
          </div>
        </Card>
      </section>
    </main>
  );
}
