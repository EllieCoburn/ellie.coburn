# DESIGN.md: Ellie Coburn, In Service of Family Life

The visual system for Ellie Coburn's independent family care practice in San Diego. It
governs every page, component and revision. Copy is governed by
[EDITORIAL_GUIDELINES.md](EDITORIAL_GUIDELINES.md). Tokens live in
[`src/styles/tokens.css`](src/styles/tokens.css): change a value there and here together.

Rewritten 2026-12-19 after Ellie's redesign brief. The earlier system (thin oversized
serif, ivory and beige paper, olive pill buttons, chapter numerals, long silences) was
judged to look AI-generated and is retired. Don't reintroduce any of it.

Revised again 2026-12-19 after Ellie's homepage brief: the homepage is an editorial
introduction to the practice, not a service directory. Detail is disclosed
progressively, on the page a visitor chooses (§6, §7.6–§7.8).

---

## 1. Direction

A contemporary, clean, warm professional website: closer to a well-made consumer or
hospitality site than to a printed book. Mostly white, typographically confident,
photography-led wherever approved photographs exist, and quick to scan.

- A visitor understands the practice within five seconds and can find every service
  without reading several hundred words.
- Progressive disclosure: the homepage introduces; each service page, /about,
  /investment, /services, /questions and /inquire carries the detail.
- No viewport of empty paper and no column left empty beside a short heading.
- Warmth comes from photographs and plain, specific copy, not from beige, italics or
  poetic headlines.

References: `design-references/apple.md` (hierarchy, density, product presentation,
restraint) and `design-references/oura.md` (photography-led storytelling, natural
section transitions). Only those two sites could be reviewed live; Aesop, The Row,
Frama, Zara Home, The Newt, The Modern House, Soho House and Tekla were blocked by the
environment's network policy and have **not** been reviewed.

## 2. Wordmark

- "Ellie Coburn" in **Newsreader** (serif, weight 400, optical sizing), slight negative
  tracking. Header 25px (mobile) / 29px (desktop). Footer `clamp(28px, …, 40px)` with
  the descriptor "In Service of Family Life" beneath it in the sans, at least 15px.
- The wordmark is the site's **only serif** (Ellie's instruction, 2026-12-19). Nothing
  else uses Newsreader: not headings, not the About name, not the hero.
- The descriptor appears in the footer, the hero statement and metadata only.

## 3. Color

| Token | Hex | Role |
|---|---|---|
| `--paper` | `#FCFCFA` | Soft white. The page. |
| `--warm` | `#F4F3EF` | Warm white band: About, feature bands. |
| `--stone` | `#EAE9E5` | Natural stone band: the homepage Inquiries & Availability band and service-page Investment bands. |
| `--line` | `#DAD9D3` | Hairlines. Decorative only. |
| `--field-line` | `#8C8E87` | Form field borders (3.2:1). |
| `--ink` | `#292A28` | Soft graphite. Text (14:1). |
| `--charcoal` | `#20211F` | Deep charcoal. Primary buttons, footer. |
| `--muted` | `#5F615B` | Secondary text (6.1:1; 5.2:1 on stone). |
| `--green` | `#596253` | Muted natural green. Unused since "Ways to Work Together" was removed (Ellie, 2026-12-20); kept for a future band. |
| `--green-ink` | `#4E5648` | Green as small text. |
| `--error` | `#9A2E1A` | Errors (7.3:1). |

- Most of every page is `--paper`. Bands change color only when the content changes
  character; never alternate colors just to separate sections.
- No gradients, glass, blur, shadows or decorative color. State is never shown by color
  alone.

## 4. Typography

**Current face: Instrument Sans** (variable, weight 400–700, width 75–100%), self-hosted
via `next/font/local`, for everything except the wordmark (§2). **Provisional:** Ellie has rejected it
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
  sections, which share one interval divided by a 1px `--line` hairline at the top of the
  second section's content.
- Grid: 4 columns under 768 (margin 20, gutter 16), 8 columns 768–1023 (32/24), 12
  columns from 1024 (margin `clamp(40px, 4.2vw, 80px)`, gutter 32). Max content 1680px.
- No `min-height: 100vh` on content sections. No space reserved for missing images.

## 6. Homepage

Five sections, in this order: hero → Services → About Ellie → Kind Words (only with
approved testimonials) → Inquiries & Availability → footer. No announcement bar, no
FAQ, no arrangements, no process steps and no rates on the homepage: they live on
secondary pages (§7.6–§7.8, §7.5, /inquire).

