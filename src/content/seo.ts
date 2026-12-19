/**
 * Search and sharing metadata for pages that aren't services. Service page metadata
 * lives with each service in services.ts. See CONTENT_GUIDE.md §10.
 */
export const seo = {
  home: {
    title: "Ellie Coburn | Family Care & Household Services in San Diego",
    description:
      "Personalized postpartum care, private childcare, housekeeping, home organization, meal preparation, and family concierge services in San Diego.",
  },
  investment: {
    title: "Rates for Family Care in San Diego | Ellie Coburn",
    description:
      "Hourly rates for daytime and overnight support blocks, minimum booking times, and discounts for prepaying 20, 40 or 65 hours of family care in San Diego.",
  },
  inquire: {
    title: "Inquire | Ellie Coburn, San Diego Family Care",
    description:
      "Tell me a little about your family and the support you have in mind: postpartum, childcare, housekeeping, organization, meals or family concierge.",
  },
  privacy: { title: "Privacy | Ellie Coburn", description: "How inquiry information is collected, used and kept." },
  terms: {
    title: "Terms & Professional Scope | Ellie Coburn",
    description: "How inquiries, arrangements, pricing and the scope of care work.",
  },
  thankYou: { title: "Thank you | Ellie Coburn", description: "Your inquiry has been received." },
  /** Static social preview image in /public. */
  ogImage: { url: "/og.png", width: 1200, height: 630, alt: "Ellie Coburn, In Service of Family Life" },
};
