import { Card, Badge, buttonClass } from "@/components/ui";
import { IconUsers, IconLink, IconCalendarClock } from "@/components/icons";

const ROADMAP = [
  {
    icon: IconUsers,
    title: "Team / multi-user accounts",
    body: "Multiple owners sharing one instance, with per-person availability and event types.",
  },
  {
    icon: IconLink,
    title: "SSO",
    body: "Sign in to the dashboard with your identity provider instead of a shared admin password.",
  },
  {
    icon: IconCalendarClock,
    title: "Dedicated support",
    body: "A real support channel for teams running HykeCal in production.",
  },
];

export default function EnterprisePage() {
  return (
    <main className="mx-auto max-w-4xl px-6 pb-24 pt-10">
      <Badge tone="muted">Coming soon</Badge>
      <h1 className="mt-4 font-display text-3xl font-bold">Enterprise</h1>
      <p className="mt-3 max-w-xl leading-relaxed text-muted">
        None of this exists yet. HykeCal is a single-owner tool today — this page is the honest
        roadmap for what a team/enterprise tier would need, and an open invitation to build it.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {ROADMAP.map((r) => (
          <Card key={r.title} className="!p-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <r.icon className="h-4.5 w-4.5" />
            </div>
            <p className="mt-3 font-semibold">{r.title}</p>
            <p className="mt-1 text-sm text-muted">{r.body}</p>
          </Card>
        ))}
      </div>

      <Card className="mt-8 flex flex-wrap items-center justify-between gap-4 !p-6">
        <div>
          <p className="font-semibold">Want this sooner?</p>
          <p className="mt-1 text-sm text-muted">
            Open an issue on GitHub — real interest is what moves this up the roadmap.
          </p>
        </div>
        <a
          href="https://github.com/hykelauncher/hykecal/issues/new"
          target="_blank"
          rel="noreferrer noopener"
          className={buttonClass("primary", "sm")}
        >
          Open an issue
        </a>
      </Card>
    </main>
  );
}
