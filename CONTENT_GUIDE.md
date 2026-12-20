# CONTENT_GUIDE.md: Editing the site's words, settings and facts

Everything a visitor reads lives in `src/content/`. You don't need to touch components or
styles to change copy, publish a rate, add a testimonial or switch the availability
notice. Write in Ellie's professional voice
([EDITORIAL_GUIDELINES.md](EDITORIAL_GUIDELINES.md)); keep to the design
([DESIGN.md](DESIGN.md)).

**The publishing rule.** Anything unconfirmed carries `published: false` (or `null`)
and never reaches the page, the browser's JavaScript, metadata, structured data or the
sitemap. Publish only what Ellie has confirmed, by setting the value **and**
`published: true`.

After any edit, run `npm run check`. It catches typos in the data and runs the content
guardrail tests (`tests/content.test.ts`).

Headings are plain text: no `*asterisks*` for italics (a test fails if any appear in
service copy). Headings and buttons use Title Case; body text and lists use sentence case
(EDITORIAL_GUIDELINES.md §9).

---

## 1. Identity and homepage copy

- `site.ts`: name, descriptor, location, email signature ("Ellie Coburn, M.Ed., PCD(DONA)"), the
  professional identity used in structured data, the public URL (from
  `NEXT_PUBLIC_SITE_URL`) and `copyrightStartYear`. Also the service-area copy.
  `radiusMiles` (20) is an internal guide and stays unpublished. Never add an address,
  ZIP code or map.
- `home.ts`: the hero (statement, supporting line, one button), the About introduction
  link, the services intro (shown on /services only), the homepage "Inquiries &
  Availability" copy, How It Works steps
  (on /inquire), and the inquiry and thank-you copy. The homepage About section uses the
  first paragraph of `about.bio`; /about uses all of it.

## 2. Services (`services.ts`)

Seven published services in fixed order (Infancy & Childhood unpublished since 2026-12-20). Fields:

- `name` (the homepage collection, form and related links; fixed), optional `navName`
  (header, menus and footer when shorter, e.g. "End of Life"), optional `title` (the page heading
  when it differs, e.g. "Home Organization") and `subtitle` (e.g. "Meal Planning &
  In-Home Preparation").
- `summary` (one sentence, used in the collection, menus and related links) and
  `highlights` (three or four short examples).
- `seo`, `intro` (opening paragraphs), `sections`,
  `photos.card` / `photos.opening`, `faqGroup`, `ctaLabel` ("Inquire About …") and
  `related`, and optional `investmentText` (the Investment paragraph: for a service with
  no rate, End-of-Life, it replaces the rates; for Consultation it follows the rate).
- "A Note from Ellie" (2026-12-20) is in `src/content/notes.ts`, one per service:
  heading, two to four paragraphs, sign-off. Ellie's own notes are kept as written.
  The "Scope of Service" notes are gone; their boundaries are answers in `faq.ts`.

`sections` are rendered in order. Types: `groups` (categories, each with optional
`description` and `items`), `feature` (a band with paragraphs and optional list or
photograph), `approach` (titled examples) and `list` (one list). Category titles become
anchors in the "What's Included" index.

- **Hide a service:** `published: false`. It disappears from navigation, the
  collection, the sitemap, structured data and the inquiry form, and its URL returns 404.
- **Birth Support** exists only as an unpublished draft.
- Lists describe the scope of the practice, never guaranteed inclusions. Deep cleaning
  copy must keep the team/Ellie distinction (a test checks it).

## 3. Contact (`contact.ts`)

Email (hello@elliecoburn.com) and phone (619.876.1089) are published (confirmed by
Ellie, 2026-12-20); Instagram is empty and unpublished. To publish one: fill in the
value, set `published: true`. They appear in the footer (address and number), the mobile
menu ("Text Ellie"), the inquiry page, structured data and the form's fallback messages. Never use Yalla
contact details.

## 4. Availability notice (`availability.ts`)

One short line, shown in the homepage's "Inquiries & Availability" section, at the top
of /inquire and in each service page's "Availability and Inquiries" (there is no
announcement bar). Fields: `enabled`, `message`,
`startDate` / `endDate` (inclusive, `YYYY-MM-DD`, America/Los_Angeles), `cta` and
optional `services` (a notice that shows only on those service pages and wins over the
site-wide one there). Expired notices disappear on their own; pages re-render hourly and
the browser re-checks the date. Never add counts, countdowns or "spots left".

## 5. About (`about.ts`)

