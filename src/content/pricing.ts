/**
 * Rates: support blocks and prepaid hours. SERVER-ONLY: importing this file from a
 * client component fails the build, so nothing unpublished can reach the browser.
 *
 * Confirmed by Ellie on 2026-12-19: daytime support $55/hour (90-minute minimum),
 * overnight support $62/hour (4-hour minimum), and prepaid hours at 5% off for 20 hours,
 * 10% off for 40 hours and 15% off for 65 hours. She calls these "support blocks".
 *
 * Every figure on the Investment page is computed from these values: change a rate or
 * a discount here and the page, the service pages and the homepage all follow.
 * Set `published: false` to withdraw a rate; it then disappears everywhere.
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
      "Postpartum care, childcare, housekeeping, organization, meal preparation and family concierge during the day.",
    published: true,
  },
  {
    id: "overnight",
    name: "Overnight support",
    rate: 62,
    minimumMinutes: 240,
    description: "Overnight newborn and postpartum care, and overnight childcare.",
    published: true,
  },
];

export interface PrepaidTier {
  hours: number;
  discountPercent: number;
}

/** Prepaid support blocks. Discounts apply to the hourly rate of either block. */
export const prepaid = {
  published: true,
  tiers: [
    { hours: 20, discountPercent: 5 },
    { hours: 40, discountPercent: 10 },
    { hours: 65, discountPercent: 15 },
  ] satisfies PrepaidTier[],
};

/** Which blocks apply to each service (shown on that service's page). */
export const serviceBlocks: Record<ServiceSlug, BlockId[]> = {
  postpartum: ["daytime", "overnight"],
  "infancy-childhood": ["daytime", "overnight"],
  housekeeping: ["daytime"],
  organization: ["daytime"],
  nourishment: ["daytime"],
  "family-concierge": ["daytime"],
  "birth-support": [],
};

export const ratesCopy = {
  heading: "Service Rates",
  /** Fallback when no rate is published. */
  text: "Rates are determined by the type of service, anticipated duration, frequency, and scope of work. I provide an estimate following an initial discussion of your needs.",
  ctaLabel: "Request an Estimate",
  detailsLabel: "View Service Rates",
  expensesNote:
    "Groceries, household supplies, organizing products and travel expenses are separate from service fees and always agreed in advance.",
};

/** Copy for the /investment page. */
export const investmentCopy = {
  heading: "Service Rates",
  lead: "My services are booked in support blocks and billed hourly. Blocks can be booked individually as needed, or prepaid at a reduced hourly rate.",
  blocksHeading: "Support Blocks",
  prepaidHeading: "Prepaid Support Blocks",
  prepaidText: "Prepaying for 20, 40, or 65 hours reduces the hourly rate.",
  estimateHeading: "Estimates",
  estimateText:
    "After an initial conversation about your household and the services you're considering, I'll recommend a schedule and provide an estimate before anything is booked.",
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
  name: string;
  /** "$55 per hour" */
  rate: string;
  /** "$55", for display where the unit is set separately. */
  amount: string;
  minimum: string;
  description: string;
}

function toPublic(b: SupportBlock): PublicBlock {
  return {
    id: b.id,
    name: b.name,
    rate: `${usd(b.rate)} per hour`,
    amount: usd(b.rate),
    minimum: formatMinimum(b.minimumMinutes),
    description: b.description,
  };
}

export function publicBlocks(): PublicBlock[] {
  return publishedBlocks().map(toPublic);
}

/** The published blocks that apply to one service. */
export function blocksForService(service: ServiceSlug): PublicBlock[] {
  const ids = serviceBlocks[service] ?? [];
  return publishedBlocks()
    .filter((b) => ids.includes(b.id))
    .map(toPublic);
}

export interface PrepaidRow {
  hours: number;
  discount: string;
  cells: { block: string; total: string; hourly: string; saving: string }[];
}

/** The prepaid table: one row per tier, one cell per published block. */
export function prepaidTable(): PrepaidRow[] {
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

/** "5–15%" for short summaries. */
export function prepaidRange() {
  if (!prepaid.published || prepaid.tiers.length === 0) return null;
  const pcts = prepaid.tiers.map((t) => t.discountPercent);
  return `${Math.min(...pcts)}–${Math.max(...pcts)}%`;
}
