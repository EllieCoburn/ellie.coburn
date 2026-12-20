# WEBSITE_COPY_AUDIT.md: professional copy revision, 2026-12-19

A record of the editorial revision made from Ellie's copywriting and positioning brief.
The standard it applies is [EDITORIAL_GUIDELINES.md](EDITORIAL_GUIDELINES.md).

## 1. Where public copy lives

All public copy lives in `src/content/*`, apart from a short list of labels in
components (listed in §2). There is no CMS and no other copy source.

| File | Copy it holds |
|---|---|
| `site.ts` | Name, descriptor, signature, professional identity (structured data), service-area line |
| `home.ts` | Hero, homepage section introductions, How It Works, inquiry page, confirmation page |
| `about.ts` | About heading, biography, Education & Professional Experience |
| `services.ts` | All six service pages: titles, summaries, highlights, introductions, sections, scope notes, CTAs, SEO |
| `faq.ts` | All questions and answers (homepage and service pages) |
| `pricing.ts` | Investment summaries and Investment page copy |
| `availability.ts` | Availability line |
| `legal.ts` | Privacy and Terms |
| `seo.ts` | Titles and descriptions for non-service pages |
| `photography.ts` | Alt text and slot briefs |
| `testimonials.ts` | Kind Words (empty) |
| `src/lib/email.ts` | Notification and acknowledgment emails |
| `src/lib/inquiry.ts` | Validation messages |

## 2. Pages and components reviewed

**Routes:** `/`, `/about`, `/services`, the eight `/services/*` pages, `/investment`, `/questions`, `/inquire`, `/thank-you`,
`/privacy`, `/terms`, 404.

**Components:**
- Hero, ServiceCollection, AboutEllie, Arrangements, Questions/KindWords, HowItWorks.
- RateSummary, service page sections, scope notes and related services.
- SiteHeader: desktop nav, Services submenu, mobile menu.
- SiteFooter, AvailabilityNotice, FaqList.
- InquiryForm: all steps, conditional fields, error summary, status messages.
- Thank-you page, not-found page, LegalPage.
- Structured data, the sitemap, and both email templates.

**Labels hardcoded in components (reviewed and revised):**
- Service page: "Scope of Service", "Questions", "Availability and Inquiries",
  "Related Services", "All Services", "View Details", "What's Included".
- Header and mobile menu: About, Services, Investment, "Inquire"; submenu "All Services" ("Ways to Work Together" removed, 2026-12-20).
- Footer column links.
- Form step titles, field labels and status messages.

## 3. About section (rebuilt)

| Before | After |
|---|---|
| Heading "Hi, I'm Ellie." | "Ellie Coburn, M.Ed." in the wordmark style |
| Credentials table (Education / Postpartum / Foster care / Based in), including "Postpartum doula (nonclinical)" | Removed. The nonclinical scope is stated in the postpartum scope notes, FAQ and Terms |
| Four-paragraph casual biography ("I also enjoy the work of keeping a home… things I find satisfying", "so you can ask for the kind of help you actually need") | Ellie's approved five-paragraph biography, verbatim |
| Disclosure "Experience and qualifications" (Experience / Education and training / Approach) | "Education & Professional Experience": Education, Professional Experience, Areas of Practice, Training & Approaches |
| Portrait used in the homepage hero; About had no photograph | Portrait moved to About (left column, sticky on desktop); the hero now shows a short introduction instead, so the photograph appears once |
| "Mother through adoption" in the background list | Removed: private family information |

## 4. Significant before-and-after examples

**Homepage**

| Before | After |
|---|---|
| "Postpartum care, private childcare, and personalized household support throughout San Diego." | "Postpartum care, private childcare, and professional household services for families throughout San Diego." |
| Buttons "Explore services" / "Get in touch" | "Explore Services" / "Contact Ellie" |
| "Book one kind of help, or combine several into a single arrangement." | "Each service can be booked on its own or combined with others in a single arrangement." |
| "Combinations families ask for often. Each one is adjusted to your household." | "Frequently requested combinations of services. Each is adapted to the size of your home, your schedule, and your priorities." |
| "We talk it through" / "You get an estimate" | "Initial Conversation" / "Estimate" |

**Postpartum**

