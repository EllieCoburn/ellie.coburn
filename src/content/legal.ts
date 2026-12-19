/**
 * Privacy and Terms copy. Written to match the site as built: an inquiry form that
 * emails Ellie through Resend, no accounts, no payments, no analytics, no cookies.
 *
 * PROFESSIONAL REVIEW REQUIRED before launch (LAUNCH_CHECKLIST.md §4): have both pages
 * reviewed by a qualified professional, and update them if the hosting provider,
 * email provider, analytics or retention practice changes. Don't add contractual
 * terms, insurance statements or compliance claims that haven't been confirmed.
 */
export interface LegalSection {
  heading: string;
  paragraphs: string[];
  items?: string[];
}

export const privacy = {
  heading: "Privacy",
  updated: "December 2026",
  intro:
    "This website exists so families can tell me a little about themselves and the support they have in mind. Here is what happens to what you share.",
  sections: [
    {
      heading: "What I collect",
      paragraphs: [
        "Only what you choose to write in the inquiry form: your name, email address, and optionally your phone number, preferred contact method, neighborhood or ZIP code, the services you're interested in, scheduling preferences, a few service-specific details, and anything you add in your own words.",
        "The form doesn't ask for your home address, medical history, or financial information, and I'd ask you not to include them.",
      ],
    },
    {
      heading: "Why",
      paragraphs: [
        "To reply to your inquiry and talk with you about whether and how I can help. I don't sell or share your information for marketing, and I don't add you to a mailing list.",
      ],
    },
    {
      heading: "How your inquiry reaches me",
      paragraphs: [
        "When you send the form, the website passes your answers to Resend, an email delivery service, which delivers them to my inbox as an email. If automatic confirmations are switched on, Resend also sends you a short acknowledgment that doesn't repeat what you wrote.",
        "The website itself doesn't keep a copy of your inquiry. It briefly remembers a short, non-identifying fingerprint of each submission so that the same inquiry isn't sent twice, and the network address it came from so the form can't be flooded; both are forgotten within minutes.",
      ],
    },
    {
      heading: "Service providers",
      paragraphs: [
        "Resend (email delivery) and the company that hosts this website process information on my behalf only to deliver the site and your inquiry.",
      ],
    },
    {
      heading: "How long I keep it",
      paragraphs: [
        "Inquiry emails stay in my inbox for as long as they're useful for our conversation and any care we arrange. You can ask me to delete yours at any time.",
      ],
    },
    {
      heading: "Cookies and analytics",
      paragraphs: [
        "This website doesn't use analytics, advertising trackers or cookies.",
      ],
    },
    {
      heading: "Correction or deletion",
      paragraphs: [
        "If you'd like to see, correct or delete what you sent me, reply to any email from me or send a new note through the inquiry form, and I'll take care of it.",
      ],
    },
  ] as LegalSection[],
};

export const terms = {
  heading: "Terms & professional scope",
  updated: "December 2026",
  intro: "A few plain statements about how inquiries and care arrangements work.",
  sections: [
    {
      heading: "Inquiries",
      paragraphs: [
        "Sending an inquiry doesn't reserve a date or confirm care. It begins a conversation. Any arrangement is subject to mutual agreement.",
      ],
    },
    {
      heading: "Pricing",
      paragraphs: [
        "Final pricing is agreed with you before any care begins. Groceries, household supplies, organizing products and any other purchases are separate, and are made only with your agreement.",
      ],
    },
    {
      heading: "Doula support is nonclinical",
      paragraphs: [
        "My postpartum support is practical and emotional, not medical. I don't diagnose, treat or give medical advice, and I'm not a lactation consultant, dietitian, sleep consultant or therapist. Questions about your health, your recovery or your baby's health belong with an appropriate healthcare professional.",
      ],
    },
    {
      heading: "Scope of each arrangement",
      paragraphs: [
        "The services described on this website are things I can help with, not guaranteed inclusions. Scope, priorities and time are agreed in advance for each family.",
        "When childcare is combined with other work, we plan the order of things so that caring for children always has my full attention.",
      ],
    },
    {
      heading: "Travel and transportation",
      paragraphs: [
        "Travel beyond the agreed service area, transporting children, and any errands that involve driving are arranged and confirmed separately before they happen.",
      ],
    },
    {
      heading: "Deep cleaning",
      paragraphs: [
        "Deep cleaning is done by the cleaning partners I work with, not by me. I'm in your home with them while they work, and the scope and arrangement for a deep clean are agreed with you in advance.",
      ],
    },
    {
      heading: "Independent practice",
      paragraphs: [
        "This is my own independent practice. It isn't provided, managed or insured through any other organization I'm involved with.",
      ],
    },
  ] as LegalSection[],
};
