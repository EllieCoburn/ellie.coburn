/**
 * The six service collections (and one unpublished service).
 *
 * - `published: false` removes a service from navigation, routes, sitemap, metadata
 *   and structured data.
 * - Order in this array is the order everywhere on the site.
 * - `blocks` is the page composition. Each chapter deliberately uses a different sequence
 *   of patterns (DESIGN.md §15). Keep them different.
 *
 * See CONTENT_GUIDE.md §2.
 */
import type { Service, ServiceSlug } from "./types";

export const services: Service[] = [
  // ───────────────────────────────────────────── 01
  {
    slug: "postpartum",
    number: "01",
    name: "Postpartum",
    published: true,
    shortLine: "Daytime and overnight care in the early weeks, for your baby and for you.",
    plateLine: "Room for recovery, rest, and getting to know your baby.",
    accent: "clay",
    seo: {
      title: "Postpartum Doula & Overnight Newborn Care in San Diego | Ellie Coburn",
      description:
        "Daytime and overnight postpartum doula support in San Diego: responsive newborn care, rest for parents, feeding support within scope, meals and household help.",
    },
    headline: "Care for you, too.",
    intro:
      "The early days of parenthood ask an extraordinary amount of you. My hope is to create a little more room for recovery, rest, connection, and the opportunity to get to know your baby.",
    body: [
      "Some days you may want to spend our entire visit together, talking through the little things that have come up since bringing your baby home. On others, you may want to hand me your little one, take a long shower, and climb back into bed.",
      "There is room for both.",
    ],
    blocks: [
      { type: "body" },
      {
        type: "ledger",
        heading: "What postpartum care can include.",
        columns: 3,
        categories: [
          {
            title: "Daytime postpartum care",
            items: [
              "Responsive newborn care",
              "Opportunities for parental rest",
              "Feeding support within scope",
              "Bottle preparation",
              "Washing bottles and pump parts",
              "Diapering and soothing",
              "Practical newborn care education",
              "Infant laundry",
              "Nursery organization",
              "Sibling adjustment",
              "Meal and snack preparation",
              "Household resets",
              "Emotional support",
            ],
          },
          {
            title: "Overnight postpartum care",
            items: [
              "Attentive overnight newborn care",
              "Responsive soothing",
              "Diaper changes",
              "Agreed-upon feeding support",
              "Bringing baby to a nursing parent",
              "Bottle feeding according to your arrangements",
              "Returning baby to an appropriate sleep space",
              "Washing feeding equipment",
              "Preparing supplies for the following day",
              "Quiet infant-related household help",
              "Notes on the night",
              "A morning handoff",
            ],
          },
          {
            title: "Postpartum household support",
            items: [
              "Fresh linens",
              "Meal preparation",
              "Laundry",
              "Nursery resets",
              "Household replenishment",
              "Preparing the home for a new baby",
              "Practical support for older siblings",
            ],
          },
        ],
      },
      {
        type: "band",
        tone: "espresso",
        heading: "Let me take the night.",
        photo: "postpartum-night",
        paragraphs: [
          "Sleep can be one of the most difficult things to come by in the early weeks and months of parenthood.",
          "During our nights together, we'll establish a rhythm that respects your feeding preferences, your baby's needs, and the ways in which you'd like to be involved.",
          "For some families, that means bringing baby to a parent to nurse and taking over again immediately afterward. For others, it means managing agreed-upon bottle feeds while the household rests.",
          "My goal is to make your night feel considerably lighter.",
        ],
      },
      {
        type: "notes",
        heading: "A few things to know.",
        notes: [
          {
            title: "Nonclinical support",
            text: "Doula care is practical and emotional, not medical. Questions about your recovery or your baby's health belong with your healthcare providers, and I'm always glad to help you write them down.",
          },
          {
            title: "Your feeding plan",
            text: "I follow the feeding arrangements you choose. For feeding difficulties, I'll encourage you to reach out to a lactation consultant or your pediatrician.",
          },
          {
            title: "Awake overnight",
            text: "How the night is spent, and what rest looks like for everyone, is agreed before our first night together.",
          },
        ],
      },
    ],
    photos: { opening: "postpartum-opening", index: "postpartum-index", menu: "postpartum-index" },
    faqGroup: "postpartum-childcare",
    ctaLabel: "Inquire about postpartum care",
    related: ["nourishment", "housekeeping", "infancy-childhood"],
  },

  // ───────────────────────────────────────────── 02
  {
    slug: "infancy-childhood",
    number: "02",
    name: "Infancy & Childhood",
    published: true,
    shortLine: "Private care for newborns through school-aged children, occasional or recurring.",
    plateLine: "Care grounded in familiarity, predictability, and trust.",
    accent: "olive",
    seo: {
      title: "Private Infant & Child Care in San Diego | Ellie Coburn",
      description:
        "Private newborn, infant, toddler and school-aged childcare in San Diego from an early childhood educator. Occasional, recurring, evening, weekend and overnight care.",
    },
    headline: "Getting to know your little people.",
    intro:
      "Individualized care grounded in a deep appreciation for childhood, a respect for the individuality of children, and considerable experience caring for them.",
    body: [
      "I have a particular love for infancy and an immense appreciation for how much is happening during these earliest months of life.",
      "I approach babies as capable, communicative individuals. I take the time to observe their cues, learn their preferences, and establish a relationship grounded in familiarity, predictability, and trust.",
      "As children grow, I'm equally delighted by their emerging personalities, their imaginations, and the wonderfully individual ways they make sense of the world.",
    ],
    blocks: [
      { type: "body" },
      {
        type: "moments",
        heading: "A little about my approach.",
        intro:
          "My training in early childhood education, including familiarity with RIE, Reggio Emilia and Waldorf approaches, shows up less in theory than in ordinary moments.",
        moments: [
          {
            title: "Diaper changes",
            text: "I tell a baby what I'm about to do before I do it, and wait a moment for them to join in. It's one of the first conversations we have.",
          },
          {
            title: "Meals",
            text: "Children eat with me at the table, at their own pace, with the foods your family has chosen. I'm there for company, not to count bites.",
          },
          {
            title: "Transitions",
            text: "Leaving the park goes better with a little warning. I give children time to finish what they're doing and to say goodbye to it.",
          },
          {
            title: "Play",
            text: "I set out a few open-ended things and then mostly watch. Children usually know exactly what they want to work on.",
          },
          {
            title: "Rest",
            text: "I follow the rhythm your family has established and keep the time before rest quiet and predictable.",
          },
        ],
      },
      {
        type: "flow",
        heading: "Care I offer.",
        items: [
          "Private newborn care",
          "Infant care",
          "Toddler care",
          "Preschool-aged childcare",
          "School-aged childcare",
          "Occasional childcare",
          "Recurring childcare",
          "Evening care",
          "Weekend care",
          "Overnight childcare",
          "Sibling care",
          "Parent respite",
          "Childcare during appointments",
          "School-break help",
          "Care during special events",
          "Developmentally appropriate play",
          "Support for your daily rhythm",
        ],
      },
      {
        type: "statement",
        text: "One of the most meaningful ways we can care for children is by caring for the people who love and raise them.",
      },
    ],
    photos: { opening: "childhood-opening", index: "childhood-index", menu: "childhood-index" },
    faqGroup: "postpartum-childcare",
    ctaLabel: "Inquire about childcare",
    related: ["postpartum", "organization", "family-concierge"],
  },

  // ───────────────────────────────────────────── 03
  {
    slug: "housekeeping",
    number: "03",
    name: "Housekeeping",
    published: true,
    shortLine: "Routine housekeeping, laundry, fresh linens, and deep cleaning with a trusted team.",
    plateLine: "Clean floors, an empty sink, and a bed made with fresh linens.",
    accent: "stone",
    seo: {
      title: "Housekeeping in San Diego | Ellie Coburn",
      description:
        "Routine housekeeping, household resets, laundry and linen care, guest preparation, and deep cleaning with a trusted team for San Diego families.",
    },
    headline: "The pleasure of coming home.",
    intro:
      "There is something particularly lovely about walking into a home that has been freshly cared for. Clean floors, an empty sink, folded laundry, and the feeling of climbing into a bed made with fresh linens.",
    body: [
      "I genuinely enjoy the work of keeping a home. There's a particular satisfaction in tending to the details that are so easily overlooked in the middle of a busy week.",
      "Whether you're looking for recurring housekeeping, a little help getting everything back in order, or a deep clean, we'll establish what would make the greatest difference in your home.",
    ],
    blocks: [
      { type: "body" },
      {
        type: "chapters",
        heading: "Ways I can help.",
        note: "Scope, priorities, estimated time, products and any specialized requests are agreed in advance, so you'll know what each visit includes.",
        categories: [
          {
            number: "02",
            title: "Routine Housekeeping",
            description: "Recurring cleaning and upkeep on a rhythm that suits your home.",
            items: [
              "Kitchen and bathroom cleaning",
              "Dusting, vacuuming and mopping",
              "Surface care",
              "Bed making",
              "General tidying",
              "Household maintenance tasks",
            ],
          },
          {
            number: "03",
            title: "Household Resets",
            description:
              "Restoring order after a busy week, travel, illness, a celebration, or a significant transition.",
          },
          {
            number: "04",
            title: "Garment & Linen Care",
            items: [
              "Washing, drying and folding",
              "Putting clothes away",
              "Changing bedding",
              "Replenishing towels",
              "Children's and infant laundry",
              "Linen organization",
            ],
          },
          {
            number: "05",
            title: "Guest Preparation",
            items: [
              "Guest bedroom preparation",
              "Fresh bedding, towels and linens",
              "Bathroom preparation",
              "Tidying and refreshing common areas",
            ],
          },
          {
            number: "01",
            // Ellie's own wording (2026-12-19). Deep cleaning is done by a team of
            // professional cleaners with Ellie onsite; never describe it as her own work.
            title: "Deep Cleaning",
            description:
              "For more extensive cleaning needs, I work alongside a trusted team of professional cleaners. I remain onsite throughout the service to oversee the details and can simultaneously assist with home organization, laundry, meal preparation, or other household priorities.",
            items: [
              "Thorough kitchen and bathroom cleaning",
              "Showers and bathtubs",
              "Dusting, vacuuming, and mopping",
              "Baseboards, doors, and doorframes",
              "Cabinet exteriors and windowsills",
              "Mirrors and high-touch surfaces",
              "Appliance exteriors",
              "Detailed cleaning of hard-to-reach and often overlooked areas",
            ],
          },
          {
            number: "06",
            title: "Specialized Household Tasks",
            description: "Added by request when we plan a visit.",
            items: [
              "Refrigerator interiors",
              "Cabinet interiors",
              "Oven interiors",
              "Pantry resets",
              "Interior windows",
              "Detailed laundry help",
            ],
          },
        ],
      },
      { type: "plate", photo: "housekeeping-plate", side: "right", caption: "Fresh linens, folded." },
      {
        type: "notes",
        notes: [
          {
            title: "What I don't offer",
            text: "Hazardous waste cleanup, mold remediation, pest control, biohazard cleanup and specialized restoration are best left to specialists.",
          },
        ],
      },
    ],
    photos: { opening: "housekeeping-opening", index: "housekeeping-index", menu: "housekeeping-index" },
    faqGroup: "housekeeping",
    ctaLabel: "Inquire about housekeeping",
    related: ["organization", "nourishment", "family-concierge"],
  },

  // ───────────────────────────────────────────── 04
  {
    slug: "organization",
    number: "04",
    name: "Organization",
    published: true,
    shortLine: "Practical systems for nurseries, playrooms, pantries, wardrobes, and moves.",
    plateLine: "Systems that reflect the way your family actually lives.",
    accent: "tobacco",
    seo: {
      title: "Home Organization in San Diego | Ellie Coburn",
      description:
        "Home organization in San Diego: nurseries, playrooms, children's closets, pantries, wardrobes and linen closets, plus packing and unpacking for moves.",
    },
    headline: "A place for the things that make up a life.",
    intro:
      "Beautifully organized spaces are lovely to look at. The ones I appreciate most are the ones that make everyday life a little easier to live.",
    body: [
      "I enjoy learning how a household works, what tends to accumulate, where things get lost, and which parts of the day could run a little more smoothly.",
      "From there, we can create practical systems that reflect the way your family actually lives.",
    ],
    blocks: [
      { type: "body" },
      {
        type: "statement",
        text: "Nothing is discarded, donated, purchased or removed without your say-so.",
      },
      {
        type: "ledger",
        heading: "Spaces and projects.",
        columns: 2,
        categories: [
          {
            number: "01",
            title: "Whole-Home Organization",
            items: [
              "Decluttering help",
              "Household editing",
              "Storage planning",
              "Functional systems",
              "Room-by-room organization",
              "Everyday household flow",
            ],
          },
          {
            number: "02",
            title: "Children's Spaces",
            items: [
              "Playroom organization",
              "Toy rotation systems",
              "Books and art supplies",
              "Children's closets",
              "School supply systems",
              "Storage children can reach and use",
            ],
          },
          {
            number: "03",
            title: "Nursery Preparation",
            items: [
              "Nursery organization",
              "Infant wardrobe",
              "Diapering and feeding stations",
              "Baby supply organization",
              "Clothing size transitions",
              "Preparation before baby arrives",
            ],
          },
          {
            number: "04",
            title: "Wardrobe & Linen Organization",
            items: [
              "Closet organization",
              "Seasonal wardrobe transitions",
              "Sorting children's clothing",
              "Linen closets",
              "Garment storage",
              "Donation preparation, with your approval",
            ],
          },
          {
            number: "05",
            title: "Kitchen & Pantry Organization",
            items: [
              "Pantry and refrigerator organization",
              "Cabinet organization",
              "Functional kitchen systems",
              "Food inventory",
              "Household replenishment lists",
            ],
          },
          {
            number: "06",
            title: "Home Transitions",
            items: [
              "Packing and unpacking",
              "Moving preparation",
              "New household systems",
              "Preparing for a new family member",
              "Post-travel organization",
            ],
          },
        ],
      },
      { type: "plate", photo: "organization-plate", side: "left", caption: "A pantry that makes sense at 7 a.m." },
      {
        type: "notes",
        notes: [
          {
            title: "Products and containers",
            text: "Organizing products aren't included in my rate. If something would genuinely help, we'll agree on it, and on a budget, before anything is bought.",
          },
        ],
      },
    ],
    photos: { opening: "organization-opening", index: "organization-index", menu: "organization-index" },
    faqGroup: "organization",
    ctaLabel: "Inquire about organization",
    related: ["housekeeping", "family-concierge", "postpartum"],
  },

  // ───────────────────────────────────────────── 05
  {
    slug: "nourishment",
    number: "05",
    name: "Nourishment",
    published: true,
    shortLine: "Meal preparation, grocery support, and a kitchen left clean behind me.",
    plateLine: "Something delicious already waiting in the refrigerator.",
    accent: "deep-olive",
    seo: {
      title: "In-Home Meal Preparation in San Diego | Ellie Coburn",
      description:
        "In-home meal preparation for San Diego families: weekly family meals, postpartum meals, children's lunches, freezer meals, grocery and pantry support.",
    },
    headline: "A well-fed household.",
    intro:
      "Sometimes the greatest relief at the end of a long day is opening the refrigerator and finding something delicious already prepared.",
    body: [
      "Planning meals, keeping the kitchen stocked, preparing food, and cleaning up afterward take a considerable amount of time and energy.",
      "I enjoy helping families make space for the pleasure of sitting down to eat together by taking on some of the work that happens beforehand.",
    ],
    blocks: [
      { type: "body" },
      { type: "plate", photo: "nourishment-plate", side: "right", caption: "Soup for tomorrow, and the day after." },
      {
        type: "chapters",
        heading: "What I can prepare.",
        categories: [
          {
            number: "01",
            title: "Personalized Meal Preparation",
            items: [
              "Weekly meal preparation",
              "Family-style meals",
              "Individual portions",
              "Breakfast, lunch and dinner",
              "Snacks",
              "Freezer-friendly meals",
            ],
          },
          {
            number: "03",
            title: "Children's Meals",
            items: [
              "Lunchboxes",
              "Children's meals",
              "Family snacks",
              "Breakfast",
              "Age-appropriate food, following your instructions",
            ],
          },
          {
            number: "04",
            title: "Grocery & Pantry Support",
            items: [
              "Grocery shopping",
              "Grocery lists",
              "Pantry inventory",
              "Refrigerator organization",
              "Ingredient preparation",
              "Household replenishment",
            ],
          },
          {
            number: "05",
            title: "Kitchen Care",
            items: [
              "Kitchen resets",
              "Clean-up after cooking",
              "Food storage",
              "Dishwashing",
              "Refrigerator organization",
            ],
          },
        ],
      },
      {
        type: "band",
        tone: "deep-olive",
        heading: "Postpartum nourishment",
        paragraphs: [
          "Comforting meals, convenient snacks, breakfasts that can be eaten with one hand, prepared lunches, family dinners and a freezer stocked for the weeks ahead. Food that's easy to reach while you recover.",
        ],
      },
      {
        type: "notes",
        heading: "Good to know.",
        notes: [
          {
            title: "Prepared in your kitchen",
            text: "Meals are cooked in your home, with your equipment, and stored the way you like.",
          },
          {
            title: "Groceries are separate",
            text: "Groceries are a household expense, separate from my service fee. We'll agree on how they're purchased.",
          },
          {
            title: "Preferences, not prescriptions",
            text: "I cook to your household's preferences and instructions. I'm not a dietitian, I don't provide medical or therapeutic diets, and I can't guarantee allergen-free preparation.",
          },
        ],
      },
    ],
    photos: { opening: "nourishment-opening", index: "nourishment-index", menu: "nourishment-index" },
    faqGroup: "nourishment",
    ctaLabel: "Inquire about meal preparation",
    related: ["housekeeping", "postpartum", "family-concierge"],
  },

  // ───────────────────────────────────────────── 06
  {
    slug: "family-concierge",
    number: "06",
    name: "Family Concierge",
    published: true,
    shortLine: "Errands, travel preparation, celebrations, and the details of a household week.",
    plateLine: "The lists, the preparations, and everything ready when it's needed.",
    accent: "espresso",
    seo: {
      title: "Family Concierge & Personal Assistance in San Diego | Ellie Coburn",
      description:
        "Family concierge and household assistance in San Diego: errands, family scheduling, travel packing, care during travel, celebrations and recurring weekly help.",
    },
    headline: "Consider it taken care of.",
    intro:
      "For the appointments, errands, preparations, and seemingly endless little responsibilities that occupy so much of family life.",
    body: [
      "There's a remarkable amount of planning that goes into keeping a household running.",
      "I enjoy the details. The lists, the preparations, the things that need to be remembered, and the satisfaction of having everything ready when it's needed.",
      "Whether you're looking for help with a particular project or someone to become a familiar part of your weekly routine, we can create an arrangement that reflects the needs of your household.",
    ],
    blocks: [
      { type: "body" },
      {
        type: "chapters",
        categories: [
          {
            number: "01",
            title: "Personal & Household Assistance",
            items: [
              "Personal errands",
              "Household shopping",
              "Returns and exchanges",
              "Supply replenishment",
              "Gift sourcing and wrapping",
              "Donation preparation",
            ],
          },
          {
            number: "02",
            title: "Family Administration",
            items: [
              "Family calendar organization",
              "Appointment coordination",
              "Household scheduling",
              "Vendor coordination",
              "Household task lists",
              "School preparation",
              "Organizing family paperwork",
            ],
          },
          {
            number: "03",
            title: "Travel Preparation",
            items: [
              "Packing",
              "Children's packing lists",
              "Infant travel preparation",
              "Travel supply organization",
              "Preparing the house before you leave",
              "Unpacking, laundry and household restoration when you return",
            ],
          },
          {
            number: "04",
            title: "Travel Care",
            items: [
              "Childcare during family travel",
              "Infant care at your accommodations",
              "Help at destination events",
              "Overnight arrangements",
              "Keeping familiar routines while away",
            ],
          },
          {
            number: "05",
            title: "Celebrations & Hospitality",
            items: [
              "Birthday preparation",
              "Gift purchasing and wrapping",
              "Guest preparation",
              "Holiday preparation",
              "Help on the day",
              "Resetting the house afterward",
            ],
          },
          {
            number: "06",
            title: "Recurring Family Assistance",
            items: [
              "Weekly household help",
              "Personalized combinations of services",
              "Practical support through transitions",
              "Recurring administrative help",
              "Family-specific projects",
            ],
          },
        ],
      },
      {
        type: "band",
        tone: "linen",
        heading: "Arranged individually.",
        paragraphs: [
          "Duties, purchasing arrangements, travel terms and responsibilities are agreed with each family before we begin. I don't access private accounts, make purchases, enter agreements, transport children or contact anyone on your behalf unless we've arranged it together in advance.",
        ],
      },
    ],
    photos: { opening: "concierge-opening", index: "concierge-index", menu: "concierge-index" },
    faqGroup: "concierge",
    ctaLabel: "Inquire about family concierge services",
    related: ["organization", "housekeeping", "infancy-childhood"],
  },

  // ───────────────────────────────────────────── unpublished
  {
    // Kept for the future. Not routed, linked, indexed or described anywhere while
    // `published` is false.
    slug: "birth-support",
    number: "07",
    name: "Birth Support",
    published: false,
    shortLine: "Continuous, nonclinical support during labor and birth.",
    plateLine: "Continuous support during labor and birth.",
    accent: "clay",
    seo: {
      title: "Birth Doula Support in San Diego | Ellie Coburn",
      description: "Nonclinical birth doula support in San Diego.",
    },
    headline: "Birth support.",
    intro: "Draft. Not published.",
    body: [],
    blocks: [{ type: "body" }],
    photos: {},
    ctaLabel: "Inquire about birth support",
    related: ["postpartum"],
  },
];

export const publishedServices = services.filter((s) => s.published);

export function getService(slug: string) {
  return publishedServices.find((s) => s.slug === slug);
}

export function serviceHref(slug: ServiceSlug) {
  return `/services/${slug}`;
}