1. **Hero.** Only the statement "In Service of Family Life" (h1), "Private caregiving,
   consultation, and household support throughout San Diego." and one primary button,
   "Explore Services". The `hero` photograph takes cols 6–12 on desktop (about 55%),
   full height of the first screen; 3:2 on tablets; square and edge to edge beneath
   the text on phones. No credentials panel, caption or second button. Without a
   photograph the statement stands alone. The portrait is **not** reused here.
2. **Services.** The heading "Services" and the photographic gallery: seven entries (eight until childcare was removed, 2026-12-20; the last row of four holds three),
   each one 4:5 photograph, the service name and a small arrow, nothing else. The
   whole entry is one link. Four columns from 1024px, two below (square crops from
   600–1023px so the gallery stays short). No summaries, lists, rules, buttons, boxes,
   shadows or numbers. Without photographs the gallery becomes a compact typographic
   index: name and arrow on a hairline, two or four columns.
3. **About Ellie.** Warm band: the approved portrait (4:5) on cols 1–5, then on cols
   7–11 her name and designation (section size, sans), the first paragraph of her
   biography and "Read Full Biography" linking to /about.
4. **Kind Words.** Only with approved testimonials.
5. **Inquiries & Availability.** Stone band: the heading and the current availability
   line (`availability.ts`, expiring automatically) on the left; one sentence, "Inquire
   About Services", "View Investment Details" (only with published rates) and the
   no-obligation note on the right.

## 7. Service pages

- **Introduction:** "Services" crumb, page title (service `title` or `name`), optional
  subtitle, the opening paragraph(s), the service's inquiry button. On the right, the
  opening photograph when approved, otherwise a "What's Included" index of anchors.
- **Sections** (`src/content/services.ts`), chosen by content:
  `groups` (categories in up to three columns, each with an optional description and
  list), `feature` (a warm band with text and optional list or photograph, e.g. Deep
  Cleaning), `approach` (short titled examples), `list` (one list in columns).
- Then "A Note from Ellie" (§7.10), the service's Questions, the stone band with
  Investment (the service's own rate labels, e.g. "Daytime Postpartum Care") and
  "Availability and Inquiries", and "Related Services".
- A heading never sits alone in an empty column.

## 7.10 A Note from Ellie (service pages)

Added 2026-12-20 at Ellie's request, replacing "Scope of Service" (which read as
clinical and made the services seem narrower than they are). A personal letter between
the service's sections and its Questions, a pause from the structured content.

