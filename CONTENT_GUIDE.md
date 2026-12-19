# CONTENT_GUIDE.md: Editing the site's words, settings and facts

Everything a visitor reads lives in `src/content/`. You don't need to touch components or
styles to change copy, publish a rate, add a testimonial or switch the availability
notice. Write in Ellie's voice ([EDITORIAL.md](EDITORIAL.md)); keep to the design
([DESIGN.md](DESIGN.md)).

**The publishing rule.** Anything unconfirmed carries `published: false` (or `null`)
and never reaches the page, the browser's JavaScript, metadata, structured data or the
sitemap. Publish only what Ellie has confirmed, by setting the value **and**
`published: true`.

After any edit, run `npm run check`. It catches typos in the data and runs the content
guardrail tests (`tests/content.test.ts`).

Text fields accept `*asterisks*` around one phrase to set it in italic:
`"Care for *you*, too."` Use it once per heading at most (DESIGN.md §4.3).

---

## 1. Identity and homepage copy

- `site.ts`: name, descriptor, location label, email signature, closing line, the
  public URL (from `NEXT_PUBLIC_SITE_URL`) and `copyrightStartYear`. Also the
  service-area copy. `radiusMiles` (20) is an internal guide and stays unpublished
  (`radiusPublished: false`). Never add an address, ZIP code or map.
- `home.ts`: the opening spread (statement, supporting line, buttons), the
  service index heading and introduction, and the inquiry and thank-you copy.

The `number`, `label`, `contentsLabel` and `plateLine` fields in these files are no
longer shown anywhere (numbers and small labels were removed on 2026-12-19). Editing them
changes nothing on the site.

## 2. Services (`services.ts`)

Six services in fixed order. Each has `name`, `shortLine` (index and menus), `accent`,
`seo`,
`headline`, `intro`, `body`, `blocks`, `photos`, `faqGroup`, `ctaLabel` and `related`.

`blocks` is the page's composition, a sequence of patterns:
`body` · `statement` · `ledger` · `chapters` · `band` · `moments` · `flow` · `notes` ·
`plate`. Each chapter uses a different sequence on purpose (DESIGN.md §15); a test fails
if two become identical.

- **Hide a service:** `published: false`. It disappears from navigation, the index, the
  sitemap, structured data and the inquiry form, and its URL returns 404.
- **Birth Support** exists only as an unpublished draft. Leave it unpublished unless Ellie
  decides otherwise.
- Lists are "things I can help with", never guaranteed inclusions.

## 3. Contact (`contact.ts`)

Email, phone (for Text and Call links) and Instagram are empty and unpublished. To publish
one: fill in the value, set `published: true`. They then appear in the footer, the mobile
menu ("Text Ellie"), the inquiry page and the form's fallback messages. Never use Yalla
contact details.

## 4. Availability notice (`availability.ts`)

One quiet line above the header. Fields: `enabled`, `message`, `shortMessage` (phones),
`startDate` / `endDate` (inclusive, `YYYY-MM-DD`, America/Los_Angeles), `cta` and
optional `services` (a notice that shows only on those service pages and wins over the
site-wide one there). Expired notices disappear on their own; pages re-render hourly and
the browser re-checks the date. Never add counts, countdowns or "spots left".

## 5. About (`about.ts`)

Biography, pull sentence, the "A little more about my background" disclosure, the
opening statement and the philosophy band. Rules: no current certification claims (CPR,
BLS, first aid) until verified; no details about foster placements, adopted children,
former clients or family members; never name or link the early childhood community Ellie
directs.

## 6. Signature Offerings (`signature-offerings.ts`)

Ten named arrangements. `featured: true` puts an offering in the homepage list (keep it to
three or four); the rest sit in the expandable index. Each has its own inquiry link that
preselects it in the form. Don't imply fixed
inclusions, times or prices.

## 7. Investment (`pricing.ts`, server-only)

Ellie books her time in **support blocks**, charged by the hour (confirmed 2026-12-19):

| Block | Rate | Minimum |
|---|---|---|
| Daytime support | $55 per hour | 90 minutes |
| Overnight support | $62 per hour | 4 hours |

**Prepaid support blocks:** 5% off for 20 hours, 10% off for 40 hours, 15% off for 65
hours, applied to either rate.

- `supportBlocks`: name, `rate`, `minimumMinutes`, description, `published`.
- `prepaid.tiers`: hours and `discountPercent`. Every total, hourly rate and saving on
  `/investment` is computed from these, so change a number in one place only.
- `serviceBlocks`: which blocks each service page lists (overnight appears on
  Postpartum and Infancy & Childhood).
- `investmentCopy`, `ratesCopy`: the page's words.
- `pricingPolicies`: questions still open (prepaid expiry, mixing daytime and overnight
  hours in one prepaid set, when overnight hours begin, deep cleaning team pricing).
  Each stays hidden until filled in and published.

If every block is unpublished, `/investment` returns 404, and the header link, footer
link and sitemap entry disappear; pages fall back to the "rates vary" paragraph. Keep
the minimum-booking FAQ answer in `faq.ts` in step with the minimums here.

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
