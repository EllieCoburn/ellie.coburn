# CLAUDE.md

@DESIGN.md
@EDITORIAL_GUIDELINES.md
@EDITORIAL.md

Permanent instructions for Claude Code and every contributor working in this repository.
They apply to every session, every page and every revision.

## The project

**Ellie Coburn, M.Ed.: In Service of Family Life.** The professional website of a San
Diego-based postpartum doula, early childhood educator and family care professional. Its job is to generate qualified
private-client inquiries (booking throughout 2027) and to establish a
lasting personal professional identity.

- **Wordmark:** Ellie Coburn. **Descriptor:** In Service of Family Life.
- **Seven services, equal in importance, always in this order:**
  01 Postpartum · 03 Housekeeping · 04 Organization ·
  05 Kitchen & Pantry · 06 Family Concierge · 07 Consultation · 08 End of Life
  (End-of-Life & Bereavement Support). The numbers are sort keys; services are never
  numbered publicly. 02 Infancy & Childhood is unpublished: Ellie no longer provides
  childcare (2026-12-20). Consultation includes nanny and private childcare placement as
  advice only: the family searches, interviews and hires; Ellie never recruits or
  presents candidates, runs background checks or guarantees a match.
- **Positioning:** an experienced, educated, highly capable professional who provides a
  broad range of services in the home. All seven services are presented as professional
  offerings of equal standing (EDITORIAL_GUIDELINES.md §1). She is not primarily a birth
  doula, babysitter, nanny, cleaning company, professional organizer, virtual assistant
  or lifestyle coach.
- **Credentials:** publish only what EDITORIAL_GUIDELINES.md §2 lists.
- **Deep cleaning** is performed by a trusted team of professional cleaners with Ellie
  onsite overseeing the details and working alongside (organizing, laundry, meals). Never
  present deep cleaning as work she does herself, and never call the team "partners".
- **Professional scope (2026-12-19):** consultations are educational; end-of-life and
  bereavement support is practical, educational and nonmedical, for the household. Never
  describe Ellie as an end-of-life or death doula, grief counselor, sleep consultant, or
  hospice or palliative care professional. What's public, withheld (Status B) and never
  offered (Status C) is in [PROFESSIONAL_SCOPE_OF_PRACTICE.md](PROFESSIONAL_SCOPE_OF_PRACTICE.md);
  open evidence items are in [SERVICE_VERIFICATION_CHECKLIST.md](SERVICE_VERIFICATION_CHECKLIST.md).
  Both files are internal and never published. Withheld services never appear in
  navigation, copy, form options, FAQs, metadata, structured data or client bundles.
- **Adoptive motherhood** is mentioned in the About biography only, in Ellie's own
  words (her choice, 2026-12-19). Don't repeat it, or her foster and NICU history,
  anywhere else, and never identify a placement. Her family (wife, son and daughter,
  their ages) appears only in her personal note on /about (her choice, 2026-12-20;
  EDITORIAL_GUIDELINES.md §10); never name them or add detail.
- **Certifications** (DONA postpartum doula, CTC Program Director Permit, CPR, BLS,
  First Aid) are Ellie's own statements (2026-12-19). Keep evidence and renewal dates in
  SERVICE_VERIFICATION_CHECKLIST.md, and remove a certification from the site if it
  lapses.
- **Birth doula services** are not part of the public site. They may exist only as an
  unpublished service in configuration.
- **Independence:** this practice is entirely separate from Yalla (the early childhood
  community Ellie owns and directs). Never use Yalla branding, tokens, typography,
  photographs, accounts, customer data, contact details, booking, payment, admin or email
  infrastructure, and never imply services are provided, insured or managed through
  Yalla. Her directorship may be mentioned in her biography without naming or linking it.
  The hand-drawn loop line Ellie once allowed here was removed at her instruction
  (2026-12-19); no Yalla element is in use.
  **One exception (Ellie, 2026-12-28):** email may go through a dedicated Ellie Coburn
  *server* inside the Postmark account Yalla also uses. Its token must come from that
  server (never a Yalla server), it sends from Ellie's own domain, and its access is
  limited to Ellie. Nothing else is shared.

## Approved terminology

See EDITORIAL_GUIDELINES.md §5. In short: family care professional · postpartum doula ·
early childhood educator · newborn care · infant care · private childcare · housekeeping
· deep cleaning · home organization · meal preparation · family concierge services ·
household management · prepaid arrangements · extended care · "an arrangement" (not "a package" or "a plan").
Doula care is nonclinical; say so in the service questions (FAQ) and Terms, not in the biography or the personal notes.