- **Composition:** the `--warm` band (or `--stone` when a warm feature band comes just
  before it, so the two don't merge). From 1024px the letter takes cols 1–6 and a
  photograph chosen for the note's subject (4:5, sticky) cols 8–12, about 55/45; from
  768px cols 1–5 and 6–8 of 8. Below 768px the letter stands alone, with no photograph,
  to keep the section short. Without a photograph the letter stands alone at 36em on
  every width.
- **Photographs:** never Ellie's portrait (Ellie, 2026-12-20). Today each note has a
  Pexels photograph (slot `note-{service}`, §11), shown on the live site too since
  2026-12-20, until Ellie supplies her own.
- **Letter:** "A Note from Ellie" (label size, weight 560, muted, Title Case: a label,
  not an uppercase eyebrow, §14), the heading (section size, sentence case with its full
  stop, as Ellie wrote it), two to four paragraphs at `--t-lead-sm` with 1.6 line
  height, then "Ellie" in weight 560. No handwritten signature exists; don't imitate one.
- **Never:** cards, boxes, rules, bullets, icons, buttons, quotation marks, italics,
  cursive or a second typeface (the serif stays the wordmark's), animation.
- **Almost works:** the homepage About band (§6.3) has the portrait-and-text
  composition, but its text is a biography excerpt with a link; this is a letter with a
  sign-off and no action.
- **Reference:** `design-references/oura.md` (photography-led storytelling, natural
  section transitions).

## 7.9 Service page photograph rows

Added 2026-12-20 at Ellie's request ("5–6 stock photos … on each of the stand alone
pages", preview only). Directly beneath each service page's introduction, a row of five
or six whole photographs in the §7.6 photo-row pattern (`PhotoStrip`): one shared height,
never cropped, square corners, no captions. From 1200px the height is set from the row's
width so every photograph fits, but never below 300px; a row of mostly landscape
photographs scrolls sideways instead, as it does below 1200px. The row continues the
introduction, so no hairline sits above it.

Today these rows hold only stock photographs (§11), shown on the live site too since
Ellie's decision of 2026-12-20.

- **Almost works:** the opening photograph slot (§7) holds one image; Ellie asked for
  several per page.
- **Reference:** `design-references/oura.md` (photography-led storytelling).
- **§14:** whole photographs, no text over them, no rounded corners. Stock on the launched site is Ellie's
  temporary exception (§11).

## 7.6 About page (`/about`)

The approved portrait (4:5, sticky on desktop, cols 1–5) beside the h1 "Ellie Coburn,
M.Ed., PCD(DONA)" and the full approved biography (EDITORIAL_GUIDELINES.md §10), the
first paragraph at lead size. Then, on the warm band, "Education & Professional
Qualifications" (heading cols 1–4) and the four lists in two columns (cols 5–12).
Then Ellie's six family photographs (approved
2026-12-19 and 2026-12-20, /about only) as a **row of whole photographs**: each shown in full, never
cropped, at one shared height. From 1200px the height is set from the row's width so
all fit, but never below 300px (with six photographs the row scrolls); below that the row is 400px (480px from 768px) tall and scrolls sideways
with snap points, bleeding to the screen edge so the next photograph shows. The row is a
focusable, labelled region for keyboard scrolling. Square corners, no captions, no
motion. Beneath the row, Ellie's three-paragraph personal note in body size, starting at
the left margin under the first photograph, at most 40em wide (not pushed to the right
column, which left an empty half-page beside it; Ellie, 2026-12-20), followed by "Inquire About Services"
(Ellie placed the qualifications above the note, 2026-12-20), set as the inquiry
panel (§8.5). (Ellie rejected a hover
accordion that showed partial photographs, 2026-12-20.)

## 7.7 Services page (`/services`)

The h1 "Services", one line ("Each service can be booked on its own or combined…"),
and the same photographic gallery as the homepage. The service-page crumb and "All
Services" links point here. "Ways to Work Together" (named arrangements on a green band)
was removed at Ellie's instruction (2026-12-20); don't reintroduce named arrangements
or bundles.

## 7.8 Questions page (`/questions`)

`/questions` carries the general questions (heading left, accordion right) and links
to each service's own questions. "How It Works" (three steps on /inquire, with a footer
link) was removed at Ellie's instruction (2026-12-20): it repeated the question "What
happens after I inquire?" and the no-obligation note beneath the form.

## 7.5 Investment page (`/investment`) and Investment summaries

Revised 2026-12-19 at Ellie's direction: a boutique practice presents its fees with
discretion. Pricing is easy to find and read, and never visually dominant.