`heading` ("Ellie Coburn, M.Ed., PCD(DONA)"), `bio` (Ellie's own biography; preserve the
wording), `ctaLabel` ("Education & Professional Qualifications"), `background.groups`
(Academic Background, Credentials & Certifications, Professional & Caregiving
Experience, Specialized Training & Approaches) and `photos.portrait`. Publish only
credentials listed in EDITORIAL_GUIDELINES.md §2, and remove a certification if it
lapses. Nothing that identifies a foster placement, Ellie's children, former clients or
family members; never name or link the early childhood programs she owns.

## 6. Named arrangements (removed)

The named arrangements ("Ways to Work Together", `signature-offerings.ts`) and the
form's "A signature arrangement" option were removed at Ellie's instruction
(2026-12-20). Services are combined individually through the inquiry; don't
reintroduce named bundles.

## 7. Investment (`pricing.ts`, server-only; page `/investment`)

Starting rates (approved by Ellie 2026-12-20, replacing the 2026-12-19 rates), public:

| Rate | Starting at | Minimum |
|---|---|---|
| Postpartum Doula Care (daytime) | $55 per hour | 90 minutes |
| Overnight Newborn Care | $62 per hour | 4 hours |
| Housekeeping | $50 per hour | 90 minutes |
| Home Organization | $65 per hour | 90 minutes |
| Kitchen & Pantry | $50 per hour | 90 minutes |
| Family Concierge | $50 per hour | 90 minutes |
| Parent Consultation | $125 per session | none stated |

End-of-Life & Bereavement Support has no rate: it is estimated individually. Childcare
is no longer offered (2026-12-20) and has no rate. Photography ($650 per session) is in
`unpublishedOfferings` and never rendered.

**Prepaid arrangements (PRIVATE):** 5% off for 20 hours, 10% off for 40 hours, 15% off
for 65 hours, applied to either rate. These figures are for Ellie's proposals only. The
site says only that prepaid arrangements of 20 hours or more receive preferential
pricing (EDITORIAL_GUIDELINES.md §13).

- `supportBlocks`: daytime and overnight support: name, `minimumMinutes`, description,
  `published`.
- `rates`: one starting rate per line, with its service, its label on that service's
  page, `amount`, `unit` (hour or session) and `block` (for the minimum). Service pages
  and the /investment cards both read from it.
- `prepaid.tiers` and `prepaidProposal()`: the private figures (totals, effective hourly
  rates, savings) for proposals. Never import them into a page, component or route; a
  test fails if discount language or other dollar figures reach the public copy.
- `investmentSummary`, `investmentCopy`: the public words. `investmentCopy` holds all
  of /investment's copy (redesigned 2026-12-20).
- `investmentCards`: the /investment cards (title and sentence), one per rate in
  `rates`, in the same order.
- `pricingPolicies`: questions still open (prepaid expiry, mixing daytime and overnight
  hours, how 20+ hour arrangements between tiers are priced, when overnight hours begin,
  deep cleaning team pricing). Each stays hidden until filled in and published.

If every rate is unpublished, `/investment` returns 404, and the header link, footer
link and sitemap entry disappear; pages fall back to the estimate paragraph. Keep the
minimum-booking FAQ answer in `faq.ts` in step with the minimums here.

**Historical rates are deliberately not stored in the repository.**

## 8. Kind Words (`testimonials.ts`)

Empty until genuine, approved quotations exist with the family's written permission.
The section and its navigation link appear automatically once one is approved. Fields:
`quote` (their words), `attribution` (first name or initials), optional `service` and
`neighborhood`, `approved`.

## 9. Questions (`faq.ts`)

Grouped questions. An item shows only when `published: true` **and** it has an answer.
Unconfirmed policy questions are stored with `answer: null`:

| id | Question | Needs from Ellie |
|---|---|---|
| `advance` | How far in advance should I reach out? | Typical lead time |
| `meet-first` | Can we meet before committing to care? | Whether a meeting/consultation is offered, and how |
| `payment` | How does payment work? | Payment methods, timing, any deposit |
| `products` | Do I need to supply cleaning products? | Product policy |

The homepage shows the General group; each service page shows its own group.

## 10. Search and sharing (`seo.ts`)

Titles and descriptions for non-service pages (service pages use `seo` in
`services.ts`), and the social image (`/public/og.png`, 1200×630). Format:
`Primary phrase in San Diego | Ellie Coburn`; descriptions are one natural sentence.

## Privacy and Terms (`legal.ts`)

Written to match the site as built (Resend email delivery, no analytics, no cookies).
Have both reviewed professionally before launch (LAUNCH_CHECKLIST.md §4), and update them
whenever the infrastructure changes.

## Photography (`photography.ts`)

See [PHOTOGRAPHY_GUIDE.md](PHOTOGRAPHY_GUIDE.md).

*Last revised: 2026-12-19.*
