# PROFESSIONAL_SCOPE_OF_PRACTICE.md

**Internal document. Never published, linked, or bundled with the site.** It records what
each service covers, what stays outside it, and what still needs verification. It is a
working record for Ellie and for anyone editing the site. It is **not legal advice**.
Every regulatory note below needs review by a qualified California attorney or the
relevant agency before it is relied on.

Established 2026-12-19, when Consultation and End-of-Life & Bereavement Support were
added. Pending items are tracked in
[SERVICE_VERIFICATION_CHECKLIST.md](SERVICE_VERIFICATION_CHECKLIST.md).

---

## 1. How work is classified

Every activity on the site falls into one of these categories. Only the first six are
offered.

| Category | Meaning | Offered? |
|---|---|---|
| Educational guidance | Explaining general, research-informed approaches (child development, routines, Positive Discipline) so parents can decide for themselves | Yes |
| General information | Sharing publicly available information (program lists, published safe sleep guidance, community resources) without interpreting it for an individual case | Yes |
| Practical assistance | Hands-on, nonmedical work in the home: childcare, newborn care within doula scope, meal preparation, laundry | Yes |
| Administrative assistance | Calendars, lists, research, organizing papers the family provides. No signing, no account access without explicit arrangement | Yes |
| Household services | Housekeeping, organization, resets. Deep cleaning by a trusted team of professional cleaners with Ellie onsite | Yes |
| Nonclinical emotional support | The ordinary steadiness of an experienced caregiver. Not counseling, not therapy | Yes, as part of other work only |
| Clinical assessment | Diagnosing or evaluating a medical, developmental, psychological or sleep condition | **Never** |
| Clinical treatment | Medication, medical equipment, wound care, feeding or sleep interventions, therapy of any kind | **Never** |
| Legal work | Wills, trusts, directives, probate, custody, special-education law, immigration, contracts on a client's behalf | **Never** |
| Regulated home care | Nonmedical personal care for a client who cannot perform activities of daily living because of age or disability (see §4) | **Not offered** until verified |
| Funeral directing | Arranging disposition, handling remains, contracting with funeral providers | **Never** |

## 2. Status levels

- **Status A, public.** Described on the site.
- **Status B, unpublished pending verification.** May exist only in this document or in
  configuration with `published: false`. Never in navigation, page copy, form options,
  FAQs, metadata, structured data or client bundles.
- **Status C, never offered.** The absolute exclusions in §5.

`tests/content.test.ts` fails the build if a Status B or C term appears in published
service copy or FAQs.

## 3. Services

Experience statements use only the verified list in EDITORIAL_GUIDELINES.md §2.

### 01 Postpartum (Status A)

- **Description:** daytime and overnight nonclinical postpartum and newborn care, with
  postpartum household assistance.
- **Experience:** Certified Postpartum Doula, DONA International (PCD(DONA)); postpartum
  doula and overnight newborn care;
  nearly a decade of caregiving.
- **Permitted:** direct newborn care, feeding assistance following the family's plan,
  bottle and pump-part care, diapering and soothing, newborn care education, sibling
  care, postpartum meals, laundry, restocking.
- **Needs verification:** none in current copy.
- **Outside scope:** lactation consulting, medical or recovery advice, sleep training,
  guarantees about sleep or feeding, medication.
- **Referrals:** pediatrician, OB/midwife, IBCLC lactation consultant, perinatal mental
  health professional.
- **Regulatory considerations:** doula care is unlicensed in California. Keep it
  nonclinical.
- **Outstanding decisions:** none.

### 02 Infancy & Childhood (not offered since 2026-12-20)

Ellie: "i dont offer it i have decided." The page and its rate are unpublished; the
section below is kept for the record.

- **Description:** private infant and childcare in the family's home.
- **Experience:** private infant and childhood care; ownership and administration of
  early childhood programs; foster parent since 2017 with more than 25 placements, many
  of them infants coming directly from the NICU; Child Development Program Director
  Permit (CTC); current CPR, BLS and First Aid certifications (stated by Ellie,
  2026-12-19).
- **Permitted:** care, play, routines, meals, outings agreed in advance.
- **Needs verification:** transporting children (insurance and vehicle; currently
  "arranged separately"). Certification evidence and renewal dates (checklist).
- **Outside scope:** developmental assessment, behavioral intervention, therapy.
- **Regulatory considerations:** a single in-home caregiver working for one family is
  generally outside child care facility licensing, but direct-hire employment rules
  (household employer, payroll) may apply. Check this.
- **Outstanding decisions:** transportation. NICU-graduate experience is caregiving,
  not nursing: don't offer medical care of infants with ongoing medical needs.

### 03 Housekeeping (Status A)

- **Permitted:** routine housekeeping, laundry and linen care, resets, guest
  preparation (her own work). Deep cleaning by a trusted team of professional cleaners
  with Ellie onsite.
