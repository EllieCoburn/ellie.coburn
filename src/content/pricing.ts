/**
 * Investment: starting rates, minimums and prepaid arrangements. SERVER-ONLY: importing
 * this file from a client component fails the build, so nothing here can reach the
 * browser except what a server component deliberately renders.
 *
 * Starting rates approved by Ellie on 2026-12-20 (they replace the 2026-12-19 rates):
 * postpartum doula care $55/hour, overnight newborn care $60/hour, childcare,
 * housekeeping, kitchen & pantry and family concierge $50/hour, home organization
 * $65/hour, parent consultation $125/session. Minimums (2026-12-19): 90 minutes by day,
 * 4 hours overnight. Prepaid arrangements: 5% off for 20 hours, 10% off for 40 hours,
 * 15% off for 65 hours.
 *
 * PUBLIC vs PRIVATE (Ellie, 2026-12-19, EDITORIAL_GUIDELINES.md §13):
 * - Public: the starting rates, their minimums, which services they apply to, the
 *   expenses note, and the fact that prepaid arrangements of 20 hours or more receive
 *   preferential pricing. Ellie, 2026-12-19: "don't set a limit"; public copy never
 *   lists fixed arrangement sizes.
 * - Private (proposals and correspondence only): discount percentages, package totals,
 *   effective hourly rates and savings. `prepaid` and `prepaidProposal()` hold them for
 *   proposals; no page or component may render them.
 * See CONTENT_GUIDE.md §7.
 */
import "server-only";
import type { ServiceSlug } from "./types";

export type BlockId = "daytime" | "overnight";

/**
 * Daytime and overnight support: the minimum booking for each and what it covers.
 * Rates are set per service in `rates` below.
 */
export interface SupportBlock {
  id: BlockId;
  name: string;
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
    minimumMinutes: 90,
    description:
      "Postpartum care, childcare, housekeeping, home organization, meal preparation, and family concierge services during the day.",
    published: true,
  },
  {
    id: "overnight",
    name: "Overnight support",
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

export type PriceUnit = "hour" | "session";

/**
 * Starting rates (approved by Ellie, 2026-12-20), one per line on the service pages
 * and one per card on /investment, in service order. `label` names the rate on its
 * service page ("Daytime Postpartum Care"); `block` gives its minimum. Services with no
 * rate here (end-of-life and bereavement support) show their own estimate paragraph.
 *
 * Overnight childcare had the overnight rate until 2026-12-20; Ellie's approved list
 * names no overnight childcare rate, so none is shown until she confirms one.
 */
export interface Rate {
  id: string;
  service: ServiceSlug;
  label: string;
  /** US dollars per unit. */
  amount: number;
  unit: PriceUnit;
  block?: BlockId;
  published: boolean;
}

export const rates: Rate[] = [
  { id: "postpartum", service: "postpartum", label: "Daytime Postpartum Care", amount: 55, unit: "hour", block: "daytime", published: true },
  { id: "overnight", service: "postpartum", label: "Overnight Newborn Care", amount: 60, unit: "hour", block: "overnight", published: true },
  { id: "childcare", service: "infancy-childhood", label: "Childcare", amount: 50, unit: "hour", block: "daytime", published: true },
  { id: "housekeeping", service: "housekeeping", label: "Housekeeping", amount: 50, unit: "hour", block: "daytime", published: true },
  { id: "organization", service: "organization", label: "Home Organization", amount: 65, unit: "hour", block: "daytime", published: true },
  { id: "kitchen-pantry", service: "kitchen-pantry", label: "Kitchen & Pantry", amount: 50, unit: "hour", block: "daytime", published: true },
  { id: "family-concierge", service: "family-concierge", label: "Family Concierge Services", amount: 50, unit: "hour", block: "daytime", published: true },
  { id: "consultation", service: "consultation", label: "Parent Consultation", amount: 125, unit: "session", published: true },
];

/** Not a service on the site (withheld, PROFESSIONAL_SCOPE_OF_PRACTICE.md). Never rendered. */
export const unpublishedOfferings = [
  { id: "photography", label: "Photography", amount: 650, unit: "session" as PriceUnit, published: false },
];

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

/** Copy for the /investment page (redesigned 2026-12-20 from Ellie's brief). */
export const investmentCopy = {
  heading: "Investment",
  intro: [
    "Some periods of family life call for occasional help, and others for steady support over several weeks or months.",
    "If you're expecting a baby, adjusting to a growing family, or finding your household hard to keep up with, I'd like to hear what life looks like for you right now and where my support would be most useful.",
  ],
  introNote: "All services begin with a complimentary conversation.",
  cardsHeading: "Services and Starting Rates",
  startingAt: "Starting at",
  cardLinkLabel: "Explore Service",
  note: {
    heading: "Every Family Is Different",
    paragraphs: [
      "Some families reach out for a single afternoon of help getting their home back in order. Others invite me into their homes several nights a week for the first few months of their baby's life. Many find themselves somewhere in between.",
      "I'm happy to put together an arrangement that suits your family, your priorities, and your budget. Prepaid arrangements of 20 hours or more receive preferential pricing.",
      "You'll always have a clear understanding of what to expect financially before we begin working together.",
    ],
  },
  faqHeading: "Questions",
  closing: {
    heading: "What Would Make Life Easier Right Now?",
    text: "You don't need to know exactly what you're looking for before reaching out. We can work that out together.",
    ctaLabel: "Contact Ellie",
  },
};

// ---------------------------------------------------------------------------
// Investment cards (/investment): one per rate above, in the same order. End-of-life
// and bereavement support is not a card: it has its own band, without a figure.

export interface InvestmentCard {
  /** The rate the card shows (an id in `rates`), or none for a service arranged individually. */
  rate?: string;
  /** Required when there is no rate. */
  service?: ServiceSlug;
  title: string;
  description: string;
  /** Shown in place of a figure when there is no rate. */
  priceText?: string;
  /** Replaces "Explore Service" and the service page link. */
  link?: { label: string; href: string };
}

export const investmentCards: InvestmentCard[] = [
  {
    rate: "postpartum",
    title: "Postpartum Doula Care",
    description: "Thoughtful, hands-on support as you recover, get to know your baby, and settle into life together at home.",
  },
  {
    rate: "overnight",
    title: "Overnight Newborn Care",
    description: "Experienced, consistent care for your baby through the night, so you can rest.",
  },
  {
    rate: "childcare",
    title: "Infancy & Childhood",
    description: "Attentive care for infants and children, occasional or recurring, built around your family's routines.",
  },
  {
    rate: "housekeeping",
    title: "Housekeeping",
    description: "The everyday work of running a home, from laundry and linens to the tasks that keep getting pushed to tomorrow.",
  },
  {
    rate: "organization",
    title: "Home Organization",
    description: "From an overflowing playroom to a nursery waiting to be put together, I'll create spaces that make everyday life easier.",
  },
  {
    rate: "kitchen-pantry",
    title: "Kitchen & Pantry",
    description: "Meal planning, grocery shopping, and meals prepared in your own kitchen for the days ahead.",
  },
  {
    rate: "family-concierge",
    title: "Family Concierge",
    description: "Errands, appointment coordination, and the administration that keeps a busy household on schedule.",
  },
  {
    rate: "consultation",
    title: "Parent Consultation",
    description: "Dedicated time to talk through the questions, challenges, and transitions that come with raising children.",
  },
  {
    // No figure: arranged individually (Ellie, 2026-12-20: "integrate the bereavement
    // section into the cards section").
    service: "end-of-life-bereavement",
    title: "End-of-Life & Bereavement Support",
    description: "Practical, nonmedical help and a familiar presence for households caring for someone at the end of life, and in the period after a loss.",
    priceText: "Arranged individually",
    link: { label: "Inquire About Support", href: "/inquire?service=end-of-life-bereavement" },
  },
];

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
  return supportBlocks.filter((b) => b.published);
}