| Before | After |
|---|---|
| "Each visit is shaped around what you need that day. Some days that means caring for your baby while you sleep or shower…" | Ellie's introduction: "…My approach is informed by extensive experience in newborn care, early childhood development, and the practical needs of recovering parents and their households." |
| "Around the house" | "Postpartum Household Assistance" |
| "How overnight care works: Before our first night, we agree on how feeds will work…" | "Planning Overnight Care" with Ellie's wording |

**Infancy & Childhood**

| Before | After |
|---|---|
| "My background is in early childhood education, and I have a particular affinity for infants." | Ellie's introduction citing nearly a decade of caregiving and the M.Ed. |
| "My training includes RIE, Reggio Emilia and Waldorf approaches." | "My practice is informed by RIE, Reggio Emilia, and Waldorf approaches." (Corrected: "training" overstated it) |
| "Care I offer", "How I work with children" | "Childcare Services", "My Approach" plus "In Practice" |

**Housekeeping**

| Before | After |
|---|---|
| "I offer routine housekeeping, laundry and linen care…" | "I provide residential housekeeping services ranging from routine household maintenance and laundry to comprehensive deep cleaning…" |
| "This is work I do myself." | "I provide these services personally." |
| "Getting the house back in order after a busy week…" | Ellie's household reset description |
| Deep cleaning: "can also assist with organization…" and the previous nine items | "can simultaneously assist with home organization…" and the brief's nine items |
| "Add-on tasks" | "Additional Tasks" |

**Organization**

| Before | After |
|---|---|
| Title "Organization"; "I organize the spaces families use most…" | Title "Home Organization"; Ellie's two paragraphs |
| Six categories in casual terms ("Outgrown children's clothing", "Restocking lists") | Six categories in the brief's terminology |

**Nourishment**

| Before | After |
|---|---|
| "I prepare meals in your kitchen, planned around how your household likes to eat…" | Subtitle "Meal Planning & In-Home Preparation" and Ellie's two paragraphs |
| "Meals after a new baby" | "Postpartum Meals" |

**Family Concierge**

| Before | After |
|---|---|
| "Family concierge covers the errands, scheduling and preparation that keep a household running…" | Ellie's introduction on household management and family assistance |
| "What I can take on" | "Family Concierge Services" |

**Arrangements:** all ten descriptions replaced with Ellie's approved wording.

**FAQ:** every answer rewritten to answer directly. "Of course." removed. "Do I need
to have a baby…" became "Do I need to have a newborn to request services?" The deep-clean
answer now begins "Yes. I work alongside a trusted team of professional cleaners…"

**Inquiry**
- Heading "Get in touch" became "Service Inquiries", with Ellie's supporting line.
- Submit "Send my inquiry" became "Send Inquiry".
- Confirmation became "Thank you for your inquiry." with Ellie's body text.
- Labels: "How can I help?" → "Services of interest", "About you" → "Contact
  information", "What would feel most helpful to you right now?" → "Additional
  information", plus nine other conditional labels.

**Email:** acknowledgment subject "Thank you for your inquiry", Ellie's body text,
signature with "San Diego, California". Notification labels aligned with the form.

**Investment (revised again 2026-12-19, pricing presentation brief):**
- "Service Rates" / "Rates" became "Investment" in navigation, footer, headings and
  metadata.
- The prepaid comparison table, discount percentages, package totals, effective hourly
  rates and "You save" figures were removed from public display. The figures stay in
  `pricing.ts` for proposals.
- "Prepaid Support Blocks" became "Extended Care Arrangements": prepaid arrangements of
  20 hours or more at preferential pricing (Ellie: "don't set a limit").
- Service pages label rates by service ("Daytime Postpartum Care").
- New FAQs: "How is pricing determined?", "Do you offer packages for ongoing support?";
  "Can I combine different services?" uses Ellie's wording.
- Inquiry form: "Prepaid arrangement (20 hours or more)" added as a frequency option
  (optional).
- CTAs "Request a Proposal" (Investment page), "Inquire About Services" (homepage),
  "View Investment Details".

## 5. Removed or consolidated

- About: the credentials table, "Mother through adoption", and the casual third and
  fourth biography paragraphs.
- Hero: reuse of the portrait.
- Housekeeping: "This is work I do myself" (rephrased); "Getting the house back in
  order".
- Family Concierge: the "Weekly help" category, now covered by the introduction's
  consistent-weekly-schedule sentence.
- FAQ: "Of course.", "Many kinds of support work well as a familiar part of the week."
- Form: "Choose as many as you like", "How often are you imagining?", "How many people
  at the table?", "Preferences worth knowing", "That was quick."
