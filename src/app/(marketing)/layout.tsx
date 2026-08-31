import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

/**
 * The public brand surface — home, docs, developers, integrations. Stays
 * light regardless of the visitor's OS setting (`data-force-light`), same
 * reasoning as the booking page: a marketing site changing its whole look
 * because of a visitor's system dark-mode preference undercuts the brand.
 * The admin dashboard is the one surface that *does* follow OS preference.
 */
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-force-light className="min-h-screen">
      <SiteHeader />
      {children}
      <SiteFooter />
    </div>
  );
}