- **Needs verification:** the team's insurance and how they are engaged and paid;
  liability coverage while overseeing them.
- **Regulatory considerations:** housekeeping for a household is not "home care".
  It may become home care if it is provided *to an individual* who cannot perform
  activities of daily living because of age or disability (§4).
- **Outstanding decisions:** deep-clean pricing (pricing.ts).

### 04 Organization (Status A)

- **Permitted:** organizing spaces, wardrobes, papers the family provides; donation
  preparation only with approval. Kitchen and pantry organization moved to Kitchen &
  Pantry (2026-12-19).
- **Outside scope:** discarding or donating without approval; acting for an estate;
  valuing items.
- **Regulatory considerations:** none identified beyond §4.

### 05 Kitchen & Pantry (Status A; "Nourishment" until 2026-12-19)

- **Permitted:** meal planning to the family's stated preferences, in-home meal
  preparation, grocery shopping, and pantry, refrigerator and cabinet organization.
- **Outside scope:** medical or therapeutic diets, allergen-free guarantees, nutrition
  advice for a medical condition, food sold or prepared outside the client's kitchen.
- **Regulatory considerations:** California restricts dietetics and medical nutrition
  therapy to registered dietitians (BPC §2585 and following). BPC §2068 was flagged for
  review as possibly bearing on nutrition advice by unlicensed persons. **Not reviewed:**
  the statute lookup on 2026-12-19 could not reach leginfo.legislature.ca.gov. Current
  copy gives no nutrition advice, which is the conservative position. Preparing food
  only in the client's own kitchen avoids cottage food and retail food rules. Confirm
  this.

### 06 Family Concierge (Status A)

- **Permitted:** errands, returns, purchasing as agreed, calendars, appointment
  coordination, travel preparation, event help, organizing family paperwork.
- **Needs verification:** transport and errands by car (auto insurance for business use);
  purchasing method.
- **Outside scope:** account access, signing, contracting, financial management, hiring
  staff (no employment agency, background checks or recruitment), legal or medical case
  management.
- **Regulatory considerations:** recruiting or placing domestic workers for a fee would be
  an employment agency activity. Not offered.

### 07 Consultation (Status A, added 2026-12-19)

- **Description:** private educational consultations on infant care, early childhood
  development, parent education, nanny and private childcare placement (added
  2026-12-20; advice only: defining needs, job descriptions, where to search, interview
  and trial-day preparation, reference-check guidance; the family searches, interviews,
  hires and employs; no recruiting or presenting candidates, background checks or
  guarantees), childcare and preschool research, home and learning
  environments, family transitions and travel preparation.
- **Experience:** M.Ed. in Early Childhood Education; B.S. in Biocultural Anthropology;
  ownership and administration of an early childhood programs; Positive Discipline parent
  education; RIE, Reggio Emilia and Waldorf-informed approaches; licensed resource parent
  since 2017.
- **Permitted:** educational guidance and general information; written recommendations,
  sample routines, comparison guides, research reports, checklists, reading lists,
  questions for licensed professionals.
- **Formats:** in the family's home and virtually (Ellie, 2026-12-19). Virtual
  consultations are open to families outside San Diego; in-home work stays in San
  Diego. Published in the Consultation FAQ.
- **Needs verification:** pricing structure (short, standard,
  extended, in-home, virtual, written, research, follow-up) has not been set; the site
  says estimates are given in advance.
- **Outside scope:**
  - Medical assessment, feeding diagnosis, reflux, medication, medical equipment,
    car-seat installation, product safety certification.
  - Clinical sleep assessment, sleep-disorder treatment, prescribed schedules,
    night-weaning or feeding-restriction directives, advice against pediatric guidance,
    anything contrary to AAP safe sleep guidance, sleep "results". Ellie is never
    described as a sleep consultant.
  - Developmental, psychological, autism, ADHD, attachment or mental health
    assessment; behavioral intervention, ABA, speech or occupational therapy, special
    education eligibility.
  - Therapy, counseling, or coaching presented as therapy.
  - Admission, licensing or quality guarantees; formal inspection of programs; IEP or
    special education legal advice; recruitment or placement of caregivers; background
    checks.
  - Foster or adoption legal advice, court work, custody, home studies, placement
    assessments, reunification, expert witness work.
  - Medical, vaccination, immigration or legal travel advice.
- **Referrals:** pediatrician, developmental pediatrician, licensed therapists (speech,
  occupational, mental health), school district, IBCLC, foster family agency or county
  social worker, attorney.
- **Regulatory considerations:** BPC §2052 (unlicensed practice of medicine), §2903
  (psychology) and §4980.02 (marriage and family therapy) were flagged. **Not reviewed
  live.** The site keeps every consultation educational and states the scope once.
