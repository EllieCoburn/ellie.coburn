/**
 * Search and sharing metadata for pages that aren't services. Service page metadata
 * lives with each service in services.ts. See CONTENT_GUIDE.md §10.
 */
export const seo = {
  home: {
    title: "Ellie Coburn, M.Ed. | Postpartum Care, Childcare & Household Services in San Diego",
    description:
      "Postpartum care, private childcare, housekeeping, home organization, meal preparation, and family concierge services in San Diego from Ellie Coburn, M.Ed.",
  },
  investment: {
    title: "Service Rates for Family Care in San Diego | Ellie Coburn",
    description:
      "Hourly rates for daytime and overnight support blocks, minimum booking times, and discounts for prepaying 20, 40 or 65 hours of family care in San Diego.",
  },
  inquire: {
    title: "Service Inquiries | Ellie Coburn, San Diego Family Care",
    description:
      "Inquire about availability and rates for postpartum care, childcare, housekeeping, home organization, meal preparation, or concierge services in San Diego.",
  },
  privacy: { title: "Privacy | Ellie Coburn", description: "How information shared through the inquiry form is collected, used, and kept." },
  terms: {
    title: "Terms & Professional Scope | Ellie Coburn",
    description: "How inquiries, arrangements, pricing, and the scope of services work.",
  },
  thankYou: { title: "Thank You | Ellie Coburn", description: "Your inquiry has been received." },
  /** Static social preview image in /public. */
  ogImage: { url: "/og.png", width: 1200, height: 630, alt: "Ellie Coburn, In Service of Family Life" },
};
