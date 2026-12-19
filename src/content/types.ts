/**
 * Shared content types. Editing content? You probably want one of the other files in
 * this folder; see CONTENT_GUIDE.md.
 *
 * Text fields may use *asterisks* to mark an italic phrase, e.g. "Care for *you*, too."
 */

export type ServiceSlug =
  | "postpartum"
  | "infancy-childhood"
  | "housekeeping"
  | "organization"
  | "nourishment"
  | "family-concierge"
  | "birth-support";

/** Chapter accent colors (DESIGN.md §3.2). */
export type Accent = "clay" | "olive" | "stone" | "tobacco" | "deep-olive" | "espresso";

export interface ServiceCategory {
  /** Optional number shown before the title, e.g. "01". */
  number?: string;
  title: string;
  description?: string;
  items?: string[];
}

/** One block of a service page. The order of blocks differs per service (DESIGN.md §15). */
export type ServiceBlock =
  | { type: "body" }
  | { type: "statement"; text: string }
  | { type: "ledger"; heading?: string; note?: string; categories: ServiceCategory[]; columns?: 2 | 3 }
  | { type: "chapters"; heading?: string; note?: string; categories: ServiceCategory[] }
  | { type: "band"; tone: "espresso" | "deep-olive" | "linen"; heading: string; paragraphs: string[]; photo?: string }
  | { type: "moments"; heading: string; intro?: string; moments: { title: string; text: string }[] }
  | { type: "flow"; heading: string; items: string[] }
  | { type: "notes"; heading?: string; notes: { title: string; text: string }[] }
  | { type: "plate"; photo: string; caption?: string; side: "left" | "right"; text?: string };

export interface Service {
  slug: ServiceSlug;
  number: string;
  name: string;
  /** false = not shown anywhere: navigation, routes, sitemap, metadata, structured data. */
  published: boolean;
  /** One line for the service index and menus. */
  shortLine: string;
  /** A longer descriptive line used on the typographic index plate. */
  plateLine: string;
  accent: Accent;
  seo: { title: string; description: string };
  headline: string;
  intro: string;
  body: string[];
  blocks: ServiceBlock[];
  /** Photography slot ids from photography.ts. */
  photos: { opening?: string; index?: string; menu?: string };
  faqGroup?: string;
  ctaLabel: string;
  related: ServiceSlug[];
}

export interface SignatureOffering {
  id: string;
  number: string;
  name: string;
  summary: string;
  inclusions: string[];
  services: ServiceSlug[];
  featured: boolean;
  published: boolean;
  photo?: string;
}

export interface FaqItem {
  id: string;
  question: string;
  /** null = not yet confirmed. Unconfirmed answers are never rendered. */
  answer: string | null;
  published: boolean;
}

export interface FaqGroup {
  id: string;
  title: string;
  items: FaqItem[];
}

export interface Testimonial {
  quote: string;
  attribution: string;
  service?: ServiceSlug;
  neighborhood?: string;
  /** Only approved, genuine testimonials with written permission. */
  approved: boolean;
}

export type PhotoPermission = "approved" | "pending" | "not-for-web";

export interface PhotoSlot {
  id: string;
  /** Path under /public, e.g. "/images/hero/kitchen-morning.jpg". null until supplied. */
  src: string | null;
  width: number;
  height: number;
  alt: string;
  /** CSS object-position, e.g. "50% 30%". */
  focal?: string;
  permission: PhotoPermission;
  /** Documentation only (PHOTOGRAPHY_GUIDE.md). */
  placement: string;
  subject: string;
  orientation: "portrait" | "landscape";
  ratio: string;
  recommendedFile: string;
}
