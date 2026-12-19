/**
 * Investment. SERVER-ONLY: importing this file from a client component fails the build,
 * so unpublished rates can never be bundled into browser JavaScript.
 *
 * Nothing numeric is published until Ellie confirms current rates. To publish a rate:
 * fill in `amount`, set `published: true`. See CONTENT_GUIDE.md §7.
 */
import "server-only";
import type { ServiceSlug } from "./types";

export const investmentIntro = {
  label: "Investment",
  heading: "Finding the right arrangement.",
  paragraphs: [
    "Some families know exactly what they're looking for. Others would benefit from a combination of services that changes a little from week to week.",
    "I'm happy to discuss what would feel most helpful to your household and provide a clear understanding of the anticipated investment before we make a commitment.",
  ],
  ctaLabel: "Discuss an arrangement",
  expensesNote:
    "Groceries, household supplies, organizing products and travel expenses are separate from service fees and are always agreed in advance.",
};

export type RateUnit = "hour" | "night" | "visit" | "project" | "week";

export interface Rate {
  label: string;
  /** In US dollars. null until confirmed. */
  amount: number | null;
  unit: RateUnit;
  /** "from" shows "From $X". */
  from?: boolean;
  /** e.g. "3-hour minimum". Only shown when the rate is published. */
  detail?: string;
  published: boolean;
}

export interface ServicePricing {
  service: ServiceSlug;
  /** Shown whenever no published rates exist. */
  summary: string;
  rates: Rate[];
}

export const pricing: ServicePricing[] = [
  {
    service: "postpartum",
    summary: "Individualized arrangements",
    rates: [
      { label: "Daytime postpartum care", amount: null, unit: "hour", published: false },
      { label: "Overnight postpartum care", amount: null, unit: "hour", published: false },
    ],
  },
  {
    service: "infancy-childhood",
    summary: "Rates available upon inquiry",
    rates: [
      { label: "Childcare", amount: null, unit: "hour", published: false },
      { label: "Evening and weekend care", amount: null, unit: "hour", published: false },
      { label: "Overnight childcare", amount: null, unit: "night", published: false },
    ],
  },
  {
    service: "housekeeping",
    summary: "Based on the scope of care",
    rates: [
      { label: "Routine housekeeping", amount: null, unit: "hour", published: false },
      { label: "Deep cleaning with partners", amount: null, unit: "project", from: true, published: false },
    ],
  },
  {
    service: "organization",
    summary: "Hourly and project-based arrangements",
    rates: [
      { label: "Organization", amount: null, unit: "hour", published: false },
      { label: "Organization projects", amount: null, unit: "project", from: true, published: false },
    ],
  },
  {
    service: "nourishment",
    summary: "Personalized arrangements",
    rates: [{ label: "Meal preparation", amount: null, unit: "visit", from: true, published: false }],
  },
  {
    service: "family-concierge",
    summary: "Occasional and recurring arrangements",
    rates: [{ label: "Family concierge", amount: null, unit: "hour", published: false }],
  },
];

/** Additional pricing policies. Each stays hidden until filled in and published. */
export const pricingPolicies = {
  minimumDuration: { text: "", published: false },
  weekend: { text: "", published: false },
  holiday: { text: "", published: false },
  recurring: { text: "", published: false },
  multiService: { text: "", published: false },
  travel: { text: "", published: false },
};

/** Signature offering prices, keyed by offering id. Unpublished until confirmed. */
export const signaturePrices: Record<string, Rate> = {};

/*
 * Historical rates are deliberately NOT stored in this repository (source code may be
 * visible to others). Ellie has a previous three-tier overnight postpartum structure on
 * file privately; confirm current rates with her and enter them above.
 */

const unitLabel: Record<RateUnit, string> = {
  hour: "per hour",
  night: "per night",
  visit: "per visit",
  project: "per project",
  week: "per week",
};

export function formatRate(rate: Rate) {
  if (!rate.published || rate.amount == null) return null;
  const amount = `$${rate.amount.toLocaleString("en-US")}`;
  return `${rate.from ? "From " : ""}${amount} ${unitLabel[rate.unit]}`;
}

/** Public view of pricing for a service: the summary plus any published rates. */
export function publicPricing(service: ServiceSlug) {
  const entry = pricing.find((p) => p.service === service);
  if (!entry) return null;
  const rates = entry.rates
    .map((r) => ({ label: r.label, value: formatRate(r), detail: r.published ? r.detail : undefined }))
    .filter((r): r is { label: string; value: string; detail: string | undefined } => r.value !== null);
  return { summary: entry.summary, rates };
}
