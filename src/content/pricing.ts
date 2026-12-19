/**
 * Rates. SERVER-ONLY: importing this file from a client component fails the build,
 * so unpublished rates can never be bundled into browser JavaScript.
 *
 * Nothing numeric is published until Ellie confirms current rates. To publish a rate:
 * fill in `amount`, set `published: true`. See CONTENT_GUIDE.md §7.
 */
import "server-only";
import type { ServiceSlug } from "./types";

/** Shown in "Rates" on the homepage and on each service page. */
export const ratesCopy = {
  heading: "Rates",
  text: "Rates vary depending on the type of support, frequency, and time required. I'm happy to provide an estimate after learning a little more about what you're looking for.",
  ctaLabel: "Request an estimate",
  expensesNote:
    "Groceries, household supplies, organizing products and travel expenses are separate from service fees and always agreed in advance.",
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
      { label: "Deep cleaning", amount: null, unit: "project", from: true, published: false },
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

/** True once at least one confirmed rate is published (shows "Rates" in the navigation). */
export function hasPublishedRates() {
  return pricing.some((p) => p.rates.some((r) => formatRate(r) !== null));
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
