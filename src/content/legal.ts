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
    "The inquiry form is the only place this website collects personal information. This page explains what happens to the information you share.",
  sections: [
    {
      heading: "What I Collect",
      paragraphs: [
        "Only what you choose to write in the inquiry form: your name, email address, and optionally your phone number, preferred contact method, neighborhood or ZIP code, the services you're interested in, scheduling preferences, a few service-specific details, and anything you add in your own words.",
        "The form doesn't ask for your home address, medical history, or financial information, and I'd ask you not to include them. Inquiries about end-of-life and bereavement support never ask for a diagnosis, dates, the names of the people involved, or estate details.",
        "The form isn't monitored for urgent needs, and it doesn't accept file uploads.",
      ],
    },
    {
      heading: "Why I Collect It",
      paragraphs: [
        "To respond to your inquiry and discuss the services you're considering. I don't sell or share your information for marketing, and I don't add you to a mailing list.",
      ],
    },
    {
      heading: "How Your Inquiry Reaches Me",
      paragraphs: [
        "When you send the form, the website passes your answers to Resend, an email delivery service, which delivers them to my inbox as an email. If automatic confirmations are switched on, Resend also sends you a short acknowledgment that doesn't repeat what you wrote.",
        "The website itself doesn't keep a copy of your inquiry. It briefly remembers a short, non-identifying fingerprint of each submission so that the same inquiry isn't sent twice, and the network address it came from so the form can't be flooded; both are forgotten within minutes.",
      ],
    },
    {
      heading: "Service Providers",
      paragraphs: [
        "Resend (email delivery) and the company that hosts this website process information on my behalf only to deliver the site and your inquiry.",
      ],
    },
    {
      heading: "How Long I Keep It",
      paragraphs: [
        "Inquiry emails stay in my inbox for as long as they're useful for our conversation and any care we arrange. You can ask me to delete yours at any time.",
      ],
    },
    {
      heading: "Cookies and Analytics",
      paragraphs: [
        "This website doesn't use analytics, advertising trackers, or cookies.",
      ],
    },
    {
      heading: "Correction or Deletion",
      paragraphs: [
        "If you'd like to see, correct, or delete what you sent me, reply to any email from me or send a new note through the inquiry form, and I'll take care of it.",
      ],
    },
  ] as LegalSection[],
};

export const terms = {
  heading: "Terms & Professional Scope",
  updated: "December 2026",
  intro: "How inquiries, arrangements, and the scope of my services work.",
  sections: [
    {
      heading: "Inquiries",
      paragraphs: [
        "Sending an inquiry doesn't reserve a date or confirm services. Any arrangement is subject to mutual agreement.",
      ],
    },
    {
      heading: "Pricing",
      paragraphs: [
        "Current hourly rates and minimum booking times are listed on the Investment page. Prepaid arrangements and their terms are set out in your written proposal. The cost of each arrangement is agreed with you before services begin. Groceries, household supplies, organizing products, and any other purchases are separate and are made only with your agreement.",
      ],
    },
    {
      heading: "Doula Support Is Nonclinical",
      paragraphs: [
        "My postpartum support is practical and emotional, not medical. I don't diagnose, treat, or give medical advice, and I'm not a lactation consultant, dietitian, or therapist. I don't provide sleep training or guarantee sleep, feeding, or recovery outcomes. Questions about your health, your recovery or your baby's health belong with an appropriate healthcare professional.",
      ],
    },
    {
      heading: "Consultations Are Educational",
      paragraphs: [
        "My consultations are educational and informational in nature. They do not include medical diagnosis, psychological assessment, psychotherapy, or clinical treatment. Program research and recommendations don't guarantee admission, availability, or any outcome, and I don't provide legal or special education advice.",
      ],
    },
    {
      heading: "End-of-Life and Bereavement Support Is Nonmedical",
      paragraphs: [
        "My services are practical, educational, and nonmedical. I do not provide hospice care, clinical treatment, grief counseling, or legal services, and I don't provide personal care to the person who is ill. Personal belongings are handled only at the direction of the person legally authorized to make those decisions, and I don't act in any estate, executor, or financial role.",
      ],
    },
    {
      heading: "Scope of Each Arrangement",
      paragraphs: [
        "The services described on this website indicate the scope of my practice; they aren't guaranteed inclusions. Scope, priorities, and time are agreed in advance with each family.",
        "When childcare is combined with other services, the children in my care always come first.",
      ],
    },
    {
      heading: "Travel and Transportation",
      paragraphs: [
        "Travel beyond the agreed service area, transporting children, and errands that involve driving are arranged and confirmed separately in advance.",
      ],
    },
    {
      heading: "Deep Cleaning",
      paragraphs: [
        "Deep cleaning is performed by a trusted team of professional cleaners whom I work alongside. I remain onsite throughout the service, and its scope is agreed with you in advance.",
      ],
    },
    {
      heading: "Independent Practice",
      paragraphs: [
        "This is my own independent practice. It isn't provided, managed, or insured through any other organization I'm involved with.",
      ],
    },
  ] as LegalSection[],
};
