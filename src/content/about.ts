/**
 * Ellie's biography and background. See CONTENT_GUIDE.md §5 and
 * EDITORIAL_GUIDELINES.md §2 (approved identity and credentials).
 *
 * Rules: publish only credentials Ellie has stated; no current certification claims
 * (CPR, BLS, first aid) until verified; no details about foster placements, her
 * children, former clients or family members; never name or link the early childhood
 * program she owns.
 */
export const about = {
  /** Set in the wordmark style. */
  heading: "Ellie Coburn, M.Ed.",
  /** Ellie's approved biography (revised 2026-12-19). Preserve the wording. */
  bio: [
    "I am a San Diego-based postpartum doula, early childhood educator, and family care professional with nearly a decade of experience supporting children and families across a variety of personal and professional settings.",
    "I hold a master's degree in Early Childhood Education, a bachelor's degree in Biocultural Anthropology, and a Certificate in Medical Humanities. My professional background includes extensive experience in newborn and infant care, foster parenting, private childcare, and the ownership and administration of an early childhood program.",
    "Throughout my career, I have developed a particular interest in whole-family care and the relationship between individual wellbeing, caregiving, and the functioning of the household.",
    "My practice brings together postpartum and childhood care, parent education, private consultation, and practical household services. I also offer individualized assistance to families navigating significant transitions, including serious illness and bereavement.",
    "I approach my work with discretion, attention to detail, and respect for the individual preferences, routines, and values of every household I serve.",
  ],
  ctaLabel: "Education & Professional Experience",
  background: {
    groups: [
      {
        title: "Education",
        items: [
          "Master of Education in Early Childhood Education",
          "Bachelor of Science in Biocultural Anthropology, cum laude",
          "Minor in History",
          "Certificate in Medical Humanities",
          "Additional study in psychology and anthropology",
        ],
      },
      {
        title: "Professional Experience",
        items: [
          "Ownership and administration of an early childhood program",
          "Postpartum doula and overnight newborn care",
          "Private infant and childhood care",
          "Licensed resource parent since 2017",
          "Care across more than 16 foster placements",
        ],
      },
      {
        // What the practice covers. Not qualifications: those are the two lists above.
        title: "Areas of Practice",
        items: [
          "Newborn and infant care",
          "Postpartum family support",
          "Early childhood development",
          "Parent and caregiver education",
          "Developmentally responsive caregiving",
          "Trauma-informed caregiving",
          "Childcare and educational research",
          "Household organization and management",
          "Family transition planning",
          "Legacy preservation",
          "Practical family support during illness and loss",
        ],
      },
      {
        // Training Ellie has stated. Not certifications: don't describe these as
        // certified or current credentials until she confirms them.
        title: "Training & Approaches",
        items: [
          "Postpartum doula training",
          "Birth doula training",
          "Positive Discipline parent education",
          "RIE, Reggio Emilia, and Waldorf-informed approaches",
        ],
      },
    ],
  },
  /** The approved portrait. Shown here; the hero uses only the separate "hero" slot. */
  photos: { portrait: "ellie-portrait" },
};
