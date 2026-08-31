import Link from "next/link";
import { Card, Badge, buttonClass } from "@/components/ui";
import { IconCheck, IconGitHub } from "@/components/icons";

const SELF_HOSTED_INCLUDES = [
  "Every feature — no gated tiers",
  "Your own database, your own domain",
  "MIT licensed, fork it freely",
];

export default function PricingPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 pb-24 pt-10">
      <Badge tone="accent">Pricing</Badge>
      <h1 className="mt-4 font-display text-3xl font-bold">Free today. More later.</h1>
      <p className="mt-3 max-w-xl leading-relaxed text-muted">
        HykeCal is open source and self-hosted, at no cost, right now. A commercial or hosted
        option is on the roadmap — there&apos;s nothing to announce yet, so nothing&apos;s listed
        here until it&apos;s real.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Card className="!p-6">
          <p className="font-display text-lg font-bold">Self-hosted</p>
          <p className="mt-1 font-display text-3xl font-extrabold">Free</p>
          <ul className="mt-4 flex flex-col gap-2 text-sm text-muted">
            {SELF_HOSTED_INCLUDES.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <IconCheck className="h-4 w-4 shrink-0 text-accent" />
                {item}
              </li>
            ))}
          </ul>
          <Link href="/docs/deploying" className={`mt-6 inline-flex ${buttonClass("primary", "sm")}`}>
            Deploy your own
          </Link>
        </Card>

        <Card className="!p-6 opacity-70">
          <div className="flex items-center justify-between">
            <p className="font-display text-lg font-bold">Commercial / hosted</p>
            <Badge tone="muted">Coming soon</Badge>
          </div>
          <p className="mt-1 font-display text-3xl font-extrabold">—</p>
          <p className="mt-4 text-sm text-muted">
            Nothing decided yet — no tiers, no numbers. Watch the repo to hear about it first.
          </p>
          <a
            href="https://github.com/hykelauncher/hykecal"
            target="_blank"
            rel="noreferrer noopener"
            className={`mt-6 inline-flex ${buttonClass("secondary", "sm")}`}
          >
            <IconGitHub className="h-4 w-4" />
            Watch on GitHub
          </a>
        </Card>
      </div>
    </main>
  );
}