- 404: "This page isn't here."

## 6. Terminology and conventions applied

- Title Case for headings, navigation, footer links and buttons; sentence case for body
  text, list items and form labels.
- Oxford comma throughout.
- Service CTAs: "Inquire About Postpartum Care", "Inquire About Childcare", "Inquire
  About Housekeeping", "Inquire About Organization", "Inquire About Meal Preparation",
  "Inquire About Family Concierge Services".
- Structured data: `honorificSuffix: "M.Ed."`, job title "Postpartum doula, early
  childhood educator, and family care professional", and service names using page
  titles.
- Metadata: every title and description reviewed; descriptions are 140–160 characters.

## 7. Where the brief's suggested wording was not used, and why

| Suggestion | What was done | Reason |
|---|---|---|
| FAQ: "I work alongside professional cleaning **partners**" | "a trusted team of professional cleaners" | Ellie's standing instruction never to say "partners" |
| "Do not publish unconfirmed rates, service minimums…" | Rates and minimums stay published | Ellie confirmed them on 2026-12-19; §25 says to preserve verified information |
| "The name may retain the established serif wordmark" | Wordmark style in the current sans | The site has no serif after the redesign and the brief forbids additional fonts; the typeface choice is still open |
| "Individualized childcare" as a list item | Not listed | It describes all the care rather than a distinct service |
| Organization: "Developmentally accessible storage systems" | "Storage children can reach" | Plainer; same meaning |

## 8. For Ellie to confirm

1. **Typeface.** Instrument Sans remains provisional; you've seen twelve alternatives.
2. **Birth doula training.** This is listed under Training & Approaches. Is that
   comfortable, given birth doula services aren't offered publicly?
3. **"Additional study in psychology and anthropology"** was added to Education from
   your background list. Keep it?
4. **Pricing:**
   - Do prepaid hours expire?
   - Can one prepaid set mix daytime and overnight hours?
   - When do overnight hours begin?
   - How is deep cleaning with the team priced? The Housekeeping page currently shows
     only the $55 daytime rate.
   - How is a prepaid arrangement between tiers priced (for example 30 hours)?
   - Can prepaid hours be used across different services?
5. **Overnight support** applies to Postpartum and Infancy & Childhood (overnight
   childcare). Correct?
6. **Unanswered FAQs (hidden):** how far in advance to inquire, meeting before booking,
   payment, and who supplies cleaning products.
7. **Routine housekeeping** is presented as your own work. Correct?
8. **Contact details.** Resolved 2026-12-20: hello@elliecoburn.com and 619.876.1089 are
   published. Instagram remains unpublished.
9. **Hero photograph.** A landscape photograph of you at work would complete the
   first screen (PHOTOGRAPHY_GUIDE.md, shot list item 1).
10. **Consultation and End-of-Life & Bereavement Support (added 2026-12-19):**
    - **Consultation formats.** Resolved 2026-12-19: both, in the home and virtually.
      Virtual consultations are open to families outside San Diego. Answered in the
      Consultation FAQ.
    - **Consultation pricing.** No rate is shown; the page says you provide an estimate
      in advance. If you'd like a published consultation rate or structure, confirm it.
    - **Adoptive motherhood.** Resolved 2026-12-19: you included it in your revised
      biography, which is published as written.
    - **"My name should remain the principal serif element."** The site has no serif
      while the typeface is undecided. The name stays the primary typographic element
      in the current face.
    - **Legacy Photography** is withheld: there's no photography offering to attach it to.
    - **Search titles** follow the house format ("… in San Diego | Ellie Coburn") rather
      than the brief's "… | San Diego".
    - Everything in SERVICE_VERIFICATION_CHECKLIST.md, above all the home care question
      (PROFESSIONAL_SCOPE_OF_PRACTICE.md §4) before offering anything directly to an
      adult who is ill.