## Standing rules for Claude

1. **Follow [DESIGN.md](DESIGN.md) and
   [EDITORIAL_GUIDELINES.md](EDITORIAL_GUIDELINES.md) in every relevant task.** They're
   imported above and are the source of truth for visual and verbal decisions.
   EDITORIAL_GUIDELINES.md supersedes EDITORIAL.md where they conflict.
2. **Consult the references** in [`design-references/apple.md`](design-references/apple.md)
   and [`design-references/oura.md`](design-references/oura.md) before any substantial
   visual decision, and cite the section that supports it.
3. **Preserve the established identity across all pages:** a mostly white page, one
   sans-serif family for everything (provisional until Ellie chooses a typeface) and the
   serif Newsreader for the "Ellie Coburn" wordmark only, the name as the primary
   typographic element, a short photographic homepage with detail on secondary pages, charcoal primary buttons with small radii, square
   photographs, Title Case headings and buttons.
4. **Never introduce generic AI-generated design patterns.** DESIGN.md §14 lists them,
   including the retired thin-serif, beige-and-olive look, chapter numbers, eyebrows,
   manifesto bands, shadows, pill labels and icon containers.
4a. **Write like an experienced professional** (EDITORIAL_GUIDELINES.md §4–§6): specific,
   warm, discreet; no sentimental, casual or corporate filler.
5. **Maintain existing functionality and accessibility.** WCAG 2.2 AA is the floor.
   Don't remove keyboard support, focus styles, labels, reduced-motion handling or form
   validation.
6. **Evaluate every new component against the design system** (DESIGN.md §16) before
   adding it, and record the reasoning.
7. **Treat mobile as an independent composition**, not a squeezed desktop.
8. **Don't introduce new visual conventions without justification.** Extend DESIGN.md in
   the same change if one is genuinely needed.
9. **Never silently override these standards.** If a request conflicts with them, say so,
   explain the trade-off, and ask before departing from them.
10. **Keep these files updated as the brand evolves:** DESIGN.md,
    EDITORIAL_GUIDELINES.md, EDITORIAL.md, this file, CONTENT_GUIDE.md,
    PHOTOGRAPHY_GUIDE.md, WEBSITE_COPY_AUDIT.md (open owner questions),
    PROFESSIONAL_SCOPE_OF_PRACTICE.md and SERVICE_VERIFICATION_CHECKLIST.md.

## Truthfulness and privacy (hard limits)

- Never invent qualifications, certifications, testimonials, prices, policies, contact
  details, addresses, ratings, statistics or availability.
- Unconfirmed information lives in `src/content/*` with `published: false` and must not
  reach rendered HTML, client JavaScript, metadata, structured data or the sitemap.
  Confirmed starting rates (approved by Ellie 2026-12-20) live in `rates` in
  `src/content/pricing.ts`, which is server-only; historical rates are never stored.
- **Investment presentation (Ellie, 2026-12-19; EDITORIAL_GUIDELINES.md §13).** The site
  represents a boutique, independently operated professional practice. Standard hourly
  rates and minimums may be displayed. Discount percentages, package totals, effective
  hourly reductions and dollar savings are reserved for personal proposals and private
  correspondence: never render them, in any form (table, accordion, modal, tooltip,
  metadata, structured data, hidden HTML or client JavaScript). Prepaid arrangements are
  described publicly only as "20 hours or more" at "preferential pricing". The public
  heading is "Investment", never "Rates". No subscription-style pricing or promotional
  financial comparisons.
- **The family portal exception (Ellie, 2026-12-20).** A signed-in family may see its
  own negotiated rates, discounts, prepaid balance, remaining credit and transaction
  history, in `/portal` only, rendered on the server for that family alone, never on
  public pages, in metadata, structured data or the sitemap. No family ever sees
  another family's records.
- **Payments (Ellie, 2026-12-20).** Stripe processes payments only, through the
  official `stripe` SDK: Checkout in one-time payment mode, limited in code to cards
  (with Apple Pay and Google Pay) and ACH Direct Debit. Never enable Stripe Invoicing,
  Billing or subscriptions, Checkout's `invoice_creation`, or Stripe Tax (off until
  Ellie decides otherwise). Live keys (`sk_live_` and `rk_live_`) and live-mode events
  are refused unless `STRIPE_ALLOW_LIVE=true`.
