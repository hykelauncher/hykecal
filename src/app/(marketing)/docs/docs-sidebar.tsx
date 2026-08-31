"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const PAGES = [
  { href: "/docs", label: "Getting started" },
  { href: "/docs/event-types-and-availability", label: "Event types & availability" },
  { href: "/docs/bookings-and-cancellation", label: "Bookings & cancellation" },
  { href: "/docs/google-calendar", label: "Google Calendar sync" },
  { href: "/docs/deploying", label: "Deploying your own" },
];

export function DocsSidebar() {
  const pathname = usePathname();
  return (
    <nav className="w-56 shrink-0 py-10">
      <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wide text-muted">Docs</p>
      <div className="flex flex-col gap-1">
        {PAGES.map((p) => {
          const active = pathname === p.href;
          return (
            <Link
              key={p.href}
              href={p.href}
              className={`rounded-xl px-3 py-2 text-sm font-medium transition ${
                active ? "bg-accent-soft text-accent" : "text-muted hover:bg-surface-muted hover:text-foreground"
              }`}
            >
              {p.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
