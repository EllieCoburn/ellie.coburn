/**
 * Shared content types. Editing content? You probably want one of the other files in
 * this folder; see CONTENT_GUIDE.md.
 *
 * Headings are plain text. Don't use *asterisks* for italic emphasis (DESIGN.md §4).
 */

export type ServiceSlug =
  | "postpartum"
  | "infancy-childhood"
  | "housekeeping"
  | "organization"
  | "kitchen-pantry"
  | "family-concierge"
  | "consultation"
  | "end-of-life-bereavement"
  | "birth-support";

export interface ServiceCategory {
  title: string;
  description?: string;
  items?: string[];
}

/**
 * One section of a service page. Sections render in the order given; choose the type
 * that fits the content (DESIGN.md §7).
 *
 * - groups:   several categories, each with a short list (the main "what's included")
 * - feature:  one highlighted area of work on a tinted band, e.g. Deep Cleaning
 * - approach: short titled examples of how the work is done
 * - list:     one plain list, set in columns
 */
export type ServiceSection =
  | { type: "groups"; id: string; heading: string; intro?: string; categories: ServiceCategory[] }
  | { type: "feature"; id: string; heading: string; text: string[]; items?: string[]; note?: string; photo?: string }
  | { type: "approach"; id: string; heading: string; intro?: string; items: { title: string; text: string }[] }
  | { type: "list"; id: string; heading: string; intro?: string; items: string[] };

export interface Service {
  slug: ServiceSlug;
  /** Sort key only. Never displayed (DESIGN.md §10). */
  number: string;
  name: string;
  /** Shorter name for the header, menus and footer ("End of Life"). Defaults to name. */
  navName?: string;
  /** Page heading, when it differs from the name used in menus ("Home Organization"). */
  title?: string;
  /** A descriptive line beneath the page heading ("Meal Planning & In-Home Preparation"). */
  subtitle?: string;
  /** false = not shown anywhere: navigation, routes, sitemap, metadata, structured data. */
  published: boolean;
  /** One sentence: the services collection, menus and related links. */
  summary: string;
  /** Three or four concrete examples shown under the summary in the services collection. */
  highlights: string[];
  seo: { title: string; description: string };
  /** The opening paragraphs of the service page. Plain, specific, first person. */
  intro: string[];
  sections: ServiceSection[];
  /** Scope notes ("Good to know"). */
  notes?: { title: string; text: string }[];
  /** Photography slot ids from photography.ts. */
  photos: { card?: string; opening?: string };
  faqGroup?: string;
  ctaLabel: string;
  /**
   * The Investment paragraph on the service page when no hourly rate applies to the
   * service (consultations and end-of-life support are estimated individually).
   */
  investmentText?: string;
  related: ServiceSlug[];
}

export interface SignatureOffering {
  id: string;
  /** Sort key only. Never displayed. */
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
  orientation: "portrait" | "landscape" | "square";
  ratio: string;
  recommendedFile: string;
}
