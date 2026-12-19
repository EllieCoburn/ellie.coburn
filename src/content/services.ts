/**
 * The six services (and one unpublished service).
 *
 * - `published: false` removes a service from navigation, routes, sitemap, metadata
 *   and structured data.
 * - Order in this array is the order everywhere on the site.
 * - Copy follows EDITORIAL_GUIDELINES.md: professional, specific, first person. No
 *   taglines or poetic headlines.
 * - `title` overrides the page heading where it differs from the service name
 *   ("Home Organization"); `subtitle` adds a descriptive line beneath it.
 *
 * See CONTENT_GUIDE.md §2.
 */
import type { Service, ServiceSlug } from "./types";

export const services: Service[] = [
  {
    slug: "postpartum",
    number: "01",
    name: "Postpartum",
    title: "Postpartum Care",
    published: true,
    summary: "Daytime and overnight postpartum care for families welcoming a new baby.",
    highlights: ["Overnight newborn care", "Daytime postpartum visits", "Feeding assistance and bottle preparation", "Sibling care and meal preparation"],
    seo: {
      title: "Postpartum Doula & Overnight Newborn Care in San Diego | Ellie Coburn",
      description:
        "Daytime and overnight postpartum care in San Diego from an experienced postpartum doula and early childhood educator: newborn care, feeding help, and meals.",
    },
    intro: [
      "I provide individualized daytime and overnight postpartum support to families welcoming a new baby. My approach is informed by extensive experience in newborn care, early childhood development, and the practical needs of recovering parents and their households.",
    ],
    sections: [
      {
        type: "groups",
        id: "included",
        heading: "Daytime and Overnight Care",
        categories: [
          {
            title: "Daytime Postpartum Care",
            description:
              "Daytime visits are structured around your family's priorities. The scope of each visit can change as your recovery progresses and your family's needs evolve.",
            items: [
              "Direct newborn care",
              "Feeding assistance within professional scope",
              "Bottle preparation and cleaning feeding equipment",
              "Diapering and soothing",
              "Newborn care education",
              "Sibling care and adjustment support",
            ],
          },
          {
            title: "Overnight Postpartum Care",
            description:
              "My overnight services are designed to protect opportunities for parental rest while providing attentive, responsive care to your newborn.",
            items: [
              "Overnight infant care",
              "Diapering, soothing, and resettling",
              "Bringing your baby to you for feeds",
              "Agreed-upon bottle feeds",
              "Overnight care documentation",
              "A morning handoff",
            ],
          },
          {
            title: "Postpartum Household Assistance",
            items: [
              "Postpartum meal preparation",
              "Infant and family laundry",
              "Fresh linens",
              "Nursery and supply restocking",
              "Household preparation before your baby arrives",
            ],
          },
        ],
      },
      {
        type: "feature",
        id: "overnight",
        heading: "Planning Overnight Care",
        photo: "postpartum-feature",
        text: [
          "Before beginning care, I work with each family to establish feeding preferences, overnight responsibilities, and expectations for communication throughout the night.",
          "For nursing families, I can bring your baby to you for feeds and assume responsibility for diapering, soothing, and resettling afterward. For families using bottles, I can manage agreed-upon overnight feeds and prepare feeding supplies for the following day.",
        ],
      },
    ],
    notes: [
      {
        title: "Nonclinical Care",
        text: "Postpartum doula care is practical, emotional, and educational support, not medical care. Questions about your recovery or your baby's health belong with your healthcare providers.",
      },
      {
        title: "Feeding",
        text: "I follow the feeding plan you choose. For feeding difficulties, I'll recommend contacting a lactation consultant or your pediatrician.",
      },
    ],
    photos: { card: "postpartum-card", opening: "postpartum-opening" },
    faqGroup: "postpartum-childcare",
    ctaLabel: "Inquire About Postpartum Care",
    related: ["nourishment", "housekeeping", "infancy-childhood"],
  },

  {
    slug: "infancy-childhood",
    number: "02",
    name: "Infancy & Childhood",
    published: true,
    summary: "Private childcare for infants and children, occasional or recurring, including evenings, weekends, and overnights.",
    highlights: ["Newborn and infant care", "Toddlers through school age", "Evening, weekend, and overnight care", "Travel and event childcare"],
    seo: {
      title: "Private Infant Care & Childcare in San Diego | Ellie Coburn, M.Ed.",
      description:
        "Private infant care and childcare in San Diego from an early childhood educator with an M.Ed.: occasional, recurring, evening, weekend, and overnight care.",
    },
    intro: [
      "I provide individualized childcare for infants and children, drawing on nearly a decade of caregiving experience and a master's degree in Early Childhood Education.",
      "My experience spans private childcare, foster parenting, newborn care, and the ownership and administration of an early childhood program. I have a particular interest in infancy and early development.",
    ],
    sections: [
      {
        type: "list",
        id: "care",
        heading: "Childcare Services",
        items: [
          "Newborn and infant care",
          "Toddler and preschool care",
          "School-aged care",
          "Occasional and recurring care",
          "Evening and weekend care",
          "Overnight childcare",
          "Sibling care",
          "Developmentally appropriate play",
          "Routine and transition support",
          "Care during appointments",
          "School breaks",
          "Travel childcare",
          "Childcare during special events",
        ],
      },
      {
        type: "feature",
        id: "approach",
        heading: "My Approach",
        text: [
          "My approach to childcare is developmentally responsive and grounded in an understanding of attachment, communication, emotional regulation, and the importance of play.",
          "I take time to understand each child's temperament, developmental stage, established routines, and individual preferences, and I work closely with parents to keep their care consistent.",
        ],
      },
      {
        type: "approach",
        id: "in-practice",
        heading: "In Practice",
        intro: "My practice is informed by RIE, Reggio Emilia, and Waldorf approaches. Day to day, that looks like this.",
        items: [
          {
            title: "Diapering",
            text: "I tell infants what I'm about to do before I do it, and give them a moment to respond.",
          },
          {
            title: "Meals",
            text: "Children eat at the table, at their own pace, with the foods your family has chosen. I don't pressure children to eat or count bites.",
          },
          {
            title: "Transitions",
            text: "Children are told in advance when an activity is ending and are given time to finish what they're doing.",
          },
          {
            title: "Play",
            text: "I offer a small selection of open-ended materials and follow the child's lead.",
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
    ctaLabel: "Inquire About Childcare",
    related: ["postpartum", "organization", "family-concierge"],
  },

  {
    slug: "housekeeping",
    number: "03",
    name: "Housekeeping",
    published: true,
    summary: "Routine housekeeping, laundry and linen care, household resets, and deep cleaning.",
    highlights: ["Recurring or one-time housekeeping", "Laundry and linen care", "Household resets", "Deep cleaning with a professional team"],
    seo: {
      title: "Housekeeping & Deep Cleaning in San Diego | Ellie Coburn",
      description:
        "Residential housekeeping in San Diego: recurring housekeeping, laundry and linen care, household resets, guest preparation, and supervised deep cleaning.",
    },
    intro: [
      "I provide residential housekeeping services ranging from routine household maintenance and laundry to comprehensive deep cleaning. Each service is arranged according to the size of your home, your priorities, and the level of assistance required.",
    ],
    sections: [
      {
        type: "groups",
        id: "housekeeping",
        heading: "Housekeeping Services",
        intro: "I provide these services personally. Scope, priorities, timing, and products are agreed before each visit.",
        categories: [
          {
            title: "Routine Housekeeping",
            description:
              "Recurring housekeeping maintains the cleanliness and organization of your home between more comprehensive cleaning visits, at the frequency you prefer.",
            items: [
              "Kitchen and bathroom cleaning",
              "Dusting, vacuuming, and mopping",
              "Surface cleaning",
              "Making beds",
              "Tidying common areas",
            ],
          },
          {
            title: "Laundry and Linen Care",
            description:
              "Washing, drying, folding, and putting away clothing, as well as changing bedding, laundering household linens, and maintaining children's and infant wardrobes.",
            items: ["Clothing and household laundry", "Bedding changes", "Towel replenishment", "Children's and infant laundry", "Linen closet maintenance"],
          },
          {
            title: "Household Resets",
            description:
              "A household reset combines cleaning, tidying, laundry, and general organization within an agreed scope. It's particularly useful after travel, illness, or family gatherings, or when routine maintenance has been disrupted.",
          },
          {
            title: "Guest Preparation",
            description:
              "Preparation of guest bedrooms, bathrooms, linens, and common areas before overnight visitors or family gatherings.",
          },
          {
            title: "Additional Tasks",
            description: "Available on request and scheduled in advance.",
            items: ["Refrigerator interiors", "Oven interiors", "Cabinet interiors", "Interior windows", "Pantry resets"],
          },
        ],
      },
      {
        // Ellie's own wording. Deep cleaning is performed by a team of professional
        // cleaners with Ellie onsite; never describe it as her own work, and never call
        // the team "partners".
        type: "feature",
        id: "deep-cleaning",
        heading: "Deep Cleaning",
        photo: "housekeeping-feature",
        text: [
          "For more extensive cleaning needs, I work alongside a trusted team of professional cleaners. I remain onsite throughout the service to oversee the details and can simultaneously assist with home organization, laundry, meal preparation, or other household priorities.",
        ],
        items: [
          "Thorough kitchen and bathroom cleaning",
          "Shower and bathtub cleaning",
          "Dusting and surface cleaning",
          "Vacuuming and mopping",
          "Baseboards, doors, and doorframes",
          "Cabinet exteriors and windowsills",
          "Mirrors and high-touch surfaces",
          "Appliance exteriors",
          "Detailed cleaning of hard-to-reach areas",
        ],
      },
    ],
    notes: [
      {
        title: "Scope and Time",
        text: "Each visit covers the scope we agree in advance, within the time booked.",
      },
      {
        title: "Outside My Scope",
        text: "Hazardous waste, mold remediation, pest control, and biohazard cleanup require specialist services.",
      },
    ],
    photos: { card: "housekeeping-card", opening: "housekeeping-opening" },
    faqGroup: "housekeeping",
    ctaLabel: "Inquire About Housekeeping",
    related: ["organization", "nourishment", "family-concierge"],
  },

  {
    slug: "organization",
    number: "04",
    name: "Organization",
    title: "Home Organization",
    published: true,
    summary: "Home organization for kitchens, pantries, closets, nurseries, playrooms, and entire homes.",
    highlights: ["Kitchens and pantries", "Nurseries and children's spaces", "Wardrobes and linen closets", "Moves and household transitions"],
    seo: {
      title: "Home Organization in San Diego | Ellie Coburn",
      description:
        "Home organization in San Diego for kitchens, pantries, nurseries, playrooms, wardrobes, and linen closets, plus packing, unpacking, and household systems.",
    },
    intro: [
      "I provide practical home organization services with an emphasis on accessibility, efficient use of space, and systems that are manageable for the people who use them.",
      "Each project begins with an understanding of how your household currently functions, which areas are presenting challenges, and what you would like to accomplish. From there, I develop an approach suited to your space, routines, and preferences.",
    ],
    sections: [
      {
        type: "groups",
        id: "spaces",
        heading: "Organization Services",
        categories: [
          {
            title: "Whole-Home Organization",
            items: ["Decluttering assistance", "Storage planning", "Room-by-room organization", "Household systems", "Inventory management"],
          },
          {
            title: "Nursery Preparation",
            items: ["Infant wardrobe organization", "Diapering stations", "Feeding stations", "Newborn supply organization", "Clothing size transitions"],
          },
          {
            title: "Children's Spaces",
            items: ["Playroom organization", "Toy rotation", "Book organization", "Art and school supplies", "Storage children can reach"],
          },
          {
            title: "Wardrobe and Linen Organization",
            items: ["Closet organization", "Seasonal wardrobe transitions", "Children's clothing inventory", "Linen storage", "Donation preparation"],
          },
          {
            title: "Kitchen and Pantry Organization",
            items: ["Pantry organization", "Refrigerator organization", "Cabinet organization", "Food inventory", "Supply replenishment systems"],
          },
          {
            title: "Moving and Household Transitions",
            items: ["Packing assistance", "Unpacking", "Unpacking after travel", "Establishing household systems", "Preparing for a new family member"],
          },
        ],
      },
    ],
    notes: [
      {
        title: "Your Approval",
        text: "Nothing is discarded, donated, or purchased without your approval.",
      },
      {
        title: "Products and Containers",
        text: "Organizing products are not included in my rate. If a purchase would be useful, we'll agree on it and on a budget beforehand.",
      },
    ],
    photos: { card: "organization-card", opening: "organization-opening" },
    faqGroup: "organization",
    ctaLabel: "Inquire About Organization",
    related: ["housekeeping", "family-concierge", "postpartum"],
  },

  {
    slug: "nourishment",
    number: "05",
    name: "Nourishment",
    subtitle: "Meal Planning & In-Home Preparation",
    published: true,
    summary: "Meal planning, grocery shopping, and in-home meal preparation for individuals and families.",
    highlights: ["Weekly meal preparation", "Postpartum and freezer meals", "Children's lunches and snacks", "Grocery shopping"],
    seo: {
      title: "Meal Planning & In-Home Meal Preparation in San Diego | Ellie Coburn",
      description:
        "Meal planning, grocery shopping, and in-home meal preparation in San Diego: weekly family meals, postpartum and freezer meals, and children's lunches.",
    },
    intro: [
      "I provide personalized meal planning, grocery shopping, and in-home meal preparation for individuals and families. Services are arranged around household preferences, schedules, and the number of meals required.",
      "Families may request a single meal preparation visit, recurring weekly assistance, or a more extensive arrangement that includes grocery shopping, kitchen organization, and meal preparation.",
    ],
    sections: [
      {
        type: "list",
        id: "meals",
        heading: "Meal Preparation Services",
        items: [
          "Personalized meal planning",
          "Weekly meal preparation",
          "Family-style cooking",
          "Individual meal portions",
          "Postpartum meal preparation",
          "Freezer meal preparation",
          "Children's lunches",
          "Breakfast and snack preparation",
          "Grocery shopping",
          "Pantry inventory",
          "Food storage and labeling",
          "Kitchen cleanup",
        ],
      },
      {
        type: "feature",
        id: "postpartum-meals",
        heading: "Postpartum Meals",
        photo: "nourishment-feature",
        text: [
          "After a baby arrives, I can prepare breakfasts that are easy to eat with one hand, lunches and snacks ready in the refrigerator, family dinners, and freezer meals for the weeks that follow.",
        ],
      },
    ],
    notes: [
      {
        title: "Prepared in Your Kitchen",
        text: "Meals are prepared in your home, with your equipment, and stored according to your preferences.",
      },
      {
        title: "Groceries",
        text: "Groceries are a household expense, separate from my service fee. We'll agree in advance on how they're purchased.",
      },
      {
        title: "Dietary Scope",
        text: "I cook to your household's preferences. I'm not a dietitian, I don't prepare medical or therapeutic diets, and I can't guarantee allergen-free preparation.",
      },
    ],
    photos: { card: "nourishment-card", opening: "nourishment-opening" },
    faqGroup: "nourishment",
    ctaLabel: "Inquire About Meal Preparation",
    related: ["housekeeping", "postpartum", "family-concierge"],
  },

  {
    slug: "family-concierge",
    number: "06",
    name: "Family Concierge",
    published: true,
    summary: "Errands, family administration, travel preparation, and ongoing household management.",
    highlights: ["Errands and household purchasing", "Calendars and appointments", "Travel preparation and travel care", "Celebrations and hospitality"],
    seo: {
      title: "Family Concierge & Household Management in San Diego | Ellie Coburn",
      description:
        "Family concierge and household management in San Diego: errands, appointment coordination, travel preparation, travel childcare, and help with family events.",
    },
    intro: [
      "I provide personalized household management and family assistance for clients seeking occasional, project-based, or recurring support with the administrative and practical responsibilities of everyday life.",
      "Arrangements may include household errands, appointment coordination, travel preparation, purchasing, organization, and assistance with family events. For clients requiring ongoing support, responsibilities can be established around a consistent weekly schedule.",
    ],
    sections: [
      {
        type: "groups",
        id: "help",
        heading: "Family Concierge Services",
        categories: [
          {
            title: "Personal and Household Errands",
            items: ["Shopping", "Returns and exchanges", "Household supply replenishment", "Gift sourcing and wrapping", "Donation coordination"],
          },
          {
            title: "Family Administration",
            items: [
              "Calendar management",
              "Appointment coordination",
              "Household scheduling",
              "Vendor coordination",
              "Family paperwork organization",
              "School and activity preparation",
            ],
          },
          {
            title: "Travel Preparation",
            items: [
              "Packing and unpacking",
              "Children's travel preparation",
              "Household preparation before departure",
              "Grocery replenishment",
              "Post-travel household organization",
            ],
          },
          {
            title: "Travel Care",
            items: [
              "Childcare during travel",
              "Infant care at accommodations",
              "Family travel assistance",
              "Childcare during destination events",
            ],
          },
          {
            title: "Celebrations and Hospitality",
            items: [
              "Guest preparation",
              "Birthday preparation",
              "Holiday preparation",
              "Gift purchasing and wrapping",
              "Household assistance before and after events",
            ],
          },
        ],
      },
    ],
    notes: [
      {
        title: "Arranged in Advance",
        text: "Responsibilities, purchasing, and travel arrangements are agreed with each family beforehand. I don't access private accounts, make purchases, sign agreements, transport children, or contact anyone on your behalf unless we've arranged it together.",
      },
    ],
    photos: { card: "concierge-card", opening: "concierge-opening" },
    faqGroup: "concierge",
    ctaLabel: "Inquire About Family Concierge Services",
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
    ctaLabel: "Inquire About Birth Support",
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
