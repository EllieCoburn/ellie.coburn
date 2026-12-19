/**
 * Ellie's biography and background. See CONTENT_GUIDE.md §5.
 *
 * Rules: no current certification claims (CPR, BLS, first aid) until verified; no
 * details about foster placements, adopted children, former clients or family members;
 * never name or link the early childhood community Ellie directs.
 */
export const about = {
  headline: "Hi, I'm Ellie.",
  /** Ellie's own draft (redesign brief, 2026-12), lightly edited. The first paragraph is set larger. */
  bio: [
    "I'm a mother, postpartum doula, and early childhood educator based in San Diego.",
    "I've spent nearly a decade caring for children and supporting families: as a foster parent, as a private caregiver, and as the owner of an early childhood program. I hold a master's degree in early childhood education, and I have a particular affinity for newborns and infants.",
    "I also enjoy the work of keeping a home. Organizing, cooking, cleaning, and taking care of the practical side of family life are all things I find satisfying.",
    "My services bring these together, so you can ask for the kind of help you actually need.",
  ],
  /** Short facts beside the biography. Each one is stated elsewhere in Ellie's own copy. */
  facts: [
    { label: "Education", value: "Master's degree in early childhood education" },
    { label: "Postpartum", value: "Postpartum doula (nonclinical)" },
    { label: "Foster care", value: "Licensed resource parent since 2017" },
    { label: "Based in", value: "San Diego, California" },
  ],
  ctaLabel: "Experience and qualifications",
  background: {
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
        title: "Education and training",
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
  /**
   * The approved portrait leads the homepage hero. About shows `atWork` only when a
   * different approved photograph exists, so the same image never appears twice.
   */
  photos: { portrait: "ellie-portrait", atWork: "ellie-at-work" },
};