- **Outstanding decisions:** pricing structure. For families outside California,
  keep consultations strictly educational: other jurisdictions' rules on counseling or
  advice have not been reviewed.

### 08 End-of-Life & Bereavement Support (Status A, added 2026-12-19)

Navigation title "End of Life". Ellie is never described as an end-of-life doula, death
doula, death midwife, grief counselor, or hospice or palliative care professional.

- **Description:** practical, nonmedical support for the *household* during serious
  illness and after a death: household assistance, meal
  preparation, memorial preparation, legacy preservation, organizing belongings at an
  authorized person's direction, resource research, and educational resources for
  parents supporting children through loss.
- **Experience:** caregiving; early childhood education (M.Ed.); biocultural
  anthropology; Certificate in Medical Humanities; licensed resource parent since 2017.
  No end-of-life training is claimed.
- **Permitted:** the lists on the page. All of them serve the family and household.
- **Needs verification:**
  - Whether any service would be provided *directly to the person who is ill* (§4). Until
    that is resolved, the page offers no personal care, companionship or respite.
  - Consent and release forms for interviews, recordings and letters.
  - Written authorization procedure for handling belongings.
- **Outside scope:** direct patient care; hygiene, mobility, feeding or toileting;
  medication; oxygen; prognosis; pronouncing death; aid in dying; hospice or palliative
  care; grief counseling or therapy; wills, trusts, directives, probate, executor or
  fiduciary roles; valuing, selling or distributing property without authorization;
  funeral directing, handling remains, signing funeral contracts; interpreting medical
  records; hospice eligibility; insurance; case management.
- **Referrals:** hospice and palliative care teams, physicians, licensed grief
  counselors and therapists, children's grief organizations, school counselors, estate
  attorneys, funeral homes.
- **Regulatory considerations:** see §4. Also: funeral directing is licensed by the
  Cemetery and Funeral Bureau; estate work belongs to the executor and their attorney.
- **Outstanding decisions:** see Status B below.

### Status B: withheld pending verification

None of these may appear publicly until Ellie confirms training, insurance and the §4
question, and updates this file:

- End-of-life doula or death doula services; vigil support; active dying support
- Adult companionship; overnight adult caregiving; respite care
- Personal care: hygiene, mobility, feeding, toileting; adult home care
- End-of-life planning facilitation; advance directive facilitation
- Specialized grief support
- Services inside hospice facilities
- **Legacy Photography.** Requires an existing professional photography offering, and
  there is none.
- Birth doula services (`birth-support`, `published: false`)

### Personal history

- Ellie's adoptive motherhood, foster history (since 2017, more than 25 placements) and
  NICU-graduate care are published in her About biography and its lists, in her own
  words (2026-12-19). Nowhere else, and never a detail that identifies a child.

## 4. Home care (Health and Safety Code §1796.10 and following)

The Home Care Services Consumer Protection Act regulates **home care organizations** and
**home care aides**. As generally understood, "home care services" means nonmedical
services provided to a client who, because of advanced age or physical or mental
disability, cannot perform activities of daily living. It can include housekeeping,
meal preparation, errands and companionship *for that client*. **Not verified:**
HSC §1796.12, §1796.15 and §1796.17 could not be retrieved on 2026-12-19.

What this means for the site, pending legal review:

- Housekeeping, meals and errands **for a family household** are presented as household
  services, not as care for an individual.
- End-of-life support is written for the family ("for the household", "for family
  members", "other children in the household"). No item is care for the person who is
  ill.
- Before offering any service directly to an adult who needs help because of age,
  illness or disability, confirm whether registration as a home care aide (and
  affiliation with a licensed home care organization, or an exemption) is required.

## 5. Absolute exclusions (Status C)

Medical or clinical care of any kind · medication administration · oxygen · wound care ·
prognosis · pronouncing death · aid in dying · palliative or hospice care ·
psychotherapy or counseling · legal work · wills, trusts, estates, probate · funeral
directing or handling remains · fiduciary roles · employment agency or recruitment ·
background checks · CPR/BLS/first aid claims without evidence.

Not offered (Ellie, 2026-12-20): childcare during travel, including infant care at
accommodations and childcare at destination events. Travel preparation at home
(packing, unpacking, household preparation) and the travel-planning consultation
remain.

## 6. Sources reviewed

- Ellie's integration brief and copywriting briefs (2026-12-19).
- EDITORIAL_GUIDELINES.md §2 (verified credentials).
- California statutes named above: **not reviewed.** The lookup failed because
  leginfo.legislature.ca.gov is outside this environment's network allowlist. The
  summaries above are general understanding only.
- AAP safe sleep guidance is referenced in site copy as the standard; confirm the
  current edition before launch.

*Last revised: 2026-12-19.*
