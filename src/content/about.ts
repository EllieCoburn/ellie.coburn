/**
 * Ellie's biography and background. See CONTENT_GUIDE.md §5 and
 * EDITORIAL_GUIDELINES.md §2 (approved identity and credentials).
 *
 * Everything here is Ellie's own wording and her own statement of her credentials
 * (2026-12-19). Rules: publish only credentials Ellie has stated; keep certification
 * evidence and expiry dates in SERVICE_VERIFICATION_CHECKLIST.md; never identify a
 * foster placement, her children, former clients or family members; never name or
 * link the early childhood programs she owns.
 */
export const about = {
  /** Set in the wordmark style. */
  heading: "Ellie Coburn, M.Ed., PCD(DONA)",
  /** Ellie's own biography (her wording, revised 2026-12-19). Preserve it exactly. */
  bio: [
    "I am a DONA International Certified Postpartum Doula, early childhood educator, and family care professional based in San Diego, with nearly a decade of experience supporting children and families.",
    "I hold a master's degree in Early Childhood Education, a bachelor's degree in Biocultural Anthropology, and a Certificate in Medical Humanities. I also hold a Child Development Program Director Permit through the California Commission on Teacher Credentialing and maintain current certifications in CPR, Basic Life Support, and First Aid.",
    "My professional background encompasses newborn and infant care, private childcare, household management, and the ownership and administration of successful early childhood programs.",
    "Since becoming a foster parent in 2017, I have welcomed more than 25 placements into my home, many of whom were infants coming directly from the Neonatal Intensive Care Unit (NICU). These experiences, alongside my own journey through adoptive motherhood, have profoundly shaped my understanding of child development, responsive caregiving, and the importance of individualized family support.",
    "Throughout my career, I have developed a particular interest in whole-family care and the relationship between individual wellbeing, caregiving, and the home environment.",
    "While I have found tremendous fulfillment in developing and leading programs that serve families on a larger scale, the work I feel most called to has always been working directly with families in their homes. I particularly value the relationships that develop through this work and the opportunity to provide a level of personal attention and continuity that is unique to private practice.",
    "My practice brings together my professional expertise and personal passion for caregiving through postpartum support, private childcare, parent education, consultation, and household management. I also provide practical assistance to families navigating significant life transitions, including serious illness and bereavement.",
    "I approach my work with discretion, attention to detail, and a profound respect for the trust involved in welcoming someone into your home and family life.",
  ],
  ctaLabel: "Education & Professional Qualifications",
  background: {
    groups: [
      {
        title: "Academic Background",
        items: [
          "Master of Education in Early Childhood Education, magna cum laude",
          "Bachelor of Science in Biocultural Anthropology, cum laude",
          "Minor in History",
          "Certificate in Medical Humanities",
          "Associate degrees in Psychology, Anthropology, and Political Science",
        ],
      },
      {
        // Stated by Ellie (2026-12-19). Keep copies and renewal dates on file
        // (SERVICE_VERIFICATION_CHECKLIST.md); remove an item if it lapses.
        title: "Credentials & Certifications",
        items: [
          "Certified Postpartum Doula \u2014 DONA International",
          "Child Development Program Director Permit \u2014 California Commission on Teacher Credentialing",
          "Basic Life Support (BLS) Certification",
          "Cardiopulmonary Resuscitation (CPR) Certification",
          "First Aid Certification",
        ],
      },
      {
        title: "Professional & Caregiving Experience",
        items: [
          "Ownership and administration of successful early childhood programs",
          "Private nanny and household support experience serving high-profile and high-net-worth families",
          "Extensive newborn, infant, and overnight postpartum care",
          "Private childcare and individualized family assistance",
          "Foster parent since 2017, with more than 25 placements",
          "Extensive experience caring for infants following discharge from the Neonatal Intensive Care Unit (NICU)",
          "Experience supporting children with complex developmental and behavioral needs",
          "Firsthand experience navigating foster care, adoption, and family transitions",
        ],
      },
      {
        title: "Specialized Training & Approaches",
        items: [
          "Birth doula training",
          "Positive Discipline parent education",
          "California mandated reporter training",
          "Trauma-informed caregiving",
          "Developmentally appropriate practice",
          "Responsive infant caregiving",
          "RIE, Reggio Emilia, and Waldorf-informed approaches",
        ],
      },
    ],
  },
  /** The approved portrait. Shown here; the hero uses only the separate "hero" slot. */
  /**
   * Beneath the family photographs on /about only. Ellie's own wording (2026-12-20),
   * in the third person by her choice. Preserve it exactly, and don't repeat these
   * family details anywhere else on the site.
   */
  personal: [
    "Ellie lives in central San Diego with her beautiful wife and their nine-year-old son and eight-year-old daughter. Together, they are avid campers, lovers of national parks, and enthusiastic explorers of the natural world.",
    "A storyteller at heart, Ellie is a writer, a novice painter, and an avid reader and collector of books. Deeply egalitarian in her worldview, she is an outspoken advocate for human rights, systemic reform, and the collective responsibility of caring for one another.",
    "Outside of her professional and family life, Ellie continues to pursue postgraduate research at the intersection of biocultural anthropology, human development, and the social and cultural dimensions of care.",
  ],
  photos: {
    portrait: "ellie-portrait",
    /** /about only, in this order (photography.ts). */
    family: ["family-1", "family-2", "family-3", "family-4", "family-5", "family-6", "family-7"],
  },
};
