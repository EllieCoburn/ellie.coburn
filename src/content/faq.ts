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
        question: "Do I need to have a newborn to request services?",
        answer:
          "No. Consultations, housekeeping, organization, meal preparation, family concierge services, and end-of-life and bereavement support are all available independently of postpartum care.",
        published: true,
      },
      {
        id: "more-than-one",
        question: "Can I combine different services?",
        answer:
          "Where appropriate, multiple services can be incorporated into an individualized arrangement. We'll establish your priorities, the anticipated time required, and the associated investment in advance.",
        published: true,
      },
      {
        id: "recurring",
        question: "Do you offer recurring arrangements?",
        answer:
          "Yes. Services can be scheduled weekly or several times a week, and a recurring arrangement can be adjusted as your household's needs change.",
        published: true,
      },
      {
        id: "occasional",
        question: "Can I book a single visit?",
        answer:
          "Yes. I accept one-time and occasional bookings, from a single household reset to one night of newborn care.",
        published: true,
      },
      {
        id: "areas",
        question: "Which areas of San Diego do you serve?",
        answer:
          "I provide in-home services to families throughout San Diego. If you're unsure whether your neighborhood is within my service area, please ask when you inquire.",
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
        id: "pricing",
        question: "How is pricing determined?",
        // Ellie's wording, 2026-12-19.
        answer:
          "Pricing depends on the services requested, the anticipated duration of each visit, and the frequency of support. I provide a clear estimate of the anticipated investment before confirming an arrangement.",
        published: true,
      },
      {
        id: "packages",
        question: "Do you offer prepaid arrangements for ongoing support?",
        // Ellie's wording, 2026-12-19. Never add discount figures here
        // (EDITORIAL_GUIDELINES.md §13).
        answer:
          "Yes. I offer prepaid arrangements of 20 hours or more at preferential pricing. I'm happy to provide a detailed overview of the available options and help you determine which arrangement best suits your household.",
        published: true,
      },
      {
        id: "minimum",
        question: "Is there a minimum booking duration?",
        // Confirmed by Ellie on 2026-12-19. Keep in step with pricing.ts.
        answer:
          "Yes. Daytime support has a minimum of 90 minutes per visit, and overnight support a minimum of 4 hours.",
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
          "I'll review your inquiry and contact you to discuss your household, the services you're considering, and your preferred schedule. You'll receive an estimate before anything is booked. Sending an inquiry doesn't reserve a date or create any obligation.",
        published: true,
      },
    ],
  },
  {
    // The /investment page's questions (Ellie's brief, 2026-12-20). Answers come only
    // from what the site already states. Gifting, insurance/HSA/FSA eligibility and
    // booking timelines need Ellie's answer and stay unpublished until she gives one.
    id: "investment",
    title: "Investment",
    items: [
      {
        id: "inv-minimum",
        question: "Is there a minimum booking?",
        // Confirmed by Ellie on 2026-12-19. Keep in step with pricing.ts.
        answer: "Yes. Daytime visits have a minimum of 90 minutes, and overnight care a minimum of 4 hours.",
        published: true,
      },
      {
        id: "inv-ongoing",
        question: "Is there preferential pricing for ongoing care?",
        answer:
          "Yes. Prepaid arrangements of 20 hours or more receive preferential pricing. I'm happy to put together a proposal once we've talked about the support your household needs.",
        published: true,
      },
      {
        id: "inv-combine",
        question: "Can I combine services in a single visit?",
        answer:
          "Yes, where it makes sense. We'll agree on your priorities and the time each part needs before the visit.",
        published: true,
      },
      {
        id: "inv-overnight-weekend",
        question: "Do you offer overnight care?",
        answer: "Overnight care is available for newborn and postpartum care, though not for household services.",
        published: true,
      },
      {
        id: "inv-gift",
        question: "Can I give your services as a gift to another family?",
        answer: null,
        published: false,
      },
      {
        id: "inv-insurance",
        question: "Are your services eligible for insurance, HSA, or FSA reimbursement?",
        answer: null,
        published: false,
      },
      {
        id: "inv-timeline",
        question: "How far in advance should I book?",
        answer: null,
        published: false,
      },
      {
        id: "inv-area",
        question: "Where do you work?",
        answer:
          "I provide in-home services throughout San Diego. Consultations can also take place virtually, including for families outside San Diego.",
        published: true,
      },
    ],
  },
  {
    id: "postpartum",
    title: "Postpartum Care",
    items: [
      {
        id: "doula",
        question: "What does a postpartum doula do?",
        answer:
          "A postpartum doula provides practical, emotional, and educational support after a baby arrives. That includes direct newborn care so parents can rest, feeding assistance within an agreed scope, newborn care education, and household assistance. Doula care is nonclinical. Questions about your recovery or your baby's health belong with your healthcare providers.",
        published: true,
      },
      {
        id: "medical-care",
        question: "Do you provide medical care?",
        // Ellie's wording (2026-12-20), with the nonclinical statement from the former Scope of Service.
        answer:
          "No. My work as a postpartum doula focuses on the practical, emotional, and educational needs of your growing family; questions about your recovery or your baby's health belong with your healthcare providers. I work alongside your existing healthcare team and am always happy to help you connect with additional professionals, including lactation consultants, pelvic floor therapists, and perinatal mental health providers, should you need them.",
        published: true,
      },
      {
        id: "overnight-shift",
        question: "What does an overnight shift involve?",
        answer:
          "We agree on feeding preferences, overnight responsibilities, and how you'd like me to communicate during the night before care begins. Overnight, I care for your baby according to that plan, either bringing your baby to you for feeds or managing agreed-upon bottle feeds, and then settle your baby in a safe sleep space. I clean and prepare feeding equipment, keep written notes, and give you a handoff in the morning.",
        published: true,
      },
      {
        id: "feeding",
        question: "Will you support my feeding choices?",
        answer:
          "Absolutely. Whether you're breastfeeding, pumping, formula feeding, combination feeding, or still figuring out what works best for your family, you can expect my full support without judgment. If challenges arise that would benefit from specialized care, I'm happy to help you find that support.",
        published: true,
      },
      {
        id: "siblings",
        question: "Do you care for older siblings?",
        answer:
          "Yes, as part of postpartum care. Sibling care and adjustment support help older children settle in while you rest or spend time with the baby. In this season I'm not offering childcare on its own, but if your family needs ongoing care for your children, I'm glad to help you find the right nanny or childcare through a consultation.",
        published: true,
      },
      {
        id: "home-during-care",
        question: "Can I be home while you care for my baby?",
        answer:
          "Yes. Many parents are resting in another room, working from home, or spending time with an older child while I'm caring for the baby.",
        published: true,
      },
    ],
  },
  {
    // Infancy & Childhood is no longer offered (Ellie, 2026-12-20); kept unpublished.
    id: "childcare",
    title: "Infancy & Childhood",
    items: [
      {
        id: "ages",
        question: "What ages do you care for?",
        answer: "I care for newborns, infants, toddlers, preschoolers, and school-aged children, including siblings together.",
        published: true,
      },
      {
        id: "childcare-schedule",
        question: "Can I book childcare occasionally or on a recurring schedule?",
        answer:
          "Both. Childcare can be occasional or recurring, and includes evenings, weekends, overnights, school breaks, and care while you attend appointments or special events.",
        published: true,
      },
      {
        id: "routines",
        question: "Will you follow our routines?",
        answer:
          "Yes. I follow your nap and bedtime routines and the foods your family has chosen, and I work closely with you to keep your children's care consistent.",
        published: true,
      },
      {
        id: "approach",
        question: "What is your approach to childcare?",
        answer:
          "My approach is developmentally responsive and informed by RIE, Reggio Emilia, and Waldorf approaches. I take time to understand each child's temperament, developmental stage, and routines, and I follow the child's lead in play.",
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
        question: "Will you be present during a deep clean?",
        answer:
          "Yes. I work alongside a trusted team of professional cleaners and remain onsite throughout the service to oversee the details. During that time I can also take on organization, laundry, meal preparation, or other household responsibilities arranged in advance. The scope of the deep clean is agreed before the appointment.",
        published: true,
      },
      {
        id: "laundry-only",
        question: "Can I book laundry and linen care on its own?",
        answer:
          "Yes. A visit can focus entirely on laundry, bedding, and linen care.",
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
        answer:
          "Yes. We'll agree on which areas matter most before the visit, and I'll start with those.",
        published: true,
      },
      {
        id: "not-cleaned",
        question: "Is there anything you don't clean?",
        answer:
          "Hazardous waste, mold remediation, pest control, and biohazard cleanup require specialist services. Otherwise, each visit covers the scope we agree in advance, within the time booked.",
        published: true,
      },
      {
        id: "recurring-housekeeping",
        question: "Do you offer recurring housekeeping?",
        answer:
          "Yes. Recurring housekeeping can be scheduled weekly or at another interval that suits your home.",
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
        question: "Do I need to prepare anything before an organization project?",
        answer:
          "No. It's helpful to know which areas are causing the most difficulty, but there's no need to tidy beforehand.",
        published: true,
      },
      {
        id: "decide-keep",
        question: "Can you help me decide what to keep?",
        answer:
          "Yes. I can help you work through those decisions, but every decision is yours. Nothing is discarded, donated, or removed without your approval.",
        published: true,
      },
      {
        id: "supplies",
        question: "Are organizing supplies included?",
        answer:
          "No. Organizing products and containers are separate from my rate. If a purchase would be useful, we'll agree on it and on a budget before anything is bought.",
        published: true,
      },
      {
        id: "children-spaces",
        question: "Do you organize children's spaces?",
        answer:
          "Yes. Playrooms, closets, books, art supplies, and school materials, arranged so children can reach and put away what they use.",
        published: true,
      },
    ],
  },
  {
    id: "kitchen-pantry",
    title: "Kitchen & Pantry",
    items: [
      {
        id: "personalized",
        question: "Can meals be tailored to our preferences?",
        answer:
          "Yes. Meals are planned around your household's preferences and instructions. I'm not a dietitian, I don't prepare medical or therapeutic diets, and I can't guarantee allergen-free preparation.",
        published: true,
      },
      {
        id: "groceries",
        question: "Are groceries included?",
        answer:
          "No. Groceries are a household expense separate from my service fee. We'll agree in advance on how they're purchased.",
        published: true,
      },
      {
        id: "where",
        question: "Where are meals prepared?",
        answer:
          "In your kitchen, using your equipment.",
        published: true,
      },
      {
        id: "pantry",
        question: "Do you organize pantries and refrigerators?",
        answer:
          "Yes. Pantry, refrigerator, and cabinet organization is part of Kitchen & Pantry, and it can be combined with grocery shopping or meal preparation in the same visit. Nothing is discarded without your approval.",
        published: true,
      },
      {
        id: "freezer",
        question: "Do you prepare freezer meals?",
        answer:
          "Yes. Freezer meals are labeled and stored according to your preferences.",
        published: true,
      },
    ],
  },
  {
    id: "concierge",
    title: "Family Concierge",
    items: [
      {
        id: "errands",
        question: "Do you run errands?",
        answer:
          "Yes. Shopping, returns and exchanges, household replenishment, and gift sourcing and wrapping. How purchases are made is agreed with each family.",
        published: true,
      },
      {
        id: "travel",
        question: "Can you help us prepare for travel?",
        answer:
          "Yes. Before you leave, I can prepare packing lists, pack for children and infants, and prepare the house. When you return, I can unpack, take care of laundry, and restock groceries.",
        published: true,
      },
      {
        id: "weekly",
        question: "Can I establish a recurring weekly arrangement?",
        answer:
          "Yes. Family concierge services work well on a consistent weekly schedule, with responsibilities agreed in advance.",
        published: true,
      },
      {
        id: "project",
        question: "Can you take on a specific household project?",
        answer:
          "Yes. Describe the project in your inquiry and we'll discuss its scope and timing.",
        published: true,
      },
      {
        id: "on-my-behalf",
        question: "Will you make purchases or contact people on my behalf?",
        answer:
          "Only when we've arranged it together. Responsibilities and purchasing are agreed with each family beforehand, and I don't access private accounts, make purchases, sign agreements, transport children, or contact anyone on your behalf unless we've agreed on it.",
        published: true,
      },
    ],
  },
  {
    id: "consultation",
    title: "Consultation",
    // Ellie's wording (2026-12-19).
    items: [
      {
        id: "consultation-types",
        question: "What types of consultations do you offer?",
        answer:
          "My consultations cover infant care, early childhood development, parent education, nanny and childcare placement, school selection, household organization, and practical preparation for family transitions.",
        published: true,
      },
      {
        id: "consultation-clinical",
        question: "Are consultations a form of therapy or medical care?",
        // Ellie's scope statement (2026-12-19). State it once, here.
        answer:
          "No. My consultations are educational and informational in nature. They do not include medical diagnosis, psychological assessment, psychotherapy, or clinical treatment. When a concern falls outside my professional scope, I encourage families to seek guidance from an appropriately qualified professional.",
        published: true,
      },
      {
        id: "consultation-only",
        question: "Can I request a consultation without booking ongoing care?",
        answer: "Yes. Consultations are available independently of my hands-on caregiving and household services.",
        published: true,
      },
      {
        id: "consultation-written",
        question: "Can you provide written recommendations?",
        answer:
          "Written recommendations, educational materials, comparison guides, and practical schedules can be arranged according to the scope of your consultation.",
        published: true,
      },
      {
        id: "consultation-assessment",
        question: "Can you assess my child for a developmental condition?",
        answer:
          "My consultations are educational. Formal developmental assessments and diagnoses should be conducted by an appropriately qualified professional.",
        published: true,
      },
      {
        id: "consultation-sleep",
        question: "Do you offer sleep consultations?",
        answer:
          "Yes, as education. I don't assess or treat sleep problems, prescribe schedules or feeding changes, or guarantee results. Safe sleep education follows the American Academy of Pediatrics' published guidance, and questions about your baby's health belong with your pediatrician.",
        published: true,
      },
      {
        // Ellie, 2026-12-20: "i wont provide childcare but i will help you find a great
        // childcare match for you".
        id: "consultation-placement",
        question: "Can you help us find a nanny?",
        answer:
          "Yes. I help families define what they need, write a clear job description, decide where to search, prepare for interviews, and plan a trial day. You make the hiring decision and remain the employer. I don't recruit or present candidates, run background checks, or guarantee a match, and I don't provide childcare myself.",
        published: true,
      },
      {
        id: "consultation-programs",
        question: "Can you help us choose a childcare program or school?",
        answer:
          "Yes. Program research draws on publicly available information and what programs share with families. It isn't an inspection, and I can't guarantee admission, availability, licensing status, or quality. I don't provide legal or special education advice.",
        published: true,
      },
      {
        // Confirmed by Ellie on 2026-12-19: both formats, and virtual consultations for
        // families outside San Diego.
        id: "consultation-format",
        question: "Are consultations held in person or virtually?",
        answer:
          "Both. Consultations can take place in your home or virtually, and we'll choose the format that suits the questions you'd like to discuss. Virtual consultations are also available to families outside San Diego.",
        published: true,
      },
    ],
  },
  {
    id: "end-of-life",
    title: "End-of-Life & Bereavement Support",
    // Ellie's wording (2026-12-19).
    items: [
      {
        // Ellie's scope statement (2026-12-19). State it once, here.
        id: "hospice",
        question: "Do you provide medical or hospice care?",
        answer:
          "No. My services are practical, educational, and nonmedical. I do not provide hospice care, clinical treatment, grief counseling, or legal services. Families should continue to direct medical and clinical concerns to their established healthcare providers.",
        published: true,
      },
      {
        id: "before-loss",
        question: "Can you provide support before a loved one passes away?",
        answer:
          "Yes. Families may arrange household assistance, legacy projects, and practical family preparation during a loved one's illness.",
        published: true,
      },
      {
        id: "children-loss",
        question: "Can you help me prepare my children for a loss?",
        answer:
          "I provide parents with developmentally informed educational resources and practical suggestions for communicating with children about illness, death, and changes within the family.",
        published: true,
      },
      {
        id: "grief-counseling",
        question: "Do you provide grief counseling?",
        answer:
          "No. My work focuses on practical family assistance and education. I can assist with identifying appropriate professional bereavement resources.",
        published: true,
      },
      {
        id: "belongings",
        question: "Can I request assistance with personal belongings?",
        answer:
          "Yes. Belongings are handled only at the direction of the person legally authorized to make those decisions, and nothing is discarded, donated, or distributed without that direction. I can assist with organizing, documenting, and preserving them. I don't appraise or sell property, or act in any estate, executor, or financial role.",
        published: true,
      },
      {
        id: "legacy",
        question: "Can you help preserve a loved one's stories?",
        answer:
          "Yes, with their consent. Interviews, recordings, and letters are undertaken only with the consent of the person whose story is being preserved. I don't prepare wills, directives, or other legal documents.",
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
