# CLAUDE.md

@DESIGN.md
@EDITORIAL.md

Permanent instructions for Claude Code and every contributor working in this repository.
They apply to every session, every page and every revision.

## The project

**Ellie Coburn: In Service of Family Life.** The personal website of an independent
family care professional in San Diego, California. Its job is to generate qualified
private-client inquiries (initially for January and February 2027) and to establish a
lasting personal professional identity.

- **Wordmark:** Ellie Coburn. **Descriptor:** In Service of Family Life.
- **Six service collections, equal in importance, always in this order:**
  01 Postpartum · 02 Infancy & Childhood · 03 Housekeeping · 04 Organization ·
  05 Nourishment · 06 Family Concierge.
- **Positioning:** one experienced, trusted professional who understands the
  interconnected needs of a household. She is not primarily a birth doula, babysitter,
  nanny, cleaning company, professional organizer, virtual assistant or lifestyle coach.
- **Deep cleaning** is performed by a trusted team of professional cleaners with Ellie
  onsite overseeing the details and working alongside (organizing, laundry, meals). Never present deep
  cleaning as work she does herself (EDITORIAL.md §1).
- **Birth doula services** are not part of the public site. They may exist only as an
  unpublished service in configuration.
- **Independence:** this practice is entirely separate from Yalla (the early childhood
  community Ellie owns and directs). Never use Yalla branding, tokens, typography,
  photographs, accounts, customer data, contact details, booking, payment, admin or email
  infrastructure, and never imply services are provided, insured or managed through
  Yalla. Her directorship may be mentioned in her biography without naming or linking it.

## Approved terminology

Family care professional · postpartum doula (nonclinical) · early childhood educator ·
private childcare · housekeeping · home organization · meal preparation / nourishment ·
family concierge · household management · signature offerings · "an arrangement" (not
"a package" or "a plan").

## Standing rules for Claude

1. **Follow [DESIGN.md](DESIGN.md) and [EDITORIAL.md](EDITORIAL.md) in every relevant
   task.** They're imported above and are the source of truth for visual and verbal
   decisions.
2. **Consult the original references** in [`design-references/oura.md`](design-references/oura.md)
   and [`design-references/apple.md`](design-references/apple.md) before any substantial
   visual decision, and cite the section that supports it.
3. **Preserve the established identity across all pages:** ivory paper, Newsreader +
   DM Sans, deep-olive action color, square photographs, asymmetric
   composition.
4. **Never introduce generic AI-generated design patterns.** DESIGN.md §16 lists them.
   This includes card grids, rounded containers, shadows, pill labels, icon
   containers, gradients, eyebrow-on-every-heading, SaaS landing structure, and default
   Tailwind/shadcn styling.
5. **Maintain existing functionality and accessibility.** WCAG 2.2 AA is the floor.
   Don't remove keyboard support, focus styles, labels, reduced-motion handling or form
   validation.
6. **Evaluate every new component against the design system** (DESIGN.md §18) before
   adding it, and record the reasoning.
7. **Treat mobile as an independent composition** (DESIGN.md §12), not a squeezed desktop.
8. **Don't introduce new visual conventions without justification.** Extend DESIGN.md in
   the same change if one is genuinely needed.
9. **Never silently override these standards.** If a request conflicts with them, say so,
   explain the trade-off, and ask before departing from them.
10. **Keep these files updated as the brand evolves:** DESIGN.md, EDITORIAL.md, this file,
    CONTENT_GUIDE.md and PHOTOGRAPHY_GUIDE.md.

## Truthfulness and privacy (hard limits)

- Never invent qualifications, certifications, testimonials, prices, policies, contact
  details, addresses, ratings, statistics or availability.
- Unconfirmed information lives in `src/content/*` with `published: false` and must not
  reach rendered HTML, client JavaScript, metadata, structured data or the sitemap.
  Historical rates in `src/content/pricing.ts` are server-only and unpublished.
- Never use a client photograph without documented public-use permission
  (`permission: 'approved'` in `src/content/photography.ts`). Never alter people in
  photographs, apply color filters, or use generative fill.
- Never log submitted family information. Never expose secrets to the browser.
- Never report a form submission as successful unless the server accepted and delivered it.

## Release boundaries

Develop and test freely in this repository. **Do not** deploy, publish, purchase
domains or subscriptions, send live emails or texts, or contact anyone without Ellie's
explicit authorization.

## Architecture

- Next.js App Router + TypeScript, plain CSS (no Tailwind, no component libraries).
- `src/content/*.ts`: all editable content and configuration (see CONTENT_GUIDE.md).
- `src/components/*`: presentational components named after DESIGN.md patterns.
- `src/lib/*`: availability, inquiry schema/validation, email templates, rate limiting.
- `src/app/api/inquiry/route.ts`: the only server endpoint. Resend via `fetch`, no SDK.
- `src/styles/tokens.css`: design tokens mirrored from DESIGN.md.
- Fonts are self-hosted from `src/fonts/` via `next/font/local`.

## Commands

```bash
npm install
npm run dev          # http://localhost:3000
npm run check        # typecheck + lint + unit tests + production build
node scripts/screenshots.mjs   # responsive screenshots (needs `npm run build && npm start`)
```

## Before calling work done

Run `npm run check`, then render the changed pages at the DESIGN.md §17 widths and look
at the screenshots. Report anything not verified.
