/**
 * Homepage copy that isn't owned by another content file. See CONTENT_GUIDE.md §1.
 * Keep it short: each section has one job, and service detail lives on service pages.
 */
export const hero = {
  /** The principal editorial statement. Plain: no italic word. */
  statement: "In Service of Family Life",
  supporting: "Postpartum care, private childcare, and personalized household support throughout San Diego.",
  /** Shown under the hero photograph of Ellie (never on top of it). */
  caption: "Ellie Coburn, M.Ed. Postpartum doula and early childhood educator.",
  primaryCta: { label: "Explore services", href: "#services" },
  secondaryCta: { label: "Get in touch", href: "/inquire" },
};

export const servicesIntro = {
  heading: "Services",
  intro: "Book one kind of help, or combine several into a single arrangement.",
  linkLabel: "View service",
};

export const arrangementsIntro = {
  heading: "Ways to work together",
  intro: "Combinations families ask for often. Each one is adjusted to your household.",
  moreLabel: "More arrangements",
  ctaLabel: "Inquire",
};

/** "How it works": the three steps after an inquiry (consistent with the FAQ answer). */
export const howItWorks = {
  heading: "How it works",
  steps: [
    { title: "Send an inquiry", text: "Tell me about your household and the kind of help you're looking for." },
    { title: "We talk it through", text: "I'll reply personally to talk about your family, your schedule and your priorities." },
    { title: "You get an estimate", text: "You'll know the expected cost before you commit to anything." },
  ],
};

export const inquiryCopy = {
  heading: "Get in touch",
  supporting:
    "Tell me a bit about your family and what you're looking for. I'll reply personally, and there's no commitment.",
  homeCta: "Start an inquiry",
  submit: "Send my inquiry",
  reservationNote: "Sending an inquiry doesn't reserve a date. I'll reply personally to talk things through.",
  success: {
    heading: "Thank you. Your inquiry has been sent.",
    body: "I'll read what you've shared and be in touch soon to talk about your family and the help you have in mind.",
    note: "Your inquiry doesn't confirm a reservation.",
  },
};
