/**
 * The six services (and one unpublished service).
 *
 * - `published: false` removes a service from navigation, routes, sitemap, metadata
 *   and structured data.
 * - Order in this array is the order everywhere on the site.
 * - Copy is plain and specific: what the work is, in Ellie's own voice (EDITORIAL.md).
 *   No taglines or poetic headlines.
 *
 * See CONTENT_GUIDE.md §2.
 */
import type { Service, ServiceSlug } from "./types";

export const services: Service[] = [
  {
    slug: "postpartum",
    number: "01",
    name: "Postpartum",
    published: true,
    summary: "Daytime and overnight doula support for families welcoming a new baby.",
    highlights: ["Overnight newborn care", "Feeding support within your plan", "Meals, laundry and household help", "Help for older siblings"],
    seo: {
      title: "Postpartum Doula & Overnight Newborn Care in San Diego | Ellie Coburn",
      description:
        "Daytime and overnight postpartum doula support in San Diego: newborn care, rest for parents, feeding support within scope, meals, laundry and household help.",
    },
    intro: [
      "I provide daytime and overnight postpartum doula support in the weeks and months after a baby arrives.",
      "Each visit is shaped around what you need that day. Some days that means caring for your baby while you sleep or shower. Other days it means talking through questions, preparing meals, or getting the laundry done.",
    ],
    sections: [
      {
        type: "groups",
        id: "included",
        heading: "What postpartum care includes",
        categories: [
          {
            title: "Daytime care",
            items: [
              "Newborn care while you rest",
              "Feeding support within scope",
              "Bottle preparation and cleaning",
              "Washing pump parts",
              "Diapering and soothing",
              "Practical newborn care questions",
              "Help for older siblings",
            ],
          },
          {
            title: "Overnight care",
            items: [
              "Overnight newborn care",
              "Diaper changes and soothing",
              "Bringing baby to a nursing parent",
              "Bottle feeds as you've arranged",
              "Settling baby in a safe sleep space",
              "Notes on the night",
              "A morning handoff",
            ],
          },
          {
            title: "Around the house",
            items: [
              "Meal and snack preparation",
              "Infant and family laundry",
              "Fresh linens",
              "Nursery resets",
              "Restocking supplies",
              "Getting the house ready before baby arrives",
            ],
          },
        ],
      },
      {
        type: "feature",
        id: "overnight",
        heading: "How overnight care works",
        photo: "postpartum-feature",
        text: [
          "Before our first night, we agree on how feeds will work. Some families want their baby brought to them to nurse and then handed back. Others prefer that I take care of bottle feeds so everyone else can sleep.",
          "Through the night I change, soothe and settle your baby, wash bottles and pump parts, and set up what you'll need the next day. In the morning I hand over notes on how the night went.",
        ],
      },
    ],
    notes: [
      {
        title: "Nonclinical support",
        text: "Doula care is practical and emotional, not medical. Questions about your recovery or your baby's health belong with your healthcare providers.",
      },
      {
        title: "Your feeding plan",
        text: "I follow the feeding plan you choose. For feeding difficulties, I'll encourage you to contact a lactation consultant or your pediatrician.",
      },
    ],
    photos: { card: "postpartum-card", opening: "postpartum-opening" },
    faqGroup: "postpartum-childcare",
    ctaLabel: "Inquire about postpartum care",
    related: ["nourishment", "housekeeping", "infancy-childhood"],
  },

  {
    slug: "infancy-childhood",
    number: "02",
    name: "Infancy & Childhood",
    published: true,
    summary: "Experienced private childcare for newborns through school-aged children, occasional or recurring.",
    highlights: ["Newborn and infant care", "Toddlers through school age", "Evenings, weekends and overnights", "Care during appointments"],
    seo: {
      title: "Private Infant & Child Care in San Diego | Ellie Coburn",
      description:
        "Private newborn, infant, toddler and school-aged childcare in San Diego from an early childhood educator. Occasional, recurring, evening, weekend and overnight care.",
    },
    intro: [
      "I provide private childcare for newborns through school-aged children, either occasionally or on a regular schedule.",
      "My background is in early childhood education, and I have a particular affinity for infants. With older children, I follow your family's routines and plan the day around what each child is interested in.",
    ],
    sections: [
      {
        type: "list",
        id: "care",
        heading: "Care I offer",
        items: [
          "Newborn care",
          "Infant care",
          "Toddler care",
          "Preschool-aged care",
          "School-aged care",
          "Sibling care",
          "Occasional care",
          "Recurring care",
          "Evening care",
          "Weekend care",
          "Overnight care",
          "Care during appointments",
          "School breaks",
          "Care during special events",
        ],
      },
      {
        type: "approach",
        id: "approach",
        heading: "How I work with children",
        intro:
          "My training includes RIE, Reggio Emilia and Waldorf approaches. Day to day, that looks like this.",
        items: [
          {
            title: "Diaper changes",
            text: "I tell babies what I'm about to do before I do it, and give them a moment to respond.",
          },
          {
            title: "Meals",
            text: "Children eat at the table, at their own pace, with the foods your family has chosen. I don't push or count bites.",
          },
          {
            title: "Transitions",
            text: "Children get a warning before it's time to leave the park, and time to finish what they're doing.",
          },
          {
            title: "Play",
            text: "I set out a few open-ended materials and let children lead.",
          },
          {
            title: "Rest",
            text: "I follow your nap and bedtime routines and keep the time before rest calm and predictable.",
          },
        ],
      },
    ],
    photos: { card: "childhood-card", opening: "childhood-opening" },
    faqGroup: "postpartum-childcare",
    ctaLabel: "Inquire about childcare",
    related: ["postpartum", "organization", "family-concierge"],
  },

  {
    slug: "housekeeping",
    number: "03",
    name: "Housekeeping",
    published: true,
    summary: "Routine housekeeping, deep cleaning, laundry, and household resets.",
    highlights: ["Weekly or one-time cleaning", "Laundry and fresh linens", "Household resets", "Deep cleaning with a professional team"],
    seo: {
      title: "Housekeeping in San Diego | Ellie Coburn",
      description:
        "Routine housekeeping, household resets, laundry and linen care, guest preparation, and deep cleaning with a team of professional cleaners in San Diego.",
    },
    intro: [
      "I offer routine housekeeping, laundry and linen care, and household resets, either on a recurring schedule or as a one-time visit.",
      "For deep cleaning, I work alongside a team of professional cleaners and stay onsite to oversee the work.",
    ],
    sections: [
      {
        type: "groups",
        id: "housekeeping",
        heading: "Housekeeping visits",
        intro: "This is work I do myself. Scope, priorities, timing and products are agreed before each visit.",
        categories: [
          {
            title: "Routine housekeeping",
            description: "Weekly, or on a schedule that suits your home.",
            items: [
              "Kitchen and bathroom cleaning",
              "Dusting, vacuuming and mopping",
              "Surface cleaning",
              "Making beds",
              "General tidying",
            ],
          },
          {
            title: "Household resets",
            description: "Getting the house back in order after a busy week, travel, illness, or a celebration.",
          },
          {
            title: "Laundry and linens",
            items: [
              "Washing, drying and folding",
              "Putting clothes away",
              "Changing bedding",
              "Replenishing towels",
              "Children's and infant laundry",
              "Linen closet upkeep",
            ],
          },
          {
            title: "Guest preparation",
            items: [
              "Preparing the guest room",
              "Fresh bedding and towels",
              "Bathroom preparation",
              "Tidying common areas",
            ],
          },
          {
            title: "Add-on tasks",
            description: "Available on request.",
            items: [
              "Refrigerator interiors",
              "Oven interiors",
              "Cabinet interiors",
              "Interior windows",
              "Pantry resets",
            ],
          },
        ],
      },
      {
        // Ellie's own wording (2026-12-19, revised in the redesign brief). Deep cleaning is
        // done by a team of professional cleaners with Ellie onsite; never describe it as
        // her own work, and never call the team "partners".
        type: "feature",
        id: "deep-cleaning",
        heading: "Deep Cleaning",
        photo: "housekeeping-feature",
        text: [
          "For more extensive cleaning needs, I work alongside a trusted team of professional cleaners. I remain onsite throughout the service to oversee the details and can also assist with organization, laundry, meal preparation, or other household priorities.",
        ],
        items: [
          "Kitchen and bathroom cleaning",
          "Showers and bathtubs",
          "Dusting and surface cleaning",
          "Vacuuming and mopping",
          "Baseboards and doorframes",
          "Cabinet and appliance exteriors",
          "Mirrors and windowsills",
          "High-touch surfaces",
          "Detailed cleaning of hard-to-reach areas",
        ],
      },
    ],
    notes: [
      {
        title: "What I don't offer",
        text: "Hazardous waste, mold remediation, pest control and biohazard cleanup are best left to specialists.",
      },
    ],
    photos: { card: "housekeeping-card", opening: "housekeeping-opening" },
    faqGroup: "housekeeping",
    ctaLabel: "Inquire about housekeeping",
    related: ["organization", "nourishment", "family-concierge"],
  },

  {
    slug: "organization",
    number: "04",
    name: "Organization",
    published: true,
    summary: "Practical organization for kitchens, closets, nurseries, playrooms, and entire homes.",
    highlights: ["Pantries and kitchens", "Nurseries and playrooms", "Closets and linen closets", "Packing and unpacking"],
    seo: {
      title: "Home Organization in San Diego | Ellie Coburn",
      description:
        "Home organization in San Diego: kitchens, pantries, nurseries, playrooms, children's closets, wardrobes and linen closets, plus packing and unpacking for moves.",
    },
    intro: [
      "I organize the spaces families use most: kitchens, pantries, closets, nurseries and playrooms. I also help with packing and unpacking when you move.",
      "I start by learning how your household works and where things pile up, then set up systems that are easy to keep up. Nothing is thrown away, donated or bought without your approval.",
    ],
    sections: [
      {
        type: "groups",
        id: "spaces",
        heading: "Spaces and projects",
        categories: [
          {
            title: "Kitchens and pantries",
            items: [
              "Pantry and refrigerator organization",
              "Cabinets and drawers",
              "Food inventory",
              "Restocking lists",
            ],
          },
          {
            title: "Nurseries",
            items: [
              "Setting up before baby arrives",
              "Clothing sorted by size",
              "Diapering and feeding stations",
              "Baby supplies",
            ],
          },
          {
            title: "Children's spaces",
            items: [
              "Playrooms",
              "Toy rotation",
              "Books and art supplies",
              "Children's closets",
              "School supplies",
              "Storage children can reach",
            ],
          },
          {
            title: "Closets and linens",
            items: [
              "Closet organization",
              "Seasonal wardrobe changes",
              "Outgrown children's clothing",
              "Linen closets",
              "Donations, with your approval",
            ],
          },
          {
            title: "Whole home",
            items: [
              "Decluttering, room by room",
              "Storage planning",
              "Systems for everyday routines",
            ],
          },
          {
            title: "Moves and transitions",
            items: [
              "Packing and unpacking",
              "Preparing for a move",
              "Setting up a new home",
              "Unpacking after a trip",
            ],
          },
        ],
      },
    ],
    notes: [
      {
        title: "Products and containers",
        text: "Organizing products aren't included in my rate. If something would help, we'll agree on it, and on a budget, before anything is bought.",
      },
    ],
    photos: { card: "organization-card", opening: "organization-opening" },
    faqGroup: "organization",
    ctaLabel: "Inquire about organization",
    related: ["housekeeping", "family-concierge", "postpartum"],
  },

  {
    slug: "nourishment",
    number: "05",
    name: "Nourishment",
    published: true,
    summary: "Meal preparation, grocery shopping, and kitchen support, planned around your household's preferences.",
    highlights: ["Weekly family meals", "School lunches and snacks", "Freezer meals", "Grocery shopping"],
    seo: {
      title: "In-Home Meal Preparation in San Diego | Ellie Coburn",
      description:
        "In-home meal preparation for San Diego families: weekly family meals, postpartum meals, children's lunches, freezer meals, grocery shopping and kitchen cleanup.",
    },
    intro: [
      "I prepare meals in your kitchen, planned around how your household likes to eat: weekly dinners, school lunches, breakfasts, snacks and meals for the freezer.",
      "I can do the grocery shopping beforehand, and I leave the kitchen clean when I'm done.",
    ],
    sections: [
      {
        type: "groups",
        id: "meals",
        heading: "What I prepare",
        categories: [
          {
            title: "Family meals",
            items: [
              "Weekly meal preparation",
              "Breakfast, lunch and dinner",
              "Family-style or individual portions",
              "Freezer meals",
              "Snacks",
            ],
          },
          {
            title: "Children's meals",
            items: ["School lunches", "Breakfasts", "After-school snacks", "Food for younger children, following your instructions"],
          },
          {
            title: "Groceries and pantry",
            items: ["Grocery lists", "Grocery shopping", "Pantry inventory", "Ingredient preparation", "Restocking"],
          },
          {
            title: "Kitchen cleanup",
            items: ["Dishes", "Cleaning up after cooking", "Food storage and labeling", "Refrigerator organization"],
          },
        ],
      },
      {
        type: "feature",
        id: "postpartum-meals",
        heading: "Meals after a new baby",
        photo: "nourishment-feature",
        text: [
          "Breakfasts you can eat with one hand, snacks within reach, lunches ready in the refrigerator, family dinners, and a freezer stocked for the weeks ahead.",
        ],
      },
    ],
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
        text: "I cook to your household's preferences. I'm not a dietitian, I don't provide medical or therapeutic diets, and I can't guarantee allergen-free preparation.",
      },
    ],
    photos: { card: "nourishment-card", opening: "nourishment-opening" },
    faqGroup: "nourishment",
    ctaLabel: "Inquire about meal preparation",
    related: ["housekeeping", "postpartum", "family-concierge"],
  },

  {
    slug: "family-concierge",
    number: "06",
    name: "Family Concierge",
    published: true,
    summary: "Errands, household administration, travel preparation, and ongoing family assistance.",
    highlights: ["Errands and returns", "Calendars and appointments", "Packing for trips", "Birthdays and holidays"],
    seo: {
      title: "Family Concierge & Personal Assistance in San Diego | Ellie Coburn",
      description:
        "Family concierge and household assistance in San Diego: errands, family scheduling, travel packing, care during travel, celebrations and recurring weekly help.",
    },
    intro: [
      "Family concierge covers the errands, scheduling and preparation that keep a household running: returns, appointments, packing for a trip, getting ready for a birthday.",
      "Some families ask for help with a single project. Others have me come in every week.",
    ],
    sections: [
      {
        type: "groups",
        id: "help",
        heading: "What I can take on",
        categories: [
          {
            title: "Errands",
            items: ["Household shopping", "Returns and exchanges", "Restocking supplies", "Buying and wrapping gifts", "Donation drop-offs"],
          },
          {
            title: "Family administration",
            items: [
              "Family calendar",
              "Booking appointments",
              "Coordinating with vendors",
              "Household to-do lists",
              "Back-to-school preparation",
              "Organizing family paperwork",
            ],
          },
          {
            title: "Travel preparation",
            items: [
              "Packing lists",
              "Packing for children and babies",
              "Getting the house ready before you leave",
              "Unpacking and laundry when you return",
            ],
          },
          {
            title: "Care while traveling",
            items: [
              "Childcare during family trips",
              "Infant care at your accommodations",
              "Help at destination events",
              "Keeping routines while away",
            ],
          },
          {
            title: "Birthdays and holidays",
            items: ["Birthday preparation", "Holiday preparation", "Getting ready for guests", "Help on the day", "Cleanup afterward"],
          },
          {
            title: "Weekly help",
            items: ["A regular weekly visit", "A mix of services that changes as needed", "Ongoing household projects"],
          },
        ],
      },
    ],
    notes: [
      {
        title: "Arranged in advance",
        text: "Duties, purchasing and travel arrangements are agreed with each family beforehand. I don't access private accounts, make purchases, sign agreements, transport children or contact anyone on your behalf unless we've arranged it together.",
      },
    ],
    photos: { card: "concierge-card", opening: "concierge-opening" },
    faqGroup: "concierge",
    ctaLabel: "Inquire about family concierge",
    related: ["organization", "housekeeping", "infancy-childhood"],
  },

  {
    // Kept for the future. Not routed, linked, indexed or described anywhere while
    // `published` is false.
    slug: "birth-support",
    number: "07",
    name: "Birth Support",
    published: false,
    summary: "Continuous, nonclinical support during labor and birth.",
    highlights: [],
    seo: {
      title: "Birth Doula Support in San Diego | Ellie Coburn",
      description: "Nonclinical birth doula support in San Diego.",
    },
    intro: ["Draft. Not published."],
    sections: [],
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

/** Stable anchor ids for a service page's categories, e.g. "routine-housekeeping". */
export function anchorId(title: string) {
  return title
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
