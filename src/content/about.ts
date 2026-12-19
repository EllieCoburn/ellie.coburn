/**
 * Ellie's biography and background. See CONTENT_GUIDE.md §5.
 *
 * Rules: no current certification claims (CPR, BLS, first aid) until verified; no
 * details about foster placements, adopted children, former clients or family members;
 * never name or link the early childhood community Ellie directs.
 */
export const about = {
  label: "About",
  headline: "Hi, I'm *Ellie*.",
  /** The first paragraph is set larger as a lead. */
  bio: [
    "I'm a mother, doula, early childhood educator, and private family care professional with a particular interest in the relationship between the wellbeing of children, their caregivers, and the homes they share.",
    "I've spent much of my adult life caring for children and coming alongside the families they belong to. Through my experiences as a foster parent, adoptive mother, educator, and postpartum doula, I've developed a deep appreciation for the extraordinary amount of work that goes into raising a family and maintaining a home.",
    "I love caring for newborns. I also genuinely enjoy organizing a pantry, preparing a week's worth of meals, restoring order to a well-loved playroom, and the particular satisfaction of leaving someone with a freshly cleaned home and an empty laundry basket.",
    "To me, these are all expressions of care.",
    "My work brings together my professional background in childhood development and postpartum support with my appreciation for the practical, often invisible work of family life.",
    "Whether you're welcoming a baby, returning to work, navigating a particularly demanding season, or simply hoping to reclaim a little of your time, I'd love to explore how I might be able to support you.",
  ],
  /** Pulled out and set in the margin when no portrait is available. */
  pullSentence: "To me, these are all expressions of care.",
  ctaLabel: "A little more about my experience",
  background: {
    heading: "A little more about my *background*.",
    lead:
      "Most of what I know about caring for a family I learned by doing it: as a licensed resource parent since 2017, as a mother through adoption, as a postpartum doula, and as the owner and director of an early childhood community here in San Diego. My education gave that experience a framework.",
    groups: [
      {
        title: "Experience",
        items: [
          "Licensed resource parent since 2017, supporting more than 16 foster placements",
          "Mother through adoption",
          "Owner and director of an early childhood community in San Diego",
          "Extensive newborn and infant care",
          "Overnight postpartum support",
          "Families with multiple children",
          "Trauma-informed caregiving",
        ],
      },
      {
        title: "Education & training",
        items: [
          "Master's degree in Early Childhood Education",
          "B.S. in Biocultural Anthropology, minor in History",
          "Certificate in Medical Humanities",
          "Coursework in psychology and anthropology",
          "Birth and postpartum doula training",
        ],
      },
      {
        title: "Approach",
        items: [
          "Developmentally appropriate practice",
          "Familiarity with RIE, Reggio Emilia and Waldorf approaches",
          "A background in Positive Discipline parent education",
        ],
      },
    ],
  },
  photos: { portrait: "ellie-portrait", detail: "ellie-detail" },
};

export const openingStatement = [
  "There is an extraordinary amount of work that goes into caring for a family.",
  "Some of it happens in the middle of the night with a newborn. Some of it happens over a kitchen counter, between loads of laundry, or in the quiet preparation that makes tomorrow a little easier.",
  "I have a deep appreciation for *all of it*.",
];

export const philosophy = {
  heading: "It's all *care*.",
  paragraphs: [
    "I've always been interested in the many ways we care for one another.",
    "There's the care involved in holding a newborn through the quiet hours of the night, and the care involved in making sure there's something warm to eat when the morning comes.",
    "There's care in learning the particular way a child likes to be comforted, in changing the sheets, in sorting through the clothes they've outgrown, and in remembering that their favorite snack needs replenishing.",
    "These are the everyday things that make up a family life. They are also the things I most enjoy being entrusted with.",
  ],
  photo: "philosophy-detail",
};
