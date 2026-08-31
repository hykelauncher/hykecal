import Link from "next/link";
import { Card, Badge, buttonClass } from "@/components/ui";
import { IconUsers, IconCalendarClock, IconLink, IconGitHub } from "@/components/icons";

const AUDIENCES = [
  {
    icon: IconUsers,
    name: "Freelancers & consultants",
    body: "One instance, one owner, one booking link — exactly the shape most freelance scheduling needs, without paying a monthly SaaS fee for it.",
  },
  {
    icon: IconCalendarClock,
    name: "Coaches & educators",
    body: "Event types with buffers between sessions, weekly hours, and date overrides for the days you're not taking bookings.",
  },
  {
    icon: IconUsers,
    name: "Small agencies & teams",
    body: "No multi-user support yet — each person deploys their own instance. Cheap to run, and each owner keeps full control of their own data.",
  },
  {
    icon: IconLink,
    name: "Developers & builders",
    body: "Skip the booking UI entirely and call the public REST API or hykecal-client directly from your own product.",
  },
];

export default function SolutionsPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 pb-24 pt-10">
      <Badge tone="accent">Solutions</Badge>
      <h1 className="mt-4 font-display text-3xl font-bold">Who HykeCal is for</h1>
      <p className="mt-3 max-w-xl leading-relaxed text-muted">
        HykeCal is single-owner per instance today — no fake case studies, no logos we don&apos;t
        have. Here&apos;s who it genuinely fits right now.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {AUDIENCES.map((a) => (
          <Card key={a.name} className="!p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <a.icon className="h-5 w-5" />
            </div>
            <p className="mt-3 font-display text-lg font-bold">{a.name}</p>
            <p className="mt-1 text-sm text-muted">{a.body}</p>
          </Card>
        ))}
      </div>

      <Card className="mt-8 flex flex-wrap items-center justify-between gap-4 !p-6">
        <div>
          <p className="font-semibold">Need multi-user support?</p>
          <p className="mt-1 text-sm text-muted">
            Team/agency accounts are on the <Link href="/enterprise" className="font-medium text-accent underline underline-offset-4">roadmap</Link>, not built yet.
          </p>
        </div>
        <a
          href="https://github.com/hykelauncher/hykecal"
          target="_blank"
          rel="noreferrer noopener"
          className={buttonClass("primary", "sm")}
        >
          <IconGitHub className="h-4 w-4" />
          View the code
        </a>
      </Card>
    </main>
  );
}
