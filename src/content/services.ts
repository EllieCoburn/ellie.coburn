/**
 * The eight services (and one unpublished service). Equal in standing, always in this order.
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
    related: ["kitchen-pantry", "housekeeping", "infancy-childhood"],
  },

  {
    slug: "infancy-childhood",
    number: "02",
    name: "Infancy & Childhood",
    published: true,
    summary: "Private childcare for infants and children, occasional or recurring, including evenings, weekends, and overnights.",
    highlights: ["Newborn and infant care", "Toddlers through school age", "Evening, weekend, and overnight care", "Travel and event childcare"],
    seo: {
      title: "Private Infant Care & Childcare in San Diego | Ellie Coburn, M.Ed., PCD(DONA)",
      description:
        "Private infant care and childcare in San Diego from an early childhood educator with an M.Ed.: occasional, recurring, evening, weekend, and overnight care.",
    },
    intro: [
      "I provide individualized childcare for infants and children, drawing on nearly a decade of caregiving experience and a master's degree in Early Childhood Education.",
      "My experience spans private childcare, foster parenting, newborn care, and the ownership and administration of early childhood programs. I have a particular interest in infancy and early development.",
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
    related: ["postpartum", "consultation", "organization"],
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
    related: ["organization", "kitchen-pantry", "family-concierge"],
  },

  {
    slug: "organization",
    number: "04",
    name: "Organization",
    title: "Home Organization",
    published: true,
    summary: "Home organization for closets, nurseries, playrooms, and entire homes.",
    highlights: ["Whole-home organization", "Nurseries and children's spaces", "Wardrobes and linen closets", "Moves and household transitions"],
    seo: {
      title: "Home Organization in San Diego | Ellie Coburn",
      description:
        "Home organization in San Diego for nurseries, playrooms, wardrobes, and linen closets, plus whole-home systems, packing, and unpacking for moves.",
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
            // Kitchen and pantry organization moved to Kitchen & Pantry (Ellie, 2026-12-19).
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
    slug: "kitchen-pantry",
    number: "05",
    name: "Kitchen & Pantry",
    subtitle: "Meal Planning & In-Home Preparation",
    published: true,
    summary: "Meal planning, grocery shopping, in-home meal preparation, and kitchen and pantry organization for individuals and families.",
    highlights: ["Weekly meal preparation", "Postpartum and freezer meals", "Pantry and refrigerator organization", "Grocery shopping"],
    seo: {
      title: "Meal Preparation & Pantry Organization in San Diego | Ellie Coburn",
      description:
        "Meal planning, grocery shopping, and in-home meal preparation in San Diego, plus pantry, refrigerator, and cabinet organization for individuals and families.",
    },
    intro: [
      "I provide personalized meal planning, grocery shopping, and in-home meal preparation for individuals and families. Services are arranged around household preferences, schedules, and the number of meals required.",
      "Families may request a single meal preparation visit, recurring weekly assistance, or a more extensive arrangement that includes grocery shopping, kitchen organization, and meal preparation.",
    ],
    sections: [
      {
        type: "groups",
        id: "kitchen-and-pantry-services",
        heading: "Kitchen & Pantry Services",
        categories: [
          {
            title: "Meal Preparation",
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
              "Kitchen cleanup",
            ],
          },
          {
            // Moved from Organization (Ellie, 2026-12-19).
            title: "Kitchen and Pantry Organization",
            items: [
              "Pantry organization",
              "Refrigerator organization",
              "Cabinet organization",
              "Pantry and food inventory",
              "Food storage and labeling",
              "Supply replenishment systems",
            ],
          },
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
        title: "Groceries and Supplies",
        text: "Groceries, containers, and organizing products are household expenses, separate from my service fee. We'll agree in advance on what's purchased and how. Nothing is discarded without your approval.",
      },
      {
        title: "Dietary Scope",
        text: "I cook to your household's preferences. I'm not a dietitian, I don't prepare medical or therapeutic diets, and I can't guarantee allergen-free preparation.",
      },
    ],
    photos: { card: "nourishment-card", opening: "nourishment-opening" },
    faqGroup: "kitchen-pantry",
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
    related: ["organization", "housekeeping", "end-of-life-bereavement"],
  },

  {
    slug: "consultation",
    number: "07",
    name: "Consultation",
    title: "Private Family Consultation & Parent Education",
    published: true,
    summary:
      "Private educational consultations for parents and caregivers seeking guidance on infant care, early childhood development, childcare selection, and family organization.",
    highlights: [
      "Newborn preparation",
      "Infant sleep and daily routines",
      "Childcare and preschool research",
      "Written recommendations and resources",
    ],
    seo: {
      title: "Private Family Consultation & Parent Education in San Diego | Ellie Coburn",
      description:
        "Educational consultations with Ellie Coburn, M.Ed., PCD(DONA), on infant care, early childhood development, childcare selection, and family organization.",
    },
    // Ellie's wording (2026-12-19). She offers consultations in the home and virtually
    // (confirmed 2026-12-19; answered in the FAQ). Virtual consultations are open to
    // families outside San Diego; in-home work stays within San Diego.
    intro: [
      "I offer private consultations to parents and caregivers seeking individualized guidance in areas of infant care, early childhood development, parenting, and household management.",
      "My approach is informed by a master's degree in Early Childhood Education, a bachelor's degree in Biocultural Anthropology, and nearly a decade of experience supporting children and families across a variety of personal and professional settings.",
      "Consultations provide an opportunity to discuss specific questions, explore practical approaches, and develop recommendations that reflect the circumstances and preferences of your household.",
      "Depending on the nature of your inquiry, consultations may include a review of existing routines, discussion of developmentally appropriate expectations, recommendations for the home environment, or a personalized collection of educational resources.",
    ],
    sections: [
      {
        type: "groups",
        id: "infancy-and-early-childhood",
        heading: "Infancy and Early Childhood",
        categories: [
          {
            title: "Newborn Preparation",
            description:
              "Private preparation sessions for expectant parents seeking practical guidance before welcoming a new baby. Consultations can address newborn care, household preparation, infant equipment, and the organization of postpartum support.",
            items: [
              "Newborn care education",
              "Diapering and everyday infant care",
              "Understanding common infant cues",
              "General soothing strategies",
              "Nursery preparation",
              "Baby registry reviews",
              "Infant clothing and supply planning",
              "Feeding equipment organization",
              "Postpartum household preparation",
              "General safe sleep education",
              "Preparing older siblings",
              "Coordination of practical family support",
              "Planning household responsibilities",
            ],
          },
          {
            title: "Infant Sleep & Daily Routines",
            description:
              "Educational consultations addressing infant sleep patterns, daily routines, developmental transitions, and responsive approaches to settling. Families may also request assistance reviewing their existing routines and organizing a practical daily schedule. Consultations can include sample daily routines, educational resources, household scheduling recommendations, general caregiver instructions, and questions to discuss with your pediatrician.",
            items: [
              "General age-related sleep expectations",
              "Developmental changes in infant sleep",
              "Nap transitions",
              "Morning and evening routines",
              "Responsive settling",
              "General safe sleep education",
              "Sleep environment organization",
              "Infant care scheduling",
              "Caregiver consistency",
              "Practical overnight responsibilities",
              "Coordination of parental rest",
            ],
          },
          {
            title: "Early Childhood Development",
            description:
              "I provide educational consultation for parents seeking a greater understanding of their child's development and practical approaches to everyday caregiving, communication, play, and independence.",
            items: [
              "General developmental milestones",
              "Age-appropriate expectations",
              "Developmentally appropriate play",
              "Supporting emerging independence",
              "Responsive caregiving",
              "Everyday communication",
              "Predictable routines",
              "Transitions between activities",
              "Opportunities for emotional development",
              "General parent education",
              "Toilet learning",
              "Pacifier transitions",
              "Sibling relationships",
              "Preparing for preschool",
              "Preparing for kindergarten",
              "Separation and caregiver transitions",
            ],
          },
        ],
      },
      {
        type: "groups",
        id: "parenting-and-family-planning",
        heading: "Parenting, Childcare, and the Home",
        categories: [
          {
            title: "Parent Education",
            description:
              "Individual consultations for parents and caregivers interested in developmentally appropriate approaches to communication, boundaries, independence, and everyday family routines.",
            items: [
              "Positive Discipline principles",
              "Respectful communication",
              "Establishing age-appropriate expectations",
              "Supporting transitions",
              "Family routines",
              "Preparing for new siblings",
              "Caregiver consistency",
              "General emotional literacy",
              "Opportunities for independent play",
              "Practical approaches to everyday parenting situations",
              "Developmentally appropriate household responsibilities",
            ],
          },
          {
            title: "Childcare & Educational Placement",
            description:
              "I provide individualized research and consultation to families evaluating childcare, preschool, and early educational programs. Recommendations take into consideration the child's age, family priorities, preferred educational philosophy, schedule, location, and anticipated investment.",
            items: [
              "Individualized childcare research",
              "Preschool and early education research",
              "Montessori program comparisons",
              "Reggio Emilia program comparisons",
              "Waldorf-informed program comparisons",
              "Educational philosophy discussions",
              "Childcare program comparison",
              "Tuition and fee research",
              "Application and waitlist planning",
              "Tour preparation",
              "Caregiver interview preparation",
              "Transition planning",
              "Personalized resource guides",
              "Written program recommendations",
            ],
          },
          {
            title: "Home & Learning Environments",
            description:
              "Consultations focused on the organization of children's spaces and the development of practical home environments that encourage accessibility, independence, play, and participation in everyday family life.",
            items: [
              "Nursery planning",
              "Playroom organization",
              "Developmentally appropriate toy selection",
              "Toy rotation systems",
              "Book selection and organization",
              "Children's wardrobe accessibility",
              "Art and learning materials",
              "Functional storage",
              "Home routines",
              "Child-accessible household systems",
              "Age-appropriate opportunities for independence",
              "Household organization for families with multiple children",
            ],
          },
        ],
      },
      {
        type: "groups",
        id: "transitions-and-travel",
        heading: "Transitions and Travel",
        categories: [
          {
            title: "Family Transitions",
            description:
              "Practical consultation for families preparing for significant changes in their household, caregiving arrangements, or daily responsibilities.",
            items: [
              "Preparing for a new baby",
              "Transitioning from one child to multiple children",
              "Returning to work following parental leave",
              "Establishing new childcare arrangements",
              "Introducing a private caregiver",
              "Transitioning into preschool",
              "Moving households",
              "Establishing new family routines",
              "Practical preparation for foster placements",
              "Adoptive family household preparation",
              "Preparing for a family member's absence",
              "Maintaining children's routines during family transitions",
            ],
          },
          {
            title: "Travel Preparation",
            description:
              "Individualized planning for families traveling with infants and young children, including equipment preparation, packing, scheduling, and destination-specific logistical considerations.",
            items: [
              "Personalized packing lists",
              "Infant supply planning",
              "Equipment research",
              "Accommodation preparation",
              "Travel organization",
              "Clothing and laundry planning",
              "Feeding supply logistics",
              "Daily routine preparation",
              "Travel documentation checklists",
              "Family-specific written resource guides",
            ],
          },
        ],
      },
      {
        type: "feature",
        id: "consultation-resources",
        heading: "Consultation Resources",
        text: [
          "Depending on the scope of your consultation, I can prepare individualized written recommendations, practical schedules, educational resources, comparison guides, or household planning materials for your continued reference.",
        ],
        items: [
          "Written educational recommendations",
          "Sample daily routines",
          "Household schedules",
          "Childcare comparison guides",
          "Program research reports",
          "Nursery preparation checklists",
          "Personalized travel packing guides",
          "Household organization plans",
          "Recommended reading and educational resources",
          "Questions to discuss with licensed professionals",
        ],
        note: "Written materials are educational, and are prepared when they're part of the consultation we arrange.",
      },
    ],
    notes: [
      {
        title: "Educational Consultation",
        // Ellie's scope statement (2026-12-19). State it once, here.
        text: "My consultations are educational and informational in nature. They do not include medical diagnosis, psychological assessment, psychotherapy, or clinical treatment. When a concern falls outside my professional scope, I encourage families to seek guidance from an appropriately qualified professional.",
      },
      {
        title: "Sleep and Routines",
        text: "Sleep consultations are educational. I don't assess or treat sleep problems, prescribe schedules or feeding changes, or guarantee results. Safe sleep education follows the American Academy of Pediatrics' published guidance, and questions about your baby's health belong with your pediatrician.",
      },
      {
        title: "Program Research",
        text: "Program research draws on publicly available information and what programs share with families. It isn't an inspection, and I can't guarantee admission, availability, licensing status, or quality. I don't provide legal or special education advice.",
      },
    ],
    photos: { card: "consultation-card", opening: "consultation-opening" },
    faqGroup: "consultation",
    ctaLabel: "Inquire About a Consultation",
    investmentText:
      "Consultations are available individually, with additional research, written recommendations, and in-home services arranged according to the scope of your inquiry. I provide an estimate in advance of our appointment.",
    related: ["infancy-childhood", "postpartum", "organization"],
  },

  {
    slug: "end-of-life-bereavement",
    number: "08",
    name: "End-of-Life & Bereavement Support",
    navName: "End of Life",
    published: true,
    summary:
      "Practical family assistance, legacy preservation, and household support during serious illness and following the loss of a loved one.",
    highlights: [
      "Household support during illness",
      "Legacy preservation",
      "Supporting children through loss",
      "Household assistance after a loss",
    ],
    seo: {
      title: "End-of-Life & Bereavement Family Support in San Diego | Ellie Coburn",
      description:
        "Practical household assistance, legacy preservation, childcare, and family support during serious illness and bereavement in San Diego.",
    },
    // Ellie's wording (2026-12-19). Practical and nonmedical only: never describe Ellie
    // as an end-of-life or death doula, a grief counselor, or a hospice or palliative
    // care professional (PROFESSIONAL_SCOPE_OF_PRACTICE.md).
    intro: [
      "I offer practical, nonmedical support to families navigating serious illness, the anticipated death of a loved one, and the period following a loss.",
      "My background in caregiving, early childhood education, biocultural anthropology, and medical humanities informs my interest in the ways illness and bereavement affect individuals, children, and the broader household.",
      "Services may include household assistance, family organization, legacy preservation, childcare, and educational resources for parents supporting children through loss.",
      "The responsibilities of maintaining a household often continue throughout periods of illness and bereavement. My role is to assist with the practical responsibilities families would prefer to delegate, with discretion and respect for their personal, cultural, and spiritual preferences.",
    ],
    sections: [
      {
        type: "groups",
        id: "household-and-family-support",
        heading: "Household and Family Support",
        categories: [
          {
            title: "Family Support During Serious Illness",
            description:
              "Practical assistance for families managing the additional household and administrative responsibilities that can accompany a loved one's serious illness.",
            items: [
              "Family calendar organization",
              "Household scheduling",
              "Visitor coordination",
              "Organization of family assistance",
              "Grocery shopping for the household",
              "Meal preparation for family members",
              "Household errands",
              "Childcare for other children in the household",
              "School and activity preparation",
              "Guest room preparation",
              "Household organization",
              "Laundry for the household",
              "Preparation of questions for healthcare appointments",
              "Organization of family-provided information",
            ],
          },
          {
            title: "Memorial & Family Preparation",
            description:
              "Practical assistance with the personal and household arrangements surrounding a memorial gathering or celebration of life.",
            items: [
              "Organizing family photographs",
              "Preparing memorial slideshows",
              "Collecting written memories",
              "Assisting with personal tributes",
              "Creating keepsake materials",
              "Guest preparation",
              "Household hospitality",
              "Family scheduling",
              "Childcare during gatherings",
              "Meal coordination",
              "Organizing correspondence",
              "Preparing acknowledgment cards",
              "Post-gathering household assistance",
            ],
          },
          {
            title: "Post-Loss Household Support",
            description:
              "Following the death of a loved one, families may benefit from assistance with the ongoing responsibilities of maintaining a household. Support can be arranged for individual visits or on a recurring basis, according to the family's priorities.",
            items: [
              "Household cleaning",
              "Laundry and linen care",
              "Grocery shopping",
              "Meal preparation",
              "Guest preparation",
              "Childcare",
              "School and activity preparation",
              "Household administration",
              "Errands",
              "Organization of delivered meals and gifts",
              "Correspondence assistance",
              "Returning the home to its usual arrangement following gatherings",
              "Practical assistance reestablishing household routines",
            ],
          },
        ],
      },
      {
        type: "feature",
        id: "supporting-children-through-loss",
        heading: "Supporting Children Through Loss",
        text: [
          "My background in early childhood education informs my work with parents preparing to discuss serious illness and death with their children.",
          "I offer educational resources and practical guidance for parents seeking developmentally appropriate ways to communicate with children, prepare them for changes within the family, and maintain familiar routines throughout a period of loss.",
        ],
        items: [
          "General developmental understandings of death",
          "Age-appropriate language",
          "Preparing children for changes in a family member's appearance or routine",
          "Preparing children for a hospital or hospice visit",
          "Discussing funeral and memorial participation",
          "Maintaining familiar routines",
          "Children's literature about death and loss",
          "Memory preservation activities",
          "Sibling support",
          "Communication between home and school",
          "Questions to discuss with school personnel",
          "Identifying appropriate professional and community resources",
        ],
        note: "This guidance is offered to parents and caregivers. It is educational, and it isn't therapy or counseling for children or adults.",
      },
      {
        type: "groups",
        id: "preservation-and-organization",
        heading: "Preservation, Belongings, and Resources",
        categories: [
          {
            title: "Legacy Preservation",
            description:
              "I assist individuals and families with preserving personal histories, photographs, correspondence, and meaningful family traditions. Projects can be developed around the preferences of the individual and the materials the family wishes to preserve.",
            // "Legacy photography" is withheld: there is no professional photography
            // offering to attach it to (PROFESSIONAL_SCOPE_OF_PRACTICE.md, Status B).
            items: [
              "Personal history interviews",
              "Oral history documentation",
              "Family storytelling projects",
              "Personal letters",
              "Letters to children and grandchildren",
              "Recipe preservation",
              "Family tradition documentation",
              "Photograph organization",
              "Digital photograph archiving",
              "Memory books",
              "Personalized family albums",
              "Audio and video recordings",
              "Childhood memory boxes",
              "Legacy project planning",
            ],
          },
          {
            title: "Personal Belongings & Organization",
            description:
              "I provide practical assistance with organizing, documenting, and preserving personal belongings following a loss. This work is undertaken at the family's preferred pace and according to explicit instructions regarding the handling of individual possessions.",
            items: [
              "Clothing organization",
              "Photograph organization",
              "Personal correspondence organization",
              "Keepsake preservation",
              "Nonfinancial item inventories",
              "Packing and labeling",
              "Preparation of belongings for authorized distribution",
              "Household organization following a loss",
            ],
          },
          {
            title: "Resources & Referrals",
            description:
              "I can assist families in identifying relevant community resources, organizing information, and preparing questions for healthcare, hospice, bereavement, and other professional service providers.",
            items: [
              "Researching publicly available resources",
              "Compiling contact information for service providers",
              "Preparing questions for professional appointments",
              "Identifying local bereavement organizations",
              "Identifying parent education resources",
              "Identifying children's grief organizations",
              "Organizing family-provided documents",
              "Creating family contact lists",
            ],
          },
        ],
      },
    ],
    notes: [
      {
        title: "Practical and Nonmedical",
        // Ellie's scope statement (2026-12-19). State it once, here.
        text: "My services are practical, educational, and nonmedical. I do not provide hospice care, clinical treatment, grief counseling, or legal services. Families should continue to direct medical and clinical concerns to their established healthcare providers.",
      },
      {
        title: "Personal Belongings",
        text: "Belongings are handled only at the direction of the person legally authorized to make those decisions, and nothing is discarded, donated, or distributed without that direction. I don't appraise or sell property, or act in any estate, executor, or financial role.",
      },
      {
        title: "Legacy Projects",
        text: "Interviews, recordings, and letters are undertaken only with the consent of the person whose story is being preserved. I don't prepare wills, directives, or other legal documents.",
      },
    ],
    photos: { card: "end-of-life-card", opening: "end-of-life-opening" },
    faqGroup: "end-of-life",
    ctaLabel: "Inquire About Support",
    investmentText:
      "Services are arranged individually according to the type of assistance requested, anticipated frequency, and scope of work. I provide a written estimate in advance so that families have a clear understanding of the proposed arrangement.",
    related: ["family-concierge", "housekeeping", "kitchen-pantry"],
  },

  {
    // Kept for the future. Not routed, linked, indexed or described anywhere while
    // `published` is false.
    slug: "birth-support",
    number: "99",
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