- **Page (redesigned 2026-12-20 from Ellie's brief):**
  1. **Introduction:** the h1 "Investment" (no eyebrow), a lead sentence, one body
     paragraph and "All services begin with a complimentary conversation." in weight 560.
     Compact, so the first row of cards is in view on a laptop. No hairline before the
     cards.
  2. **Service cards:** eight, one per service in service order, with Overnight Newborn
     Care after Postpartum and End-of-Life & Bereavement Support last ("Arranged
     individually" in place of a figure, linking to the inquiry form): four columns from
     1200px, two from 768px, one below, so every row is full. Each card
     is `--warm` on the paper page, with a 1px `--line` edge, the 4px radius, no
     shadow. Inside, in order: the name (card size, weight 560, sans), "Starting at"
     (label size, muted), the figure (subsection size, weight 420, tabular) with
     "/ hour" or "/ session" muted at body size, one muted sentence, and "Explore
     Service →" pinned to the card's bottom edge so links align across a row. Hover
     and focus darken the edge to `--field-line`. Nothing sits beneath the grid
     (Ellie removed the notes there, 2026-12-20).
  3. **"Every Family Is Different":** the warm band in the homepage About composition
     (portrait cols 1–5, text cols 7–11).
  4. **Questions:** heading cols 1–4, accordion (§8 disclosures) on the right.
  5. **Closing:** the inquiry panel (§8.5) with the question heading, one sentence,
     the email address and phone number as text links, and "Contact Ellie".
- **Summaries** (service pages): the applicable starting rates as short
  text lines (name in weight 560, "Starting at $50 per hour, 90-minute minimum" beneath
  in body size), one sentence on
  preferential pricing, "View Investment Details", and the expenses note.
- **Never:** discount percentages, package totals, effective hourly rates, savings,
  comparison tables (in any disclosure, modal or tooltip), tiered or featured
  "plans", oversized or bold dollar figures, colored price containers, badges,
  crossed-out prices, checkmark lists, icons, "best value" or "most popular" labels, or
  more than one button per section. Per-service cards with one starting rate each are
  allowed on /investment only (Ellie, 2026-12-20): they are a list of services, not a
  comparison of plans.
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

## 8.5 Inquiry panel

Added 2026-12-20 at Ellie's request, to close /about with more presence than a lone
button. One `--stone` panel inset within the page margins (square corners, no border or
shadow): "Inquiries & Availability" at subsection size, the current availability line
(when active) and one muted sentence on the left; the primary "Inquire About Services"
button on the right, vertically centered. From 768px text and button sit side by side;
below that the button follows the text. One per page, at the end of the last plain
section only.

- **Almost works:** the homepage Inquiries & Availability band (§6.5) has the same
  content, but as a full-width band with two columns it is too heavy straight after a
  photograph row and a short note.
- **Reference:** `design-references/apple.md` (restraint; one action per view).
- **§14:** no eyebrow, no italic accent in the heading, no pill button, no lavender or
  other new color, no rounded container, no shadow. Ellie's example (a Yalla
  membership banner) used all of these; only its composition was taken, in this
  site's own tokens, to keep the practice separate from Yalla.

## 9. Header, availability and footer

- **No announcement bar.** Availability ("Booking for 2027") appears in
  the homepage's Inquiries & Availability section, at the top of /inquire and in each
  service page's "Availability and Inquiries". It expires automatically
  (`availability.ts`).
- **Header:** wordmark left; About (/about) · Services (submenu) · Investment (only with
  published rates) · Inquire (small secondary button). Nothing else in primary
  navigation. Hides on scroll down, returns on scroll up.
- **Services submenu:** the seven services (menu names, so "End of Life") with summaries
  in four columns, then "All Services" (/services). Click/Enter/Space to open, Esc and outside click to
  close.
- **Mobile menu (<1024):** "Menu"/"Close" toggle; full-height panel below the header,
  About, Services as a disclosure (with All Services),
  Investment, then "Inquire" at the bottom. Focus moves in and returns;
  scroll locks only while open.
- **Footer:** charcoal. Wordmark with descriptor and "San Diego, California"; Services,
  Information (About Ellie, Investment, Questions, Family Portal)
  and Contact columns (Title Case links); Privacy and Terms. "Family Portal" is the
  only way into /portal from the public site; it stays out of the header (§17).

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
  features 4:5; portrait 4:5. Square corners.
- The same photograph never appears twice on one page.
- **Placeholders (temporary, Ellie's instruction, 2026-12-19: "I will add photos
  later, just put placeholder photos").** While `SHOW_PHOTO_PLACEHOLDERS` is true in
  `photography.ts`, an empty slot rendered through `Photo` shows a plain tonal block
  (`--ph-1`…`--ph-4`) at the slot's ratio, hidden from assistive technology. No
  imagery, stock, illustration, text or generated content. Today they fill the hero and
  the service gallery on the homepage and /services. Service pages keep their
  typographic compositions. Replace them with Ellie's photographs, or turn the switch
  off, before launch.
- **Stock photographs (Ellie, 2026-12-20).** First preview-only; then Ellie chose to
  "promote all stock images to production", so they render on every build, the live
  site included, as a temporary exception to §14 until her own photographs replace
  them (`STOCK_PHOTOS=0` turns them all off). Free Pexels photographs fill the gallery
  slots without an approved photograph (`stockPreview` in `photography.ts`, files in
  `public/images/stock/`). Each gives way to an approved photograph in its slot. No
  people in them are presented as Ellie or her clients; no captions.
- **Note photographs (Ellie, 2026-12-20).** Eight more Pexels
  photographs, one beside each service page's "A Note from Ellie" (`note-{service}` in
  `stockPreview`, files in `public/images/stock/notes/`): bedsheets, a toddler at play,
  a window table, a wardrobe nook, kneading dough, a wrapped gift, a book and tea, a
  vase on a windowsill. Consultation's is object-only, like its row.
- **Service page rows (Ellie, 2026-12-20).** Forty-seven more Pexels
  photographs, five or six per service page (`serviceStockRows` in `photography.ts`,
  files in `public/images/stock/services/`), under the same rule (§7.9).
- With placeholders off, a missing photograph changes the composition; nothing is
  drawn in its place, and no paragraphs are added to compensate.
- Approved photographs today: the homepage hero (Ellie with her own child in the kitchen,
  a crop of Ellie's bath photograph chosen by her, 2026-12-20; at her request it no longer
  appears in the /about row), Ellie's portrait
  (homepage About and /about), six
  family photographs (the /about photograph row only), Ellie with her own child (the
  former Infancy & Childhood gallery entry, unused since that service was removed on
  2026-12-20), and a client family's photograph
  in the Postpartum gallery entry (homepage and /services; written permission confirmed
  by Ellie, 2026-12-20). It appears on the live site; the other gallery entries are
  stock.
  See PHOTOGRAPHY_GUIDE.md for the shot list.

## 12. Motion

Permitted: header show/hide, menu fade/slide (8px), accordion height, photograph fade-in,
link underline, button press. 120–500ms with `cubic-bezier(0.2, 0, 0, 1)`. Nothing
continuous, no parallax or scroll effects. `prefers-reduced-motion` makes every change
instant.

## 12.5 Section dividers

Ellie's hand-drawn loop line was removed at her instruction on 2026-12-19 ("remove the
decorative looping divider entirely"). Two plain sections in a row are divided by a
single 1px hairline (§5). Don't reintroduce a decorative divider.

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
images · `min-height: 100vh` sections · stock photography (except the Pexels photographs Ellie approved for empty slots, §11, until her own replace them) · statistics, trust badges,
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

## 17. Family Portal and administration (`/portal`, `/admin`)

Added 2026-12-20 for Ellie's portal brief. Private, signed-in tools, not marketing
pages: same tokens, same sans, the wordmark in the header, no photographs. Styles live
in `src/styles/portal.css`; nothing there introduces a color, typeface or radius that
isn't in §3–§8.

- **Entry:** a "Family Portal" link in the footer's Information column only. The public
  header keeps §9's four items. /portal and /admin are `noindex` and disallowed in
  robots.txt. Ellie's own entry is /admin directly (bookmark it).
- **Shell:** wordmark plus a small area label ("Family Portal" / "Administration") and
  Sign Out; a single row of text tabs beneath (the current one underlined, scrolling
  sideways on phones); content in the site grid; a quiet footer line. Families see
  Overview · Calendar · Invoices · Account, filtered by their access.
- **Figures:** label (small, muted) over a value (card size, weight 560, tabular),
  divided by hairlines. Never boxed, never colored, except "Overdue" in `--error`.
- **Rows:** the list pattern for blocks, invoices and payments: title and muted meta on
  the left, amount and status on the right, a hairline beneath, actions in a line below.
- **Status:** always words ("Paid", "Overdue", "Processing") with a small dot beside
  them. The dot never carries meaning alone (§3).
- **Calendar:** agenda (the default on phones), day (admin), week and month. Weeks
  start on Monday, as recurrence does. Each block has a 3px edge in its service's tone:
  `--ink`, `--green`, `--field-line`, `--muted`, `--green-ink` or `--line`, chosen per
  service in /admin/services. The service name is always written beside it.
- **Forms:** §10 fields in denser grids (two or four columns from 768px); destructive
  actions use a red outline button (`--error`), are inside a closed disclosure, and ask
  for a reason the family will see.
- **Disclosures:** native `<details>` panels with hairlines (§8) for secondary actions
  such as Record a Payment or Void or Replace.
- **Invoices:** the issued invoice is shown from its frozen snapshot, in the same order
  as its PDF. PDFs use Newsreader for the wordmark and Instrument Sans for the rest,
  US Letter, no color but `--muted` text.
- **Email preview:** the plain-text message on a `--warm` panel, exactly as sent.
- **Mobile:** Ellie uses an iPhone. Every admin task works at 390px: tabs scroll,
  grids collapse to one column, and the invoice builder stacks each line.
- **Almost works:** the public site's patterns (§6–§8) carry the visual language, but
  none of them is a list of records with status and actions; rows, figures and the
  calendar are the only new patterns.
- **Reference:** `design-references/apple.md` (restraint; information set as text).
- **§14:** no cards with shadows, no badges or pill labels (status is words), no icon
  containers, no new colors.

*Last revised: 2026-12-20 (§17 Family Portal and administration). Before that, 2026-12-19 (homepage rebuilt as an editorial introduction: photographic gallery, serif wordmark, no loop line or announcement bar; /about, /services and /questions added; temporary placeholder photographs).*
