/**
 * Investment: hourly rates, minimums and prepaid arrangements. SERVER-ONLY: importing
 * this file from a client component fails the build, so nothing here can reach the
 * browser except what a server component deliberately renders.
 *
 * Confirmed by Ellie on 2026-12-19: daytime support $55/hour (90-minute minimum),
 * overnight support $62/hour (4-hour minimum), and prepaid arrangements at 5% off for
 * 20 hours, 10% off for 40 hours and 15% off for 65 hours.
 *
 * PUBLIC vs PRIVATE (Ellie, 2026-12-19, EDITORIAL_GUIDELINES.md §13):
 * - Public: the standard hourly rates, their minimums, which services they apply to,
 *   the expenses note, and the fact that prepaid arrangements of 20 hours or more
 *   receive preferential pricing. Ellie, 2026-12-19: "don't set a limit"; public copy
 *   never lists fixed arrangement sizes.
 * - Private (proposals and correspondence only): discount percentages, package totals,
 *   effective hourly rates and savings. `prepaid` and `prepaidProposal()` hold them for
 *   proposals; no page or component may render them.
 * See CONTENT_GUIDE.md §7.
 */
import "server-only";
import type { ServiceSlug } from "./types";

export type BlockId = "daytime" | "overnight";

export interface SupportBlock {
  id: BlockId;
  name: string;
  /** US dollars per hour. */
  rate: number;
  /** Shortest booking, in minutes. */
  minimumMinutes: number;
  /** What the block covers, in one plain sentence. */
  description: string;
  published: boolean;
}

export const supportBlocks: SupportBlock[] = [
  {
    id: "daytime",
    name: "Daytime support",
    rate: 55,
    minimumMinutes: 90,
    description:
      "Postpartum care, childcare, housekeeping, home organization, meal preparation, and family concierge services during the day.",
    published: true,
  },
  {
    id: "overnight",
    name: "Overnight support",
    rate: 62,
    minimumMinutes: 240,
    description: "Overnight newborn and postpartum care, and overnight childcare. Not offered for household services.",
    published: true,
  },
];

export interface PrepaidTier {
  hours: number;
  discountPercent: number;
}

/**
 * Prepaid arrangements. PRIVATE: for proposals only, never rendered (see header).
 * Discounts apply to the hourly rate of either block.
 */
export const prepaid = {
  published: true,
  tiers: [
    { hours: 20, discountPercent: 5 },
    { hours: 40, discountPercent: 10 },
    { hours: 65, discountPercent: 15 },
  ] satisfies PrepaidTier[],
};

/**
 * Which rates apply to each service, and what each is called on that service's page
 * ("Daytime Postpartum Care"). Services not listed here show the estimate paragraph.
 */
export const serviceBlocks: Record<ServiceSlug, { block: BlockId; label: string }[]> = {
  postpartum: [
    { block: "daytime", label: "Daytime Postpartum Care" },
    { block: "overnight", label: "Overnight Postpartum Care" },
  ],
  "infancy-childhood": [
    { block: "daytime", label: "Daytime Childcare" },
    { block: "overnight", label: "Overnight Childcare" },
  ],
  housekeeping: [{ block: "daytime", label: "Housekeeping" }],
  organization: [{ block: "daytime", label: "Home Organization" }],
  "kitchen-pantry": [{ block: "daytime", label: "Kitchen & Pantry" }],
  "family-concierge": [{ block: "daytime", label: "Family Concierge Services" }],
  // Estimated individually (Ellie, 2026-12-19): the service's own `investmentText`.
  consultation: [],
  "end-of-life-bereavement": [],
  "birth-support": [],
};

/** Shared copy for the Investment summaries on the homepage and service pages. */
export const investmentSummary = {
  heading: "Investment",
  /** Shown on service pages beneath the rates. */
  serviceText:
    "Preferential pricing is available to families arranging extended or recurring care. I'm happy to provide a personalized proposal following an initial discussion of your needs.",
  /** Shown on the homepage beneath the rates. */
  homeText:
    "For families seeking ongoing support, I offer prepaid arrangements with preferential pricing. A detailed proposal is available upon inquiry.",
  /** Fallback when no rate applies or none is published. */
  estimateText:
    "Investment is determined by the scope of the project, anticipated duration, and frequency of service. A personalized estimate is provided following an initial consultation.",
  ctaLabel: "Inquire About Services",
  detailsLabel: "View Investment Details",
  expensesNote:
    "Groceries, household supplies, organizing products, and travel expenses are separate from service fees and always agreed in advance.",
};

