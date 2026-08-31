import { Card, Badge, buttonClass } from "@/components/ui";
import { IconSparkles, IconClock, IconLink } from "@/components/icons";

const IDEAS = [
  {
    icon: IconSparkles,
    title: "Smart slot suggestions",
    body: "Rank open slots by how well they fit both sides' usual patterns instead of just listing every open slot chronologically.",
  },
  {
    icon: IconClock,
    title: "Natural-language booking",
    body: "\"Book me 30 minutes with Ada next Tuesday afternoon\" resolved against the real availability API.",
  },
  {
    icon: IconLink,
    title: "Meeting prep summaries",
    body: "A short brief generated from the invitee's notes before a call starts.",
  },
];

export default function AiPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 pb-24 pt-10">
      <Badge tone="muted">Coming soon</Badge>
      <h1 className="mt-4 font-display text-3xl font-bold">AI</h1>
      <p className="mt-3 max-w-xl leading-relaxed text-muted">
        Nothing here is built. These are ideas for what AI-assisted scheduling could look like on
        top of HykeCal&apos;s existing public API — an open invitation for a contributor to pick
        one up, not a feature you can use today.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {IDEAS.map((idea) => (
          <Card key={idea.title} className="!p-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <idea.icon className="h-4.5 w-4.5" />
            </div>
            <p className="mt-3 font-semibold">{idea.title}</p>
            <p className="mt-1 text-sm text-muted">{idea.body}</p>
          </Card>
        ))}
      </div>

      <Card className="mt-8 flex flex-wrap items-center justify-between gap-4 !p-6">
        <div>
          <p className="font-semibold">Want to build one of these?</p>
          <p className="mt-1 text-sm text-muted">
            The REST API these would build on is already public and documented — start there.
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
