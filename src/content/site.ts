/**
 * Core identity. These values appear in the header, footer, metadata and structured
 * data. See CONTENT_GUIDE.md §1.
 */
export const site = {
  name: "Ellie Coburn",
  descriptor: "In Service of Family Life",
  location: "San Diego, California",
  city: "San Diego",
  region: "CA",
  country: "US",
  /** Shown in emails and signatures. */
  signature: "Ellie Coburn, M.Ed., PCD(DONA)",
  professionalIdentity:
    "A San Diego-based postpartum doula, early childhood educator, and family care professional providing postpartum care, family consultation, housekeeping, home organization, meal preparation, and family concierge services.",
  /** Public URL. Set NEXT_PUBLIC_SITE_URL in the environment; this is the fallback. */
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  /** First year of the practice for the copyright line. null = current year only. */
  copyrightStartYear: null as number | null,
} as const;

/**
 * Service area. The radius is an internal guide and is not published until confirmed.
 * Never publish a home address, ZIP code or map pin.
 */
export const serviceArea = {
  copy: "I provide in-home services to families throughout San Diego.",
  /** Used in structured data as the area served. */
  areaServed: "San Diego, California",
  radiusMiles: 20,
  radiusPublished: false,
};
