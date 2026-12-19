# DESIGN.md: Ellie Coburn, In Service of Family Life

The visual system for Ellie Coburn's independent family care practice in San Diego. It
governs every page, component and revision. Copy is governed by
[EDITORIAL_GUIDELINES.md](EDITORIAL_GUIDELINES.md). Tokens live in
[`src/styles/tokens.css`](src/styles/tokens.css): change a value there and here together.

Rewritten 2026-12-19 after Ellie's redesign brief. The earlier system (thin oversized
serif, ivory and beige paper, olive pill buttons, chapter numerals, long silences) was
judged to look AI-generated and is retired. Don't reintroduce any of it.

---

## 1. Direction

A contemporary, clean, warm professional website: closer to a well-made consumer or
hospitality site than to a printed book. Mostly white, typographically confident,
photography-led wherever approved photographs exist, and quick to scan.

- Visitors reach the eight services within the first screen.
- Information is dense enough to be useful: no viewport of empty paper, no column left
  empty beside a short heading.
- Warmth comes from photographs and plain, specific copy, not from beige, italics or
  poetic headlines.

References: `design-references/apple.md` (hierarchy, density, product presentation,
restraint) and `design-references/oura.md` (photography-led storytelling, natural
section transitions). Only those two sites could be reviewed live; Aesop, The Row,
Frama, Zara Home, The Newt, The Modern House, Soho House and Tekla were blocked by the
environment's network policy and have **not** been reviewed.

## 2. Wordmark

- "Ellie Coburn" in the site typeface, weight 620, width 85%, slight negative tracking.
  Header 23px (mobile) / 26px (desktop). Footer `clamp(28px, …, 40px)` with the
  descriptor "In Service of Family Life" beneath it.
- The same wordmark style sets the About heading "Ellie Coburn, M.Ed., PCD(DONA)" and the hero
  introduction name. The name is the brand's primary typographic element.
- The descriptor appears in the footer, the hero statement and metadata only.

## 3. Color

| Token | Hex | Role |
|---|---|---|
| `--paper` | `#FCFCFA` | Soft white. The page. |
| `--warm` | `#F4F3EF` | Warm white band: About, feature bands. |
| `--stone` | `#EAE9E5` | Natural stone band: How It Works and the Investment/inquiry band. Availability bar. |
| `--line` | `#DAD9D3` | Hairlines. Decorative only. |
| `--field-line` | `#8C8E87` | Form field borders (3.2:1). |
| `--ink` | `#292A28` | Soft graphite. Text (14:1). |
| `--charcoal` | `#20211F` | Deep charcoal. Primary buttons, footer. |
| `--muted` | `#5F615B` | Secondary text (6.1:1; 5.2:1 on stone). |
| `--green` | `#596253` | Muted natural green. One band per page at most ("Ways to Work Together"). |
| `--green-ink` | `#4E5648` | Green as small text. |
| `--error` | `#9A2E1A` | Errors (7.3:1). |

- Most of every page is `--paper`. Bands change color only when the content changes
  character; never alternate colors just to separate sections.
- No gradients, glass, blur, shadows or decorative color. State is never shown by color
  alone.

## 4. Typography

**Current face: Instrument Sans** (variable, weight 400–700, width 75–100%), self-hosted
via `next/font/local`, one family for everything. **Provisional:** Ellie has rejected it
as not warm enough. A replacement is being chosen with her from rendered specimens. Don't
add a second family until she has chosen; when she does, update this section,
`layout.tsx`, `tokens.css` and the lockup together.

| Token | Size (375 → 1440) | Use |
|---|---|---|
| `--t-hero` | 40 → 72px | The homepage statement only |
| `--t-page` | 38 → 60px | Page titles (h1) |
| `--t-section` | 30 → 48px | Homepage section headings, About name |
| `--t-subsection` | 26 → 36px | Service page section headings |
| `--t-service` | 24 → 32px | Service names in the collection |
| `--t-card` | 19 → 23px | Category and item headings |
| `--t-lead` | 19 → 23px | Opening paragraphs |
| `--t-body` | 16 → 18px | Body |
| `--t-small` / `--t-nav` | 15px | Notes, navigation |
| `--t-label` | 14px | Small labels ("What's Included") |

- Weights 400–620. No ultra-thin weights, no italic emphasis in headings, no small
  uppercase letter-spaced labels.
- Headings: `text-wrap: balance`. Body: `text-wrap: pretty`, max ~40em.
- Capitalization follows EDITORIAL_GUIDELINES.md §9: Title Case for headings, navigation
  and buttons; sentence case for body, lists and form labels.

## 5. Space and grid

- 4/8px scale (`--s-1` 4 … `--s-9` 64).
- Section padding `--section` 48 → 104px; `--section-tight` 40 → 72px between two plain
  sections, which are divided by the loop line (§12.5) instead of stacking two intervals.
