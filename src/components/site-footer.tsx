import Link from "next/link";
import { IconGitHub } from "@/components/icons";

const LINKS = [
  { href: "/solutions", label: "Solutions" },
  { href: "/enterprise", label: "Enterprise" },
  { href: "/ai", label: "AI" },
  { href: "/developers", label: "Developer" },
  { href: "/resources", label: "Resources" },
  { href: "/pricing", label: "Pricing" },
  { href: "/login", label: "Sign in" },
];

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-24 max-w-6xl border-t border-line px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm text-muted">
          <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent text-xs font-bold text-white">
            H
          </div>
          HykeCal — open source, self-hosted today.
        </div>
        <nav className="flex flex-wrap items-center gap-5 text-sm font-medium text-muted">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="transition hover:text-foreground">
              {l.label}
            </Link>
          ))}
          <a
            href="https://github.com/hykelauncher/hykecal"
            target="_blank"
            rel="noreferrer noopener"
            className="flex items-center gap-1.5 transition hover:text-foreground"
          >
            <IconGitHub className="h-4 w-4" />
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
}
