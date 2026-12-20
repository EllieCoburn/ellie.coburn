import { publishedServices, serviceHref } from "@/content/services";
import { publicContact } from "@/content/contact";
import { hasPublishedRates } from "@/content/pricing";
import { SiteHeader, type NavItem } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { Lockup } from "./Lockup";
import { jsonLd, personSchema } from "@/lib/structured-data";

/** The public site's header, main landmark and footer (DESIGN.md §9). */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  // Primary navigation is About, Services, Investment, Inquire (DESIGN.md §9).
  // "Investment" appears only while a confirmed rate is published.
  const navItems: NavItem[] = [...(hasPublishedRates() ? [{ label: "Investment", href: "/investment" }] : [])];
  const navServices = publishedServices.map((s) => ({
    name: s.navName ?? s.name,
    summary: s.summary,
    href: serviceHref(s.slug),
  }));
  return (
    <>
      <a href="#content" className="skip">
        Skip to content
      </a>
      <SiteHeader lockup={<Lockup />} items={navItems} services={navServices} smsHref={publicContact().smsHref} />
      <main id="content" tabIndex={-1}>
        {children}
      </main>
      <SiteFooter />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(personSchema())} />
    </>
  );
}
