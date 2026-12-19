import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "@/content/site";
import { seo } from "@/content/seo";
import { publishedServices, serviceHref } from "@/content/services";
import { hasKindWords } from "@/content/testimonials";
import { publicContact } from "@/content/contact";
import { hasPublishedRates } from "@/content/pricing";
import { AvailabilityNotice } from "@/components/AvailabilityNotice";
import { SiteHeader, type NavItem } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Lockup } from "@/components/Lockup";
import { jsonLd, personSchema } from "@/lib/structured-data";

import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/chrome.css";
import "@/styles/home.css";
import "@/styles/service.css";
import "@/styles/investment.css";
import "@/styles/form.css";

const instrumentSans = localFont({
  src: [
    { path: "../fonts/instrument-sans.woff2", style: "normal", weight: "400 700" },
    { path: "../fonts/instrument-sans-italic.woff2", style: "italic", weight: "400 700" },
  ],
  variable: "--font-sans",
  display: "swap",
  fallback: ["system-ui", "-apple-system", "Segoe UI", "Helvetica Neue", "Arial", "sans-serif"],
  declarations: [{ prop: "font-stretch", value: "75% 100%" }],
});

/** Re-render hourly so the availability notice and the copyright year stay current. */
export const revalidate = 3600;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: seo.home.title, template: "%s" },
  description: seo.home.description,
  applicationName: site.name,
  authors: [{ name: site.name }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_US",
    title: seo.home.title,
    description: seo.home.description,
    images: [seo.ogImage],
  },
  twitter: { card: "summary_large_image", title: seo.home.title, description: seo.home.description, images: [seo.ogImage.url] },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#FCFCFA",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // "Investment" appears only while a confirmed rate is published; Kind Words only
  // with approved testimonials.
  const navItems: NavItem[] = [
    { label: "How It Works", href: "/#how-it-works" },
    ...(hasPublishedRates() ? [{ label: "Investment", href: "/investment" }] : []),
    ...(hasKindWords ? [{ label: "Kind Words", href: "/#kind-words" }] : []),
  ];
  const navServices = publishedServices.map((s) => ({
    name: s.navName ?? s.name,
    summary: s.summary,
    href: serviceHref(s.slug),
  }));

  return (
    <html lang="en" className={instrumentSans.variable}>
      <body>
        <a href="#content" className="skip">
          Skip to content
        </a>
        <AvailabilityNotice />
        <SiteHeader
          lockup={<Lockup />}
          items={navItems}
          services={navServices}
          smsHref={publicContact().smsHref}
        />
        <main id="content" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(personSchema())} />
      </body>
    </html>
  );
}