- Grid: 4 columns under 768 (margin 20, gutter 16), 8 columns 768–1023 (32/24), 12
  columns from 1024 (margin `clamp(40px, 4.2vw, 80px)`, gutter 32). Max content 1680px.
- No `min-height: 100vh` on content sections. No space reserved for missing images.

## 6. Homepage

Order: availability line and header → hero → Services → About → Ways to Work Together
→ Kind Words (only with approved testimonials) → Questions → How It Works with Investment and
the inquiry action → footer.

1. **Hero.** Statement "In Service of Family Life", one supporting line, "Explore
   Services" and "Contact Ellie". With an approved `hero` photograph, the photograph
   takes about 55% of the width. Without one, the statement takes cols 1–7 and a short
   introduction (name, one sentence, "View Experience & Qualifications") sits on cols
   9–12, aligned to the bottom of the text. The portrait is **not** reused here.
2. **Services.** Eight entries: four by two from 1200px, two columns from 640px, one
   column below. Name, one-sentence summary, four highlights, "View Details". With approved card photographs, each entry leads with a
   4:5 photograph. Whole entry is one link. No boxes, icons, badges or numbers.
3. **About.** Two columns on the warm band: the approved portrait (4:5) on cols 1–5,
   sticky on desktop; the name in wordmark style, the approved biography and the
   "Education & Professional Qualifications" disclosure (four short lists in two columns) on
   cols 7–12. Mobile: portrait, then text. No credentials table.
4. **Ways to Work Together.** Green band, four featured arrangements in a row, the
   rest behind "More arrangements". Each links to the inquiry form with the arrangement
   preselected.
5. **Questions.** Heading left, accordion right.
6. **How It Works.** Three steps; then Investment (the hourly rates as text lines, one
   sentence on prepaid arrangements, "View Investment Details") beside "Inquire About
   Services".

## 7. Service pages

- **Introduction:** "Services" crumb, page title (service `title` or `name`), optional
  subtitle, the opening paragraph(s), the service's inquiry button. On the right, the
  opening photograph when approved, otherwise a "What's Included" index of anchors.
- **Sections** (`src/content/services.ts`), chosen by content:
  `groups` (categories in up to three columns, each with an optional description and
  list), `feature` (a warm band with text and optional list or photograph, e.g. Deep
  Cleaning), `approach` (short titled examples), `list` (one list in columns).
