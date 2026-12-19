/**
 * Signature Offerings: named ways of combining support. Inquiry-based: no fixed
 * inclusions, times or prices until configured. See CONTENT_GUIDE.md §6.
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
    summary: "Laundry, fresh linens, meal preparation, and a household reset before the week begins.",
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
    services: ["housekeeping", "nourishment", "organization"],
    featured: true,
    published: true,
    photo: "signature-sunday-reset",
  },
  {
    id: "homecoming",
    number: "02",
    name: "The Homecoming",
    summary: "Nursery preparation, deep cleaning, laundry, and meal preparation before your baby arrives.",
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
    services: ["housekeeping", "organization", "nourishment", "postpartum"],
    featured: true,
    published: true,
    photo: "signature-homecoming",
  },
  {
    id: "fourth-trimester",
    number: "03",
    name: "The Fourth Trimester",
    summary: "Daytime and overnight postpartum care, meals, laundry and sibling care through the first weeks and months.",
    inclusions: [
      "Newborn care",
      "Daytime postpartum support",
      "Overnight support",
      "Meal preparation",
      "Laundry",
      "Household help",
      "Sibling care",
    ],
    services: ["postpartum", "nourishment", "housekeeping"],
    featured: false,
    published: true,
  },
  {
    id: "night-of-rest",
    number: "04",
    name: "A Night of Rest",
    summary: "Overnight newborn care arranged around your family's feeding preferences and routine.",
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
    summary: "A deep clean by a team of professional cleaners while I organize and set up household systems.",
    inclusions: [],
    services: ["housekeeping", "organization"],
    featured: false,
    published: true,
  },
  {
    id: "well-stocked-home",
    number: "06",
    name: "The Well-Stocked Home",
    summary: "Grocery shopping, pantry organization, restocking and meal preparation.",
    inclusions: [],
    services: ["nourishment", "organization", "family-concierge"],
    featured: false,
    published: true,
  },
  {
    id: "nursery-edit",
    number: "07",
    name: "The Nursery Edit",
    summary: "Setting up the nursery: clothing sorted by size, feeding and diapering stations, supplies within reach.",
    inclusions: [],
    services: ["organization", "postpartum"],
    featured: false,
    published: true,
  },
  {
    id: "return-home",
    number: "08",
    name: "The Return Home",
    summary: "Unpacking, laundry, grocery shopping, and meal preparation following a trip.",
    inclusions: [
      "Unpacking",
      "Laundry",
      "Grocery replenishment",
      "Meal preparation",
      "Household restoration",
    ],
    services: ["family-concierge", "housekeeping", "nourishment"],
    featured: true,
    published: true,
    photo: "signature-return-home",
  },
  {
    id: "weekly-edit",
    number: "09",
    name: "The Weekly Edit",
    summary: "Recurring help with laundry, housekeeping, organization and household errands.",
    inclusions: [],
    services: ["housekeeping", "organization", "family-concierge"],
    featured: false,
    published: true,
  },
  {
    id: "family-assistant",
    number: "10",
    name: "The Family Assistant",
    summary: "A recurring arrangement across childcare, housekeeping, meals and household administration.",
    inclusions: [],
    services: ["family-concierge", "infancy-childhood", "housekeeping", "nourishment"],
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
