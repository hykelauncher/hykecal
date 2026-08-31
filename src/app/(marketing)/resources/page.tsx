import { Card, Badge } from "@/components/ui";
import { IconHome, IconLink, IconGitHub, IconUsers } from "@/components/icons";

const RESOURCES = [
  {
    icon: IconHome,
    name: "Documentation",
    body: "Getting started, event types & availability, bookings, Google Calendar sync, deploying your own.",
    href: "/docs",
  },
  {
    icon: IconLink,
    name: "Integrations",
    body: "Google Calendar, hykecal-client, hykewebcreator, and how to build your own.",
    href: "/integrations",
  },
  {
    icon: IconGitHub,
    name: "GitHub repo",
    body: "Source code, issues, and pull requests.",
    href: "https://github.com/hykelauncher/hykecal",
    external: true,
  },
  {
    icon: IconUsers,
    name: "Issues",
    body: "Ask questions, report a bug, or propose a feature.",
    href: "https://github.com/hykelauncher/hykecal/issues",
    external: true,
  },
];

export default function ResourcesPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 pb-24 pt-10">
      <Badge tone="accent">Resources</Badge>
      <h1 className="mt-4 font-display text-3xl font-bold">Everything else</h1>
      <p className="mt-3 max-w-xl leading-relaxed text-muted">
        Docs, integrations, and the project itself.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {RESOURCES.map((r) => {
          const anchorProps = r.external
            ? { target: "_blank" as const, rel: "noreferrer noopener" }
            : {};
          return (
            <a key={r.name} href={r.href} {...anchorProps}>
              <Card className="!p-5 transition hover:-translate-y-0.5 hover:shadow-lifted">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <r.icon className="h-5 w-5" />
                </div>
                <p className="mt-3 font-display text-lg font-bold">{r.name}</p>
                <p className="mt-1 text-sm text-muted">{r.body}</p>
              </Card>
            </a>
          );
        })}
      </div>
    </main>
  );
}