- Then "Scope of Service" notes, the service's Questions, the stone band with
  Investment (the service's own rate labels, e.g. "Daytime Postpartum Care") and
  "Availability and Inquiries", and "Related Services".
- A heading never sits alone in an empty column.

## 7.5 Investment page (`/investment`) and Investment summaries

Revised 2026-12-19 at Ellie's direction: a boutique practice presents its fees with
discretion. Pricing is easy to find and read, and never visually dominant.

- **Page:** title "Investment" with a one-sentence lead stating both hourly rates; then
  plain sections on the paper background (hairlines between, heading on cols 1–4,
  content on cols 5–11): "Hourly Rates" (a `<dl>`: name, then "$55 per hour, 90-minute
  minimum" at card size and regular weight, then what it covers), "Extended Care
  Arrangements" (prose only), "Personalized Proposals" with one primary button,
  "Request a Proposal".
- **Summaries** (homepage How It Works, service pages): the applicable rates as short
  text lines (name in weight 560, rate and minimum beneath in body size), one sentence on
  preferential pricing, "View Investment Details", and the expenses note.
- **Never:** discount percentages, package totals, effective hourly rates, savings,
  comparison tables (in any disclosure, modal or tooltip), side-by-side pricing cards,
  large or bold dollar figures, colored price containers, badges, crossed-out prices,
  "best value" or "most popular" labels, or more than one button per section.
- Every figure comes from `pricing.ts`. Without a published rate, the page 404s and its
  links disappear.

Reference: `design-references/apple.md` (restraint; information set as text, not
dressed up), §14 (pricing tiers dressed as subscription plans).

## 8. Controls

| Variant | Spec |
|---|---|
| Primary | `--charcoal` fill, paper text, 48px tall, 0 22px padding, radius 4px, weight 560. One per view where possible. |
| Secondary | 1px `--ink` border, transparent, same geometry. Inverts on hover. |
| Small | 40px tall, 15px. The header Contact link only. |
| Text link | Underline at 45% opacity, full on hover. Optional arrow, 0.5em from the text, only where the link leads onward ("View Details"). |

- Press: `scale(0.98)`. Minimum target 44px. On the green band, primary inverts.
- Disclosures: native `<details>`, full-width summary row with a +/– icon, hairlines.
- Focus: 2px solid `--ink` outline, 3px offset; paper-colored on dark bands.

## 9. Header, availability and footer

- **Availability line** above the header on `--stone`: "Booking January & February
  2027" and an "Inquire" link. Expires automatically (`availability.ts`).
- **Header:** wordmark left; About · Services (submenu) · How It Works · Investment
  (only with published rates) · Kind Words (only with testimonials) · Contact (small secondary
  button). Hides on scroll down, returns on scroll up.
- **Services submenu:** the eight services (menu names, so "End of Life") with summaries
  in four columns, then "Ways to
  Work Together" and "All Services". Click/Enter/Space to open, Esc and outside click to
  close.
- **Mobile menu (<1024):** "Menu"/"Close" toggle; full-height panel below the header,
  services as a disclosure, "Contact Ellie" at the bottom. Focus moves in and returns;
  scroll locks only while open.
- **Footer:** charcoal. Wordmark with descriptor and "San Diego, California"; Services,
  Information and Contact columns (Title Case links); Privacy and Terms.
- **"You are safe with me" badge** (Ellie's instruction, 2026-12-19): the rainbow and
  transgender pride flag badge, `public/images/badges/you-are-safe-with-me.webp`, under
  "San Diego, California" in the footer, 64px (72px from 1024px), with descriptive alt
  text. It is the site's one deliberate exception to §3 (no decorative color) and §14
  (no badges): it states who is welcome, not a credential or rating. Use the artwork as
  supplied; don't recolor or redraw it, and don't repeat it elsewhere.

## 10. Forms

Labels above fields, hints below labels, 48px fields with `--field-line` borders and a
4px radius, choice rows as bordered rows (two columns from 768px). Errors: summary at the
top with links, inline text prefixed "Error:" for screen readers, `aria-invalid` and
`aria-describedby`. Success is shown only after the server confirms delivery.

## 11. Photography

- Only photographs with `permission: "approved"` in `src/content/photography.ts` render.
  Never alter a person, apply filters, overlays or generative fill. Crop with
  `object-position` only.
- Ratios: hero ~55% width at native height; service cards 4:5; service openings 4:3;
  features 4:5; arrangements 3:2; portrait 4:5. Square corners.
- The same photograph never appears twice on one page.
- A missing photograph changes the composition; nothing is drawn in its place.
- The only approved photograph today is Ellie's portrait (About). See
  PHOTOGRAPHY_GUIDE.md for the shot list.

## 12. Motion

Permitted: header show/hide, menu fade/slide (8px), accordion height, photograph fade-in,
link underline, button press. 120–500ms with `cubic-bezier(0.2, 0, 0, 1)`. Nothing
continuous, no parallax or scroll effects. `prefers-reduced-motion` makes every change
instant.

## 12.5 The loop line (section divider)

Ellie's own hand-drawn loop line, added at her instruction on 2026-12-19. She drew it
and chose to use it here; it is the site's one shared element with her other work
(CLAUDE.md, Independence). **Use the drawing exactly as supplied** (`public/loop-line.svg`,
1440 × 120, its own ink-texture filter): never redraw, smooth, simplify or substitute it.

- Where: between two plain (paper) sections, replacing the hairline, and between the
  homepage hero and Services. Never on a colored band, inside a section, or between a
  plain section and a band (the color change already divides them).
- How: a full-width `::before` that bleeds off both edges, colored through a CSS mask
  (`--loop-color`, currently `--ink`), height `--loop-height` (60 → 120px), cropped
  with `cover` so the loops keep their drawn proportions at every width.
- Decorative only: invisible to assistive technology; no motion.

## 13. Accessibility

WCAG 2.2 AA is the floor: skip link, landmarks, one h1 per page without skipped levels,
keyboard access to everything, visible focus, 44px targets, measured contrast, reflow at
320px and 200% zoom, reduced motion, labels and fieldsets, announced status.

## 14. Prohibited

Card grids of boxed containers with shadows · rounded photographs · pill labels, tags or
badges · icon containers and decorative icons · gradients, glass, blur blobs ·
chapter numbers or numbered services · small uppercase letter-spaced eyebrows · italic
words in headings · thin oversized serif display · beige and olive as the default palette
· a philosophical manifesto or quotation band · empty columns reserved for absent
images · `min-height: 100vh` sections · stock photography · statistics, trust badges,
review stars · fake testimonials, countdowns, pop-ups, chat widgets · pricing tiers
dressed as subscription plans · public discounts, package totals or savings (§7.5) ·
text over photographs.

## 15. Quality checks

For every visual change: `npm run check`, then render in Chromium
(`scripts/screenshots.mjs`) at 320, 390, 768, 1024, 1440 and 1920, look at the
screenshots, run a keyboard pass and the axe check, and report anything not verified.
A passing build is not evidence of visual quality.

## 16. Adding something new

Write down which existing pattern almost works and why it doesn't, which reference
supports the change, that it breaks nothing in §14, and its mobile composition. Then add
it here in the same change.

*Last revised: 2026-12-19 (redesign; editorial revision with About rebuilt as portrait
plus biography; Investment page revised for discretion).*
