/**
 * Signature Offerings: named combinations of services. Inquiry-based: no fixed
 * inclusions, times or prices until configured. See CONTENT_GUIDE.md §6.
 *
 * Descriptions are Ellie's approved wording (2026-12-19 copy revision). Each is
 * concrete; customization is explained once, in the section introduction (home.ts),
 * never repeated under each offering.
 *
 * `featured: true` shows the offering in the homepage "Ways to work together" row (keep
 * it to four); the rest appear under "More arrangements". The summary is the whole
 * description: say what's included, plainly. Featured order follows `featuredOrder`.
 */
import type { SignatureOffering } from "./types";


export const signatureOfferings: SignatureOffering[] = [
  {
    id: "sunday-reset",
    number: "01",
    name: "The Sunday Reset",
    summary: "A combination of housekeeping, family laundry, linen changes, and meal preparation in advance of the upcoming week.",
    inclusions: [
      "Family laundry",
      "Fresh linens",
      "Kitchen cleaning",
      "Refrigerator organization",
      "Meal preparation",
      "Children's belongings",
      "Lunch preparation",
      "Household replenishment",
      "Common area resets",
    ],
    services: ["housekeeping", "kitchen-pantry", "organization"],
    featured: true,
    published: true,
    photo: "signature-sunday-reset",
  },
  {
    id: "homecoming",
    number: "02",
    name: "The Homecoming",
    summary: "Pre-arrival household preparation for families welcoming a new baby, including nursery organization, infant laundry, fresh linens, deep cleaning, and meal preparation.",
    inclusions: [
      "Deep cleaning",
      "Nursery organization",
      "Infant laundry",
      "Fresh bedding",
      "Feeding station preparation",
      "Diapering stations",
      "Pantry preparation",
      "Freezer meals",
      "Household essentials",
    ],
    services: ["housekeeping", "organization", "kitchen-pantry", "postpartum"],
    featured: true,
    published: true,
    photo: "signature-homecoming",
  },
  {
    id: "fourth-trimester",
    number: "03",
    name: "The Fourth Trimester",
    summary: "Individualized postpartum support combining newborn care, opportunities for parental rest, meal preparation, and household assistance.",
    inclusions: [
      "Newborn care",
      "Daytime postpartum support",
      "Overnight support",
      "Meal preparation",
      "Laundry",
      "Household help",
      "Sibling care",
    ],
    services: ["postpartum", "kitchen-pantry", "housekeeping"],
    featured: false,
    published: true,
  },
  {
    id: "night-of-rest",
    number: "04",
    name: "A Night of Rest",
    summary: "Overnight newborn care coordinated around your family's established feeding preferences and overnight care arrangements.",
    inclusions: [],
    services: ["postpartum"],
    featured: true,
    published: true,
    photo: "signature-night",
  },
  {
    id: "fresh-start",
    number: "05",
    name: "The Fresh Start",
    summary: "A comprehensive household service combining deep cleaning, decluttering assistance, and practical home organization.",
    inclusions: [],
    services: ["housekeeping", "organization"],
    featured: false,
    published: true,
  },
  {
    id: "well-stocked-home",
    number: "06",
    name: "The Well-Stocked Home",
    summary: "Grocery shopping, pantry and refrigerator organization, household replenishment, and personalized meal preparation.",
    inclusions: [],
    services: ["kitchen-pantry", "organization", "family-concierge"],
    featured: false,
    published: true,
  },
  {
    id: "nursery-edit",
    number: "07",
    name: "The Nursery Edit",
    summary: "Preparation and organization of your baby's wardrobe, feeding supplies, diapering stations, and nursery.",
    inclusions: [],
    services: ["organization", "postpartum"],
    featured: false,
    published: true,
  },
  {
    id: "return-home",
    number: "08",
    name: "The Return Home",
    summary: "Post-travel household assistance, including unpacking, laundry, grocery replenishment, and meal preparation.",
    inclusions: [
      "Unpacking",
      "Laundry",
      "Grocery replenishment",
      "Meal preparation",
      "Household restoration",
    ],
    services: ["family-concierge", "housekeeping", "kitchen-pantry"],
    featured: true,
    published: true,
    photo: "signature-return-home",
  },
  {
    id: "weekly-edit",
    number: "09",
    name: "The Weekly Edit",
    summary: "Recurring housekeeping, laundry, and organization services tailored to the ongoing needs of your household.",
    inclusions: [],
    services: ["housekeeping", "organization", "family-concierge"],
    featured: false,
    published: true,
  },
  {
    id: "family-assistant",
    number: "10",
    name: "The Family Assistant",
    summary: "An ongoing arrangement combining household management, private childcare, organization, and practical family assistance.",
    inclusions: [],
    services: ["family-concierge", "infancy-childhood", "housekeeping", "kitchen-pantry"],
    featured: false,
    published: true,
  },
];

export const publishedOfferings = signatureOfferings.filter((o) => o.published);

/** Order of the featured four on the homepage. */
export const featuredOrder = ["sunday-reset", "night-of-rest", "homecoming", "return-home"];

export const featuredOfferings = featuredOrder
  .map((id) => publishedOfferings.find((o) => o.id === id && o.featured))
  .filter((o): o is SignatureOffering => Boolean(o));

export const moreOfferings = publishedOfferings.filter((o) => !featuredOfferings.includes(o));
