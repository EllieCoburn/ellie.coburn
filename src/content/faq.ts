/**
 * Frequently asked questions. An item appears only when `published: true` AND it has
 * an answer. Questions about policies Ellie hasn't confirmed (payment, minimums,
 * advance notice, meeting beforehand, cleaning products) are kept unpublished with
 * `answer: null`. Never invent a policy. See CONTENT_GUIDE.md §9.
 */
import type { FaqGroup } from "./types";

export const faqIntro = {
  heading: "Questions",
};

export const faqGroups: FaqGroup[] = [
  {
    id: "general",
    title: "General",
    items: [
      {
        id: "need-baby",
        question: "Do I need to have a baby to work with you?",
        answer:
          "No. Housekeeping, organization, meal preparation, family concierge services and childcare are for households at every stage, whether or not there's a baby on the way.",
        published: true,
      },
      {
        id: "more-than-one",
        question: "Can I request more than one service?",
        answer:
          "Yes. You can engage me for one kind of support or combine several into an arrangement that suits your household. When services are combined, we'll plan the order of things so that caring for children always has my full attention.",
        published: true,
      },
      {
        id: "recurring",
        question: "Do you offer recurring arrangements?",
        answer:
          "Yes. Support can be weekly or several visits a week, and a recurring arrangement can change as your household does.",
        published: true,
      },
      {
        id: "occasional",
        question: "Can I book occasional support?",
        answer:
          "Yes. One-time and occasional support are both welcome, from a single household reset to one night of newborn care.",
        published: true,
      },
      {
        id: "areas",
        question: "What areas of San Diego do you serve?",
        answer:
          "I provide in-home support to families throughout San Diego. If you're unsure whether I travel to your neighborhood, please ask.",
        published: true,
      },
      {
        id: "advance",
        question: "How far in advance should I reach out?",
        answer: null,
        published: false,
      },
      {
        id: "meet-first",
        question: "Can we meet before committing to care?",
        answer: null,
        published: false,
      },
      {
        id: "minimum",
        question: "Is there a minimum booking duration?",
        // Confirmed by Ellie on 2026-12-19. Keep in step with pricing.ts.
        answer:
          "Yes. Daytime support is booked in blocks of at least 90 minutes, and overnight support in blocks of at least 4 hours.",
        published: true,
      },
      {
        id: "payment",
        question: "How does payment work?",
        answer: null,
        published: false,
      },
      {
        id: "after-inquiry",
        question: "What happens after I inquire?",
        answer:
          "I'll read what you've shared and reply personally to talk about your household and the help you have in mind. You'll know the expected cost before you commit to anything. Sending an inquiry doesn't reserve a date or commit you to anything.",
        published: true,
      },
    ],
  },
  {
    id: "postpartum-childcare",
    title: "Postpartum & childcare",
    items: [
      {
        id: "doula",
        question: "What does a postpartum doula do?",
        answer:
          "A postpartum doula offers practical, emotional and educational support after a baby arrives: caring for the baby so you can rest, helping with feeding within an agreed scope, sharing practical newborn care, and keeping the household running. It's nonclinical support; medical questions belong with your healthcare providers.",
        published: true,
      },
      {
        id: "overnight-shift",
        question: "What does an overnight shift look like?",
        answer:
          "We agree on the rhythm beforehand. Through the night I care for your baby according to your feeding plan, either bringing them to you to nurse or managing agreed-upon bottle feeds, then settle them back in an appropriate sleep space. I wash and prepare feeding equipment, keep notes on the night, and hand over in the morning.",
        published: true,
      },
      {
        id: "feeding",
        question: "Can you support different feeding preferences?",
        answer:
          "Yes. Whether you nurse, pump, use formula or combine them, I follow the plan you've chosen and take care of the bottles and pump parts. For feeding difficulties, a lactation consultant or your pediatrician is the right person to ask.",
        published: true,
      },
      {
        id: "siblings",
        question: "Can you help with older siblings?",
        answer:
          "Yes. Helping older siblings adjust is part of postpartum care, and I also offer care for older children on its own.",
        published: true,
      },
      {
        id: "home-during-care",
        question: "Can I be home while you care for my baby?",
        answer:
          "Of course. You might be resting down the hall, working in the next room, or spending time with an older child.",
        published: true,
      },
    ],
  },
  {
    id: "housekeeping",
    title: "Housekeeping",
    items: [
      {
        id: "deep-clean",
        question: "What is included in a deep clean?",
        answer:
          "For deep cleaning, I work alongside a trusted team of professional cleaners and remain onsite throughout to oversee the details, while I help with organization, laundry, meals or other priorities. A deep clean usually covers kitchen and bathroom cleaning, showers and bathtubs, dusting, vacuuming and mopping, baseboards and doorframes, cabinet and appliance exteriors, mirrors, windowsills and high-touch surfaces. Oven, refrigerator and cabinet interiors can be added. We agree on the scope and the arrangement before the day.",
        published: true,
      },
      {
        id: "laundry-only",
        question: "Can I request help with laundry only?",
        answer: "Yes. Garment and linen care can be the focus of a visit.",
        published: true,
      },
      {
        id: "products",
        question: "Do I need to supply cleaning products?",
        answer: null,
        published: false,
      },
      {
        id: "prioritize",
        question: "Can we prioritize particular rooms?",
        answer: "Yes. We'll decide together which spaces matter most, and I'll start there.",
        published: true,
      },
      {
        id: "recurring-housekeeping",
        question: "Do you offer recurring housekeeping?",
        answer: "Yes, weekly or on another rhythm that suits your home.",
        published: true,
      },
    ],
  },
  {
    id: "organization",
    title: "Organization",
    items: [
      {
        id: "before-arrive",
        question: "Do I need to organize anything before you arrive?",
        answer:
          "No. It helps to know what bothers you most about a space, but there's no need to tidy first.",
        published: true,
      },
      {
        id: "decide-keep",
        question: "Can you help me decide what to keep?",
        answer:
          "Yes, I'm glad to help you think it through, but every decision is yours. Nothing is discarded, donated or removed without your say-so.",
        published: true,
      },
      {
        id: "supplies",
        question: "Are organizing supplies included?",
        answer:
          "No. Products and containers are separate from my rate. If something would genuinely help, we'll agree on it and a budget before anything is bought.",
        published: true,
      },
      {
        id: "children-spaces",
        question: "Can you organize children's spaces?",
        answer:
          "Yes: playrooms, closets, books, art supplies and school things, arranged so children can reach and put away what they use.",
        published: true,
      },
    ],
  },
  {
    id: "nourishment",
    title: "Nourishment",
    items: [
      {
        id: "personalized",
        question: "Can meals be personalized to our preferences?",
        answer:
          "Yes. Meals are planned around your household's preferences and instructions. I don't provide medical or therapeutic diets, and I can't guarantee allergen-free preparation.",
        published: true,
      },
      {
        id: "groceries",
        question: "Are groceries included?",
        answer:
          "No. Groceries are a separate expense from my service fee, and we'll agree on how they're purchased.",
        published: true,
      },
      {
        id: "where",
        question: "Where are meals prepared?",
        answer: "In your home kitchen.",
        published: true,
      },
      {
        id: "freezer",
        question: "Can you prepare meals for the freezer?",
        answer: "Yes, labeled and stored the way you like.",
        published: true,
      },
    ],
  },
  {
    id: "concierge",
    title: "Family concierge",
    items: [
      {
        id: "errands",
        question: "Can you assist with errands?",
        answer:
          "Yes: shopping, returns, replenishing supplies, and sourcing and wrapping gifts. How purchases are made is agreed individually.",
        published: true,
      },
      {
        id: "travel",
        question: "Can you help us prepare for travel?",
        answer:
          "Yes, before you leave and after you return: packing lists, children's and infant packing, preparing the house, and unpacking and laundry afterward. Care during family travel can be arranged separately.",
        published: true,
      },
      {
        id: "weekly",
        question: "Can I establish a recurring weekly arrangement?",
        answer: "Yes. Many kinds of support work well as a familiar part of the week.",
        published: true,
      },
      {
        id: "project",
        question: "Can you assist with a specific household project?",
        answer: "Yes. Tell me about it in your inquiry and we'll talk through what it involves.",
        published: true,
      },
    ],
  },
];

/** Published questions only. Groups with no published questions are dropped. */
export const publishedFaqGroups = faqGroups
  .map((g) => ({ ...g, items: g.items.filter((i) => i.published && i.answer) }))
  .filter((g) => g.items.length > 0);

export function faqGroup(id: string) {
  return publishedFaqGroups.find((g) => g.id === id);
}
