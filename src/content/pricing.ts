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
  priceOnRequest: "Priced individually",
  cardLinkLabel: "Explore Service",
  provisionalNote: "Preview only: provisional rates awaiting Ellie's approval. The live site shows confirmed rates.",
  endOfLife: {
    heading: "End-of-Life & Bereavement Support",
    text: "Practical, nonmedical help and a familiar presence for households caring for someone at the end of life, and in the period after a loss.",
    note: "Please reach out to discuss your family's circumstances.",
    linkLabel: "Inquire About Support",
  },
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
// Investment cards (/investment). One card per published service, in the service
// order, with Overnight Newborn Care beside Postpartum. End-of-life and bereavement
// support is not a card: it has its own band, without a figure.
//
// PROVISIONAL RATES (Ellie's brief, 2026-12-20, "preliminary pricing ... pending my
// approval"). `provisional` holds her proposed starting rate. It renders only on
// Vercel preview deployments or with PROVISIONAL_PRICING=1, marked as provisional.
// Production shows the confirmed rate from `supportBlocks` (`confirmed`), or "Priced
// individually" where none exists. When Ellie approves: move the figure into
// supportBlocks (or a confirmed field) and delete `provisional`.
//
// Discrepancies with the confirmed rates, for Ellie's review (WEBSITE_COPY_AUDIT.md):
// overnight $60 vs confirmed $62; childcare, housekeeping, kitchen & pantry and family
// concierge $50 vs confirmed $55; organization $65 vs confirmed $55; consultation
// $125 per session (no confirmed rate). Photography ($650 per session) is not a
// service on the site and is withheld (PROFESSIONAL_SCOPE_OF_PRACTICE.md); it is kept
// below, unpublished.

export type PriceUnit = "hour" | "session";

export interface InvestmentCard {
  id: string;
  /** The service page the card links to. */
  service: ServiceSlug;
  title: string;
  description: string;
  /** The confirmed rate this card shows on production. */
  confirmed?: BlockId;
  /** Ellie's proposed starting rate, awaiting approval. Preview only. */
  provisional?: { amount: number; unit: PriceUnit };
  published: boolean;
}

export const investmentCards: InvestmentCard[] = [
  {
    id: "postpartum",
    service: "postpartum",
    title: "Postpartum Doula Care",
    description: "Thoughtful, hands-on support as you recover, get to know your baby, and settle into life together at home.",
    confirmed: "daytime",
    provisional: { amount: 55, unit: "hour" },
    published: true,
  },
  {
    id: "overnight",
    service: "postpartum",
    title: "Overnight Newborn Care",
    description: "Experienced, consistent care for your baby through the night, so you can rest.",
    confirmed: "overnight",
    provisional: { amount: 60, unit: "hour" },
    published: true,
  },
  {
    id: "childcare",
    service: "infancy-childhood",
    title: "Infancy & Childhood",
    description: "Attentive care for infants and children, occasional or recurring, built around your family's routines.",
    confirmed: "daytime",
    provisional: { amount: 50, unit: "hour" },
    published: true,
  },
  {
    id: "housekeeping",
    service: "housekeeping",
    title: "Housekeeping",
    description: "The everyday work of running a home, from laundry and linens to the tasks that keep getting pushed to tomorrow.",
    confirmed: "daytime",
    provisional: { amount: 50, unit: "hour" },
    published: true,
  },
  {
    id: "organization",
    service: "organization",
    title: "Home Organization",
    description: "From an overflowing playroom to a nursery waiting to be put together, I'll create spaces that make everyday life easier.",
    confirmed: "daytime",
    provisional: { amount: 65, unit: "hour" },
    published: true,
  },
  {
    id: "kitchen-pantry",
    service: "kitchen-pantry",
    title: "Kitchen & Pantry",
    description: "Meal planning, grocery shopping, and meals prepared in your own kitchen for the days ahead.",
    confirmed: "daytime",
    provisional: { amount: 50, unit: "hour" },
    published: true,
  },
  {
    id: "family-concierge",
    service: "family-concierge",
    title: "Family Concierge",
    description: "Errands, appointment coordination, and the administration that keeps a busy household on schedule.",
    confirmed: "daytime",
    provisional: { amount: 50, unit: "hour" },
    published: true,
  },
  {
    id: "consultation",
    service: "consultation",
    title: "Parent Consultation",
    description: "Dedicated time to talk through the questions, challenges, and transitions that come with raising children.",
    provisional: { amount: 125, unit: "session" },
    published: true,
  },
];

/** Not a service on the site (withheld). Never rendered while unpublished. */
export const unpublishedOfferings = [{ id: "photography", title: "Photography", provisional: { amount: 650, unit: "session" as PriceUnit }, published: false }];

/** Provisional rates render only on preview deployments, or locally with PROVISIONAL_PRICING=1. */
export const PROVISIONAL_PRICING_ENABLED =
  process.env.VERCEL_ENV === "preview" || process.env.PROVISIONAL_PRICING === "1";

export interface PublicCard {
  id: string;
  service: ServiceSlug;
  title: string;
  description: string;
  /** "$55" and "hour", or null when the service is priced individually. */
  price: { amount: string; unit: PriceUnit } | null;
  provisional: boolean;
}

/** The cards as displayed. Production (provisional = false) shows only confirmed rates. */
export function publicInvestmentCards(provisional = PROVISIONAL_PRICING_ENABLED): PublicCard[] {
  const blocks = publishedBlocks();
  return investmentCards
    .filter((c) => c.published)
    .map((c) => {
      const confirmed = blocks.find((b) => b.id === c.confirmed);
      const price =
        provisional && c.provisional
          ? { amount: usd(c.provisional.amount), unit: c.provisional.unit }
          : confirmed
            ? { amount: usd(confirmed.rate), unit: "hour" as PriceUnit }
            : null;
      return {
        id: c.id,
        service: c.service,
        title: c.title,
        description: c.description,
        price,
        provisional: provisional && !!c.provisional,
      };
    });
}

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
