import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "@/content/site";
import { seo } from "@/content/seo";

import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/chrome.css";
import "@/styles/home.css";
import "@/styles/service.css";
import "@/styles/investment.css";
import "@/styles/form.css";

const instrumentSans = localFont({
  src: [
    {
      path: "../fonts/instrument-sans.woff2",
      style: "normal",
      weight: "400 700",
    },
    {
      path: "../fonts/instrument-sans-italic.woff2",
      style: "italic",
      weight: "400 700",
    },
  ],
  variable: "--font-sans",
  display: "swap",
  fallback: [
    "system-ui",
    "-apple-system",
    "Segoe UI",
    "Helvetica Neue",
    "Arial",
    "sans-serif",
  ],
  declarations: [{ prop: "font-stretch", value: "75% 100%" }],
});

/* The wordmark "Ellie Coburn" is the site's only serif (Ellie's instruction,
   2026-12-19; DESIGN.md §2). Nothing else uses this family. */
const newsreader = localFont({
  src: [
    {
      path: "../fonts/newsreader-roman.woff2",
      style: "normal",
      weight: "300 400",
    },
  ],
  variable: "--font-serif",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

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
  twitter: {
    card: "summary_large_image",
    title: seo.home.title,
    description: seo.home.description,
    images: [seo.ogImage.url],
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#FCFCFA",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${instrumentSans.variable} ${newsreader.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
