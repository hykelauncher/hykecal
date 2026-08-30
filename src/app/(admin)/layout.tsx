import Link from "next/link";
import { redirect } from "next/navigation";
import { isOwnerSession } from "@/lib/auth";

const NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/event-types", label: "Event types" },
  { href: "/availability", label: "Availability" },
  { href: "/bookings", label: "Bookings" },
  { href: "/settings", label: "Settings" },
];

/**
 * Gates every route under this group behind the owner's session cookie.
 * A Server Component check, not middleware — same shape as how
 * hykewebcreator gates its editor routes: the redirect happens before
 * anything under here renders, so there's no flash of protected content.
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await isOwnerSession())) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen">
      <nav className="flex gap-4 border-b border-line px-6 py-3 text-sm">
        {NAV.map((item) => (
          <Link key={item.href} href={item.href} className="text-muted hover:text-foreground">
            {item.label}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