/** Published rates for published services. */
export function publishedRates() {
  return rates.filter((r) => r.published && r.amount > 0);
}

export function hasPublishedRates() {
  return publishedRates().length > 0;
}

export interface PublicRate {
  id: string;
  service: ServiceSlug;
  /** The rate's label on its service page. */
  name: string;
  /** "Starting at $55 per hour" */
  rate: string;
  /** "$55" and "hour", for display where the unit is set separately. */
  amount: string;
  unit: PriceUnit;
  /** "90-minute minimum", or null for per-session rates. */
  minimum: string | null;
}

function toPublic(r: Rate): PublicRate {
  const block = r.block ? publishedBlocks().find((b) => b.id === r.block) : undefined;
  return {
    id: r.id,
    service: r.service,
    name: r.label,
    rate: `Starting at ${usd(r.amount)} per ${r.unit}`,
    amount: usd(r.amount),
    unit: r.unit,
    minimum: block ? formatMinimum(block.minimumMinutes) : null,
  };
}

/** The published rates that apply to one service, under that service's labels. */
export function ratesForService(service: ServiceSlug): PublicRate[] {
  return publishedRates()
    .filter((r) => r.service === service)
    .map(toPublic);
}

export interface PublicCard {
  id: string;
  service: ServiceSlug;
  title: string;
  description: string;
  /** A starting rate, or null with `priceText` in its place. */
  price: { amount: string; unit: PriceUnit } | null;
  priceText: string | null;
  link: { label: string; href: string } | null;
}

/**
 * The /investment cards, in order: those with a published rate, and those arranged
 * individually. A card whose rate isn't published is left out.
 */
export function publicInvestmentCards(): PublicCard[] {
  return investmentCards.flatMap((c): PublicCard[] => {
    const base = { title: c.title, description: c.description, link: c.link ?? null };
    if (c.rate) {
      const r = publishedRates().find((x) => x.id === c.rate);
      return r ? [{ ...base, id: r.id, service: r.service, price: { amount: usd(r.amount), unit: r.unit }, priceText: null }] : [];
    }
    return c.service && c.priceText ? [{ ...base, id: c.service, service: c.service, price: null, priceText: c.priceText }] : [];
  });
}

// ---------------------------------------------------------------------------
// PRIVATE: proposal figures. For Ellie's proposals and correspondence only. Never
// import these into a page, component, route, metadata or structured data.

export interface PrepaidRow {
  hours: number;
  discount: string;
  cells: { block: string; total: string; hourly: string; saving: string }[];
}

/** Prepaid figures for a proposal: one row per tier, one cell per published hourly rate. */
export function prepaidProposal(): PrepaidRow[] {
  if (!prepaid.published) return [];
  const hourly = publishedRates().filter((r) => r.unit === "hour");
  if (hourly.length === 0) return [];
  return prepaid.tiers.map((t) => ({
    hours: t.hours,
    discount: `${t.discountPercent}% off`,
    cells: hourly.map((r) => {
      const full = r.amount * t.hours;
      const rate = cents(r.amount * (1 - t.discountPercent / 100));
      const total = cents(rate * t.hours);
      return {
        block: r.label,
        total: usd(total),
        hourly: `${usd(rate)} per hour`,
        saving: usd(cents(full - total)),
      };
    }),
  }));
}
