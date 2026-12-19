/**
 * Signature Offerings: named ways of combining support. Inquiry-based: no fixed
 * inclusions, times or prices until configured. See CONTENT_GUIDE.md §6.
 *
 * `featured: true` shows the offering in the homepage spread (keep it to 3–4);
 * the rest appear in the expandable index below it.
 */
import type { SignatureOffering } from "./types";

export const signatureIntro = {
  heading: "Signature offerings",
  copy: "A few of my favorite ways to bring different kinds of support together.",
  note:
    "Each offering is a starting point. We'll shape it around your priorities, and plan the order of things so that caring for children always has my full attention.",
};

export const signatureOfferings: SignatureOffering[] = [
  {
    id: "sunday-reset",
    number: "01",
    name: "The Sunday Reset",
    summary: "A little preparation for the week ahead.",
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
    summary: "Preparing your home for the arrival of your newest family member.",
    inclusions: [
      "A deep clean with my cleaning partners",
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
    summary: "Personalized support during the earliest weeks and months of parenthood.",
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
    summary:
      "Overnight newborn care arranged around the needs and feeding preferences of your family.",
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
    summary: "A deep clean with my cleaning partners while I organize and set up practical household systems.",
    inclusions: [],
    services: ["housekeeping", "organization"],
    featured: false,
    published: true,
  },
  {
    id: "well-stocked-home",
    number: "06",
    name: "The Well-Stocked Home",
    summary:
      "Grocery shopping, pantry organization, household replenishment and personalized meal preparation.",
    inclusions: [],
    services: ["nourishment", "organization", "family-concierge"],
    featured: false,
    published: true,
  },
  {
    id: "nursery-edit",
    number: "07",
    name: "The Nursery Edit",
    summary: "Preparing a functional, lovely space for a new baby.",
    inclusions: [],
    services: ["organization", "postpartum"],
    featured: false,
    published: true,
  },
  {
    id: "return-home",
    number: "08",
    name: "The Return Home",
    summary:
      "After a trip: unpacking, laundry, groceries, a prepared meal and a house put back together.",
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
    summary:
      "Recurring help with laundry, organization, housekeeping and the everyday management of family life.",
    inclusions: [],
    services: ["housekeeping", "organization", "family-concierge"],
    featured: false,
    published: true,
  },
  {
    id: "family-assistant",
    number: "10",
    name: "The Family Assistant",
    summary: "A personal, recurring arrangement spanning several areas of household and family support.",
    inclusions: [],
    services: ["family-concierge", "infancy-childhood", "housekeeping", "nourishment"],
    featured: false,
    published: true,
  },
];

export const publishedOfferings = signatureOfferings.filter((o) => o.published);
