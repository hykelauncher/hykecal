"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconHome,
  IconCalendarClock,
  IconClock,
  IconUsers,
  IconSettings,
  IconLogOut,
} from "@/components/icons";
import { logoutAction } from "./actions";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: IconHome },
  { href: "/event-types", label: "Event types", icon: IconCalendarClock },
  { href: "/availability", label: "Availability", icon: IconClock },
  { href: "/bookings", label: "Bookings", icon: IconUsers },
  { href: "/settings", label: "Settings", icon: IconSettings },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-60 shrink-0 flex-col border-r border-line bg-surface px-4 py-6">
      <div className="mb-8 flex items-center gap-2 px-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent font-display text-sm font-bold text-white">
          H
        </div>
        <span className="font-display text-lg font-bold">HykeCal</span>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {NAV.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-accent-soft text-accent"
                  : "text-muted hover:bg-surface-muted hover:text-foreground"
              }`}
            >
              <Icon className="h-[18px] w-[18px]" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <form action={logoutAction}>
        <button
          type="submit"
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition hover:bg-surface-muted hover:text-foreground"
        >
          <IconLogOut className="h-[18px] w-[18px]" />
          Sign out
        </button>
      </form>
    </aside>
  );
}