/** Copy for the /investment page. */
export const investmentCopy = {
  heading: "Investment",
  ratesHeading: "Hourly Rates",
  arrangementsHeading: "Extended Care Arrangements",
  arrangementsText: [
    "For families interested in establishing a more consistent schedule of support, I offer prepaid arrangements of 20 hours or more with preferential pricing. These can be structured around the anticipated needs of your household.",
    "Each arrangement can be personalized to accommodate your family's schedule, service preferences, and anticipated duration of care. Working with the same household over time allows me to learn its routines and preferences, and to provide consistent, continuous support.",
  ],
  /** Services priced by estimate rather than by the hourly rates. */
  estimatedHeading: "Consultation and End-of-Life Support",
  estimatedText:
    "Consultations and end-of-life and bereavement support are arranged individually, according to the type of assistance requested and the scope of work. I provide an estimate in advance.",
  proposalHeading: "Personalized Proposals",
  proposalText:
    "After an initial conversation about your household and the services you're considering, I'll recommend a schedule and provide a detailed proposal before anything is booked.",
  ctaLabel: "Request a Proposal",
};

/**
 * Policies Ellie hasn't confirmed yet. Each stays hidden until filled in and published.
 * Open questions (2026-12-19): whether prepaid hours expire, whether a prepaid set can
 * mix daytime and overnight hours, when overnight hours begin, and how deep cleaning
 * with the professional team is priced.
 */
export const pricingPolicies = {
  prepaidExpiry: { text: "", published: false },
  prepaidMixing: { text: "", published: false },
  overnightHours: { text: "", published: false },
  deepCleaning: { text: "", published: false },
  weekend: { text: "", published: false },
  holiday: { text: "", published: false },
  travel: { text: "", published: false },
};

/*
 * Historical rates are deliberately NOT stored in this repository (source code may be
 * visible to others).
 */

// ---------------------------------------------------------------------------
// Derived values. Nothing below holds a figure of its own.

const usd = (n: number) =>
  `$${n.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;

/** Rounds to cents without floating-point drift (e.g. 3038.75). */
const cents = (n: number) => Math.round(n * 100) / 100;

export function formatMinimum(minutes: number) {
  return minutes % 60 === 0 ? `${minutes / 60}-hour minimum` : `${minutes}-minute minimum`;
}

export function publishedBlocks() {
  return supportBlocks.filter((b) => b.published && b.rate > 0);
}

export function hasPublishedRates() {
  return publishedBlocks().length > 0;
}

export interface PublicBlock {
  id: BlockId;
  /** The block's general name, or its service-specific label on a service page. */
  name: string;
  /** "$55 per hour" */
  rate: string;
  /** "$55", for display where the unit is set separately. */
  amount: string;
  minimum: string;
  description: string;
}

function toPublic(b: SupportBlock, label?: string): PublicBlock {
  return {
    id: b.id,
    name: label ?? b.name,
    rate: `${usd(b.rate)} per hour`,
    amount: usd(b.rate),
    minimum: formatMinimum(b.minimumMinutes),
    description: b.description,
  };
}

export function publicBlocks(): PublicBlock[] {
  return publishedBlocks().map((b) => toPublic(b));
}

/** The published blocks that apply to one service, under that service's labels. */
export function blocksForService(service: ServiceSlug): PublicBlock[] {
  const published = publishedBlocks();
  return (serviceBlocks[service] ?? []).flatMap(({ block, label }) => {
    const b = published.find((p) => p.id === block);
    return b ? [toPublic(b, label)] : [];
  });
}

/**
 * The Investment page's opening sentence, from the published rates:
 * "Daytime support is offered at $55 per hour, with overnight care offered at $62 per hour."
 */
export function investmentLead() {
  const day = publishedBlocks().find((b) => b.id === "daytime");
  const night = publishedBlocks().find((b) => b.id === "overnight");
  if (day && night)
    return `Daytime support is offered at ${usd(day.rate)} per hour, with overnight care offered at ${usd(night.rate)} per hour.`;
  if (day) return `Daytime support is offered at ${usd(day.rate)} per hour.`;
  if (night) return `Overnight care is offered at ${usd(night.rate)} per hour.`;
  return investmentSummary.estimateText;
}

// ---------------------------------------------------------------------------
// PRIVATE: proposal figures. For Ellie's proposals and correspondence only. Never
// import these into a page, component, route, metadata or structured data.

export interface PrepaidRow {
  hours: number;
  discount: string;
  cells: { block: string; total: string; hourly: string; saving: string }[];
}

/** Prepaid figures for a proposal: one row per tier, one cell per published block. */
export function prepaidProposal(): PrepaidRow[] {
  if (!prepaid.published) return [];
  const blocks = publishedBlocks();
  if (blocks.length === 0) return [];
  return prepaid.tiers.map((t) => ({
    hours: t.hours,
    discount: `${t.discountPercent}% off`,
    cells: blocks.map((b) => {
      const full = b.rate * t.hours;
      const hourly = cents(b.rate * (1 - t.discountPercent / 100));
      const total = cents(hourly * t.hours);
      return {
        block: b.name,
        total: usd(total),
        hourly: `${usd(hourly)} per hour`,
        saving: usd(cents(full - total)),
      };
    }),
  }));
}
