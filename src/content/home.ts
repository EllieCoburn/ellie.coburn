/**
 * Homepage copy that isn't owned by another content file. See CONTENT_GUIDE.md §1.
 * Keep it short: each section has one job, and service detail lives on service pages.
 */
export const hero = {
  /** The principal editorial statement and the page's h1. */
  statement: "In Service of Family Life",
  supporting: "Private caregiving, consultation, and household support throughout San Diego.",
  primaryCta: { label: "Explore Services", href: "#services" },
};

/** Homepage About introduction: the first sentence of Ellie's biography and a link to /about. */
export const aboutIntro = {
  linkLabel: "Read Full Biography",
  href: "/about",
};

export const servicesIntro = {
  heading: "Services",
  /** Shown on /services only; the homepage gallery carries the heading alone. */
  intro: "Each service can be booked on its own or combined with others in a single arrangement.",
};

/** The homepage's closing section: current availability and the inquiry action. */
export const homeInquiry = {
  heading: "Inquiries & Availability",
  text: "Share a few details about your household and the support you're considering, and I'll be in touch.",
  ctaLabel: "Inquire About Services",
  investmentLabel: "View Investment Details",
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