- Never use a client photograph without documented public-use permission
  (`permission: 'approved'` in `src/content/photography.ts`). Never alter people in
  photographs, apply color filters, or use generative fill.
- Never log submitted family information. Never expose secrets to the browser.
- Never report a form submission as successful unless the server accepted and delivered it.

## Release boundaries

Develop and test freely in this repository. **Do not** deploy, publish, purchase
domains or subscriptions, send live emails or texts, or contact anyone without Ellie's
explicit authorization. That includes setting `EMAIL_DELIVERY=live`, using live Stripe keys
(`STRIPE_ALLOW_LIVE`), and running migrations or scripts against a production database.

## Architecture

- Next.js App Router + TypeScript, plain CSS (no Tailwind, no component libraries).
- `src/content/*.ts`: all editable content and configuration (see CONTENT_GUIDE.md).
- `src/components/*`: presentational components named after DESIGN.md patterns.
- `src/lib/*`: availability, inquiry schema/validation, email templates, rate limiting.
- `src/app/api/inquiry/route.ts`: the inquiry form. Email for the form and the portal goes
  through Postmark's official SDK (`src/lib/postmark.ts`, message stream `outbound`);
  outside a production build it uses Postmark's sandbox token, so nothing is delivered.
- **Family Portal and administration** (2026-12-20; setup and operations in
  [PORTAL.md](PORTAL.md)): `src/app/portal/*` (families), `src/app/admin/*` (Ellie;
  sign-in by emailed link, authenticator MFA only with `ADMIN_MFA=required`, off at her
  request 2026-12-28), `src/app/api/stripe/webhook` and `src/app/api/cron/reminders`.
  Server code is in `src/server/*` (Postgres via Drizzle, migrations in `drizzle/`,
  integer cents, America/Los_Angeles). Every query a family can reach is scoped to their
  family and selects only family-visible columns (`src/server/portal/data.ts`); private
  notes never leave the admin; a family's own agreed rates appear only on its Account
  page, to its billing adults (`familyRateList`). Invoices freeze a snapshot when issued. A
  payment is "paid" only when Stripe's webhook confirms it. Email defaults to
  `EMAIL_DELIVERY=log` (nothing is sent). Never point this at Yalla's database, Stripe
  account or email, and never use the Stripe key this cloud environment injects (it
  belongs to Yalla).
- `src/styles/`: `tokens.css` (mirrors DESIGN.md), `base.css`, `chrome.css` (header,
  menus, footer), `home.css`, `service.css`, `investment.css`, `form.css`, `portal.css`
  (portal and admin, DESIGN.md §17).
- Routes: `/`, `/about`, `/services`, `/services/[slug]` (eight), `/investment`
  (Investment), `/questions`, `/inquire`, `/thank-you`, `/privacy`, `/terms` (all in the
  `src/app/(site)` route group, which adds the header and footer); `/portal/*` and
  `/admin/*` (private, noindex).
- Placeholder photographs: `SHOW_PHOTO_PLACEHOLDERS` in `src/content/photography.ts`
  (temporary, at Ellie's request). Replace them or switch it off before launch.
  Stock photographs (`stockPreview`, Pexels) fill slots without an approved photograph
  on every build, the live site included (Ellie, 2026-12-20: "promote all stock images
  to production"; they were preview-only before). The same applies to the photograph
  rows on the seven service pages (`serviceStockRows`) and the photographs beside each
  "A Note from Ellie" (`note-{service}`). Build with `STOCK_PHOTOS=0` to turn them off.
  Never caption them or present anyone in them as Ellie or her clients.
- Fonts are self-hosted from `src/fonts/` via `next/font/local`.

## Commands

```bash
npm install
npm run dev          # http://localhost:3000
npm run check        # typecheck + lint + unit tests + production build
npm run db:migrate   # apply migrations to DATABASE_URL
npm run db:seed:dev  # fictional families, localhost databases only
npm run admin:create -- <email> "<name>"   # Ellie's admin account and a sign-in link
node scripts/screenshots.mjs   # responsive screenshots (needs `npm run build && npm start`)
```

## Before calling work done

Run `npm run check`, then render the changed pages at the DESIGN.md §15 widths and look
at the screenshots. Report anything not verified.
