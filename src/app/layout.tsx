import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "@/content/site";
import { seo } from "@/content/seo";
import { publishedServices, serviceHref } from "@/content/services";
import { hasKindWords } from "@/content/testimonials";
import { publicContact } from "@/content/contact";
import { AvailabilityNotice } from "@/components/AvailabilityNotice";
import { SiteHeader, type NavItem } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Lockup } from "@/components/Lockup";
import { jsonLd, personSchema } from "@/lib/structured-data";

import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/chrome.css";
import "@/styles/sections.css";
import "@/styles/service.css";
import "@/styles/form.css";

const newsreader = localFont({
  src: [
    { path: "../fonts/newsreader-roman.woff2", style: "normal", weight: "300 400" },
    { path: "../fonts/newsreader-italic.woff2", style: "italic", weight: "300 400" },
  ],
  variable: "--font-newsreader",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

const dmSans = localFont({
  src: [{ path: "../fonts/dm-sans.woff2", style: "normal", weight: "100 1000" }],
  variable: "--font-dm-sans",
  display: "swap",
  fallback: ["system-ui", "-apple-system", "Segoe UI", "sans-serif"],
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
  themeColor: "#F5F2EB",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const navItems: NavItem[] = [
    { label: "Signature Offerings", href: "/#signature" },
    { label: "Investment", href: "/#investment" },
    ...(hasKindWords ? [{ label: "Kind Words", href: "/#kind-words" }] : []),
  ];
  const navServices = publishedServices.map((s) => ({
    number: s.number,
    name: s.name,
    shortLine: s.shortLine,
    href: serviceHref(s.slug),
  }));

  return (
    <html lang="en" className={`${newsreader.variable} ${dmSans.variable}`}>
      <body>
        <a href="#content" className="skip">
          Skip to content
        </a>
        <AvailabilityNotice />
        <SiteHeader
          lockup={<Lockup hideDescriptorOnSmall />}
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
