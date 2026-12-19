/**
 * Search and sharing metadata for pages that aren't services. Service page metadata
 * lives with each service in services.ts. See CONTENT_GUIDE.md §10.
 */
export const seo = {
  home: {
    title: "Ellie Coburn, M.Ed., PCD(DONA) | Postpartum Care, Childcare & Household Services in San Diego",
    description:
      "Postpartum care, childcare, household services, family consultation, and end-of-life and bereavement support in San Diego from Ellie Coburn, M.Ed., PCD(DONA).",
  },
  about: {
    title: "About Ellie Coburn, M.Ed., PCD(DONA) | Family Care in San Diego",
    description:
      "Biography and qualifications of Ellie Coburn, M.Ed., PCD(DONA), a San Diego postpartum doula, early childhood educator, and family care professional.",
  },
  services: {
    title: "Family Care and Household Services in San Diego | Ellie Coburn",
    description:
      "Postpartum care, childcare, housekeeping, organization, meal preparation, family concierge, consultation, and bereavement support in San Diego.",
  },
  questions: {
    title: "Questions About Family Care Services in San Diego | Ellie Coburn",
    description:
      "Answers to common questions about booking, scheduling, service areas, pricing, and working with Ellie Coburn, a family care professional in San Diego.",
  },
  investment: {
    title: "Investment for Family Care Services in San Diego | Ellie Coburn",
    description:
      "Hourly rates and minimums for daytime and overnight family care in San Diego, with prepaid arrangements for ongoing support and personalized proposals.",
  },
  inquire: {
    title: "Service Inquiries | Ellie Coburn, San Diego Family Care",
    description:
      "Inquire about availability and investment for family care, household services, consultation, or end-of-life and bereavement support in San Diego.",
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
