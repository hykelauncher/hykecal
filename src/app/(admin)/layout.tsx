import { redirect } from "next/navigation";
import { isOwnerSession } from "@/lib/auth";
import { AdminSidebar } from "./admin-sidebar";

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
    <div className="flex min-h-screen">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
