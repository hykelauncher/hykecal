"use client";

import { useState } from "react";
import Link from "next/link";
import { buttonClass } from "@/components/ui";
import { IconGitHub, IconMenu, IconX } from "@/components/icons";

const NAV = [
  { href: "/solutions", label: "Solutions" },
  { href: "/enterprise", label: "Enterprise" },
  { href: "/ai", label: "AI", soon: true },
  { href: "/developers", label: "Developer" },
  { href: "/resources", label: "Resources" },
  { href: "/pricing", label: "Pricing" },
];

function SoonPill() {
  return (
    <span className="rounded-pill bg-accent-soft px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-accent">
      Soon
    </span>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="relative mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
      <Link href="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent font-display text-sm font-bold text-white">
          H
        </div>
        <span className="font-display text-lg font-bold">HykeCal</span>
      </Link>

      <nav className="hidden items-center gap-5 text-sm font-medium text-muted lg:flex">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-1.5 transition hover:text-foreground"
          >
            {item.label}
            {item.soon ? <SoonPill /> : null}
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

      <div className="flex items-center gap-2">
        <Link href="/login" className={`hidden sm:inline-flex ${buttonClass("secondary", "sm")}`}>
          Sign in
        </Link>
        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="flex h-9 w-9 items-center justify-center rounded-full text-foreground lg:hidden"
        >
          {open ? <IconX className="h-5 w-5" /> : <IconMenu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <nav className="absolute inset-x-4 top-full z-20 mt-2 flex flex-col gap-1 rounded-card border border-line bg-surface p-3 shadow-lifted lg:hidden">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-muted transition hover:bg-surface-muted hover:text-foreground"
            >
              {item.label}
              {item.soon ? <SoonPill /> : null}
            </Link>
          ))}
          <a
            href="https://github.com/hykelauncher/hykecal"
            target="_blank"
            rel="noreferrer noopener"
            className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-muted transition hover:bg-surface-muted hover:text-foreground"
          >
            <IconGitHub className="h-4 w-4" />
            GitHub
          </a>
          <Link
            href="/login"
            onClick={() => setOpen(false)}
            className="mt-1 rounded-xl px-3 py-2 text-sm font-semibold text-accent transition hover:bg-accent-soft"
          >
            Sign in
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
