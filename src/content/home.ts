/**
 * Homepage copy that isn't owned by another content file. See CONTENT_GUIDE.md §1.
 * Keep it short: each section has one job, and service detail lives on service pages.
 */
export const hero = {
  /** The principal editorial statement. Plain: no italic word. */
  statement: "In Service of Family Life",
  supporting: "Private caregiving, educational consultation, and household services for individuals and families throughout San Diego.",
  /** Shown under the hero photograph of Ellie (never on top of it). */
  caption: "Ellie Coburn, M.Ed., PCD(DONA). Postpartum doula, early childhood educator, and family care professional.",
  /** Beside the statement when there is no hero photograph: who Ellie is, in brief. */
  introduction: {
    name: "Ellie Coburn, M.Ed., PCD(DONA)",
    text: "Postpartum doula and early childhood educator with nearly a decade of experience caring for children and supporting families.",
    linkLabel: "View Experience & Qualifications",
    href: "#about",
  },
  primaryCta: { label: "Explore Services", href: "#services" },
  secondaryCta: { label: "Contact Ellie", href: "/inquire" },
};

export const servicesIntro = {
  heading: "Services",
  intro: "Each service can be booked on its own or combined with others in a single arrangement.",
  linkLabel: "View Details",
};

export const arrangementsIntro = {
  heading: "Ways to Work Together",
  intro: "Frequently requested combinations of services. Each is adapted to the size of your home, your schedule, and your priorities.",
  moreLabel: "More arrangements",
  ctaLabel: "Inquire",
};

/** "How it works": the three steps after an inquiry (consistent with the FAQ answer). */
export const howItWorks = {
  heading: "How It Works",
  steps: [
    { title: "Send an Inquiry", text: "Share a few details about your household and the services you're considering." },
    { title: "Initial Conversation", text: "I'll contact you to discuss your family, your schedule, and your priorities." },
    { title: "Estimate", text: "You'll receive an estimate before anything is booked." },
  ],
};

export const inquiryCopy = {
  heading: "Service Inquiries",
  supporting:
    "To inquire about availability, investment, or a particular service, please share a few details about what you're looking for. I'll follow up with you directly to discuss your needs.",
  homeCta: "Inquire About Services",
  submit: "Send Inquiry",
  reservationNote: "Sending an inquiry doesn't reserve a date or create any obligation.",
  urgentNote: "This form isn't monitored for urgent needs.",
  privacyNote: "Please avoid including detailed medical, financial, or other sensitive information in this initial inquiry.",
  success: {
    heading: "Thank you for your inquiry.",
    body: "I've received your information and will be in touch to discuss availability and the details of your request.",
    note: "Your inquiry doesn't confirm a reservation.",
  },
};