11. **Investment page redesign (2026-12-20).** Resolved 2026-12-20: you approved the
    starting rates ($55 postpartum, $62 overnight newborn care (corrected from $60 by Ellie, 2026-12-20), $50 childcare,
    housekeeping, kitchen & pantry and family concierge, $65 organization, $125 per
    consultation session). They are live on /investment and the service pages. Still
    open:
    - **Overnight childcare** had the $62 overnight rate; your list names no overnight
      childcare rate, so the Infancy & Childhood page shows only the $50 daytime rate.
      What is it?
    - Do the 90-minute daytime and 4-hour overnight minimums still apply to the new
      rates? The FAQ states them.
    - **Photography ($650 per session)** is stored unpublished: it isn't one of the
      eight services and Legacy Photography is withheld.
    - **Unanswered questions (hidden):** gifting services to another family; insurance,
      HSA and FSA eligibility; how far in advance to book.
    - **"Complimentary conversation"** is published from your brief. Confirm it applies
      to every service, including Consultation.
    - **Wording changed from the brief** (EDITORIAL_GUIDELINES.md §6): "An extra set of
      hands" (heading is "Investment"; no eyebrow), "come alongside you", "Whether
      you're…", "a little underwater", "the little things", "we'll create" (now "I'll"),
      "preferred rates" (now "preferential pricing", §13), "Get in touch" (now "Contact
      Ellie", §8), and "companionship" in End-of-Life support (withheld service).
12. **A Note from Ellie (2026-12-20).** Replaces "Scope of Service" on all eight
    service pages. Please review:
    - **Drafted by me** (no note of yours covered them): Infancy & Childhood ("Your
      routines, kept the way you keep them."), Kitchen & Pantry ("Dinner, already taken
      care of.") and Family Concierge ("One less list to keep in your head.").
    - Your "Family and Household Support" note is on **Housekeeping**, the closest page.
    - Your **Overnight Care** note isn't used, as you asked, because overnight care is
      part of Postpartum. **Photography** has no page. Both are stored unpublished.
    - The label reads "A Note from Ellie" in small Title Case rather than an uppercase
      eyebrow, as on /investment; say if you want the uppercase version instead.
    - Your Organization and Consultation notes mention your children in general terms.
      Until now, family details appeared only on /about; published as written.
    - **Where the scope notes went** (all now questions on the same page): Postpartum,
      "Do you provide medical care?" (your wording plus the nonclinical line) and "Will
      you support my feeding choices?" (your wording); Housekeeping, "Is there anything
      you don't clean?"; Organization, already answered ("Can you help me decide what to
      keep?", "Are organizing supplies included?"); Kitchen & Pantry, already answered
      (preferences and dietitian, groceries, where meals are made), plus "Nothing is
      discarded without your approval" on the pantry answer; Family Concierge, "Will you
      make purchases or contact people on my behalf?"; Consultation, "Are consultations a
      form of therapy or medical care?" (your scope statement), "Do you offer sleep
      consultations?" and "Can you help us choose a childcare program or school?";
      End-of-Life, "Do you provide medical or hospice care?" (your scope statement), the
      belongings answer, and "Can you help preserve a loved one's stories?". The Terms
      page is unchanged.
    - **Photographs (2026-12-20):** your portrait was replaced beside every note, at
      your request, by a preview-only stock photograph. On the live site the notes are
      text-only until you supply photographs for them.
13. **Infancy & Childhood removed (2026-12-20).** You no longer provide childcare. The
    page, its $50 rate and card, its questions and the childcare fields on the inquiry
    form are unpublished or removed; Investment now has eight cards in two rows of four.
    Consultation gains "Nanny & Private Childcare Placement" (in a new "Finding
    Childcare" section with the program and preschool research) and the question "Can
    you help us find a nanny?". Please confirm:
    - Your **biography** still says "private childcare" twice (your exact wording,
      unchanged): "newborn and infant care, private childcare, household management"
      and "postpartum support, private childcare, parent education". **Done
      (2026-12-20):** removed from "My practice brings together…" only. It stays in
      your professional background, since you did provide it ("i just dont now in
      this season").
    - **Postpartum** still includes sibling care and adjustment support for older
      children during postpartum visits. Keep?
    - The word **"placement"**: the copy says you advise and the family hires; you don't
      recruit, present candidates or run background checks. See the checklist item.
    - Your photograph with your child (the old Infancy & Childhood card) is no longer
      shown anywhere. The homepage gallery has seven entries (a row of four and a row of
      three).
14. **Stock photographs on the live site (2026-12-20).** At your request every Pexels
    stock photograph (gallery, service-page rows, the photographs beside each note)
    now shows on production, not only on previews. Pexels' license allows commercial
    use without credit. Nobody in them is named or presented as you or a client, but
    visitors may assume the families pictured are clients; replace them with your own
    photographs as they come.
