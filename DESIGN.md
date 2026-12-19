# DESIGN.md: Ellie Coburn, In Service of Family Life

The permanent visual system for Ellie Coburn's independent family care practice in San
Diego. It governs every page, component and revision. Where this file and a habit
disagree, this file wins. Where it is silent, follow **§18 Deciding something new**.

- References: [`design-references/oura.md`](design-references/oura.md) (about 70% of the
  direction) and [`design-references/apple.md`](design-references/apple.md) (about 30%).
- Copy: [`EDITORIAL.md`](EDITORIAL.md). Content editing: [`CONTENT_GUIDE.md`](CONTENT_GUIDE.md).
  Photography: [`PHOTOGRAPHY_GUIDE.md`](PHOTOGRAPHY_GUIDE.md).
- Implementation: tokens in [`src/styles/tokens.css`](src/styles/tokens.css). Change a
  value there and here together, never one without the other.

---

## 1. The identity

**A hardcover book about home, family and the everyday work of care, opened slowly.**

Warm uncoated paper. A light serif that speaks in full sentences. A quiet sans for the
facts. Long pauses. Photographs, when they arrive, sit square-cornered on the page like
plates in a monograph. The six services are chapters of one book: each has its own
composition, and all of them share the same paper, type and margins.

From **Oura** it takes warmth, paper, a light and tightly tracked serif, long silences,
close documentary photography, the single dark band, and asymmetric splits where media
bleeds off one edge. From **Apple** it takes precision: a strict type ladder, one
interactive color used sparingly, unmistakable controls, color change as the section
divider, the frosted header on scroll-up, and motion that only confirms what you did.

What makes it *this* site and neither reference:

1. **Book-like, not book-themed.** Pages read like a well-set book: a title, generous
   but purposeful margins, and each service page closing with the next service. There
   are **no chapter numbers, numbered lists of services or small capital labels**.
   Ellie found them artificial ("very AI generated"), and they were removed on
   2026-12-19. Don't reintroduce them.
2. **Deep olive, not blue.** The one action color is drawn from olive branches and
   linen, not from a technology brand.
3. **Typography carries the site on its own.** The site must look finished with no
   photographs at all (§7.4), and become richer as approved photographs are added.
4. **Asymmetry by default.** Text and images sit off-center on a 12-column grid. Centered
   composition is reserved for one moment per page.

---

## 2. Wordmark and lockup

```
Ellie Coburn                 ← Newsreader 400, opsz 72, tracking -0.012em
In Service of Family Life    ← Newsreader 300 italic, 0.62× the name's size, tracking 0
```

- Two lines, **left-aligned on a shared left edge**. Gap between lines: 0.12em of the
  name's size. Never centered except on the favicon and the social preview.
- Header size: name 22px (mobile 20px). Footer size: name `--t-h2`.
- Color: `--walnut` on light surfaces, `--ivory` on dark.
- The descriptor may be dropped in the header on mobile (<480px) to keep the bar quiet;
  it always appears in the footer.
- **Monogram / favicon:** "EC" in Newsreader 400, set tight (-0.06em), walnut on ivory,
  converted to outlines (`src/app/icon.svg`). No circle, crest, leaf or frame.
- The illustrated photography logo is not part of this identity and is not used.

---

## 3. Color

### 3.1 Tokens

| Token | Hex | Role | Contrast (measured) |
|---|---|---|---|
| `--porcelain` | `#FAF8F4` | Form fields; the lightest surface. | |
| `--ivory` | `#F5F2EB` | **Default page background.** Never pure white. | |
| `--linen` | `#EAE5DB` | Second surface: one quiet band per page, hover/active rows. | |
| `--stone` | `#D8D1C4` | Hairline rules and dividers. Decorative only. | |
| `--walnut` | `#302B27` | Body text and headings on light surfaces. | 12.5:1 on ivory |
| `--espresso` | `#39332E` | Dark band and footer surface. | ivory on it 11.1:1 |
| `--deep-olive` | `#4D5344` | **The action color** (primary button fill) and the philosophy band. | ivory on it 7.1:1; on ivory 7.1:1 |
| `--olive` | `#757967` | Decorative only: large chapter numerals ≥ 40px, rules. | 4.0:1 on ivory, never small text |
| `--olive-ink` | `#62665A` | Secondary text, captions, the italic descriptor at small sizes. | 5.3:1 on ivory, 4.7:1 on linen |
| `--tobacco` | `#99765C` | Decorative only: large numerals and accents ≥ 24px. | 3.7:1 on ivory |
| `--tobacco-ink` | `#7E5E46` | Small accent text (index numbers, link underline on hover). | 5.3:1 on ivory |
| `--clay` | `#AC8A79` | Fills and rules only. Never text on light surfaces. | |
| `--clay-numeral` | `#987767` | Postpartum's chapter numeral (≥ 64px only). Clay deepened after an automated contrast check. | 3.6:1 on ivory, 3.2:1 on linen |
| `--stone-on-dark` | `#D8D1C4` | Secondary text on espresso/deep olive. | 8.2:1 on espresso, 5.3:1 on deep olive |

Every pairing used in the site appears above or was measured before use. Values were
refined from the brief's starting palette: olive, tobacco and clay fail AA for body text
on ivory, so each has a darker `-ink` partner for small text.

### 3.2 Service accents

Each service has an accent used **only** for one band or rule on its page. (These
accents once colored large chapter numerals; those numerals are gone, so `--clay-numeral`
and the decorative numeral roles in §3.1 are currently unused.)

| Postpartum | Infancy & Childhood | Housekeeping | Organization | Nourishment | Family Concierge |
|---|---|---|---|---|---|
| clay | olive | stone/linen | tobacco | deep olive | espresso |

### 3.3 Rules

- **One action color.** `--deep-olive` fills at most one button per viewport. Every
  other action is a text link (Oura and Apple each reserve a single color for the
  decisive action).
- **No white, no black.** Darkest is `--walnut`; lightest is `--porcelain`.
- **Color change is the divider.** Moving from ivory to linen, espresso or deep olive
  separates sections. Don't add borders or shadows to do the same job (Apple).
- **No gradients, no blur blobs, no glass.** Atmosphere comes from photographs and paper.
- Dark surfaces (espresso, deep olive) appear **at most twice per page** and never
  back to back.
- Never communicate state with color alone. Pair it with text, weight or an underline.

---

## 4. Typography

### 4.1 Families (two only)

| Role | Family | Fallback | Source |
|---|---|---|---|
| Display and voice | **Newsreader** variable (`opsz` 6–72, `wght` 200–800, roman + italic) | Georgia, serif | OFL 1.1, self-hosted via `next/font/local` |
| Text and interface | **DM Sans** variable (`wght` 100–1000) | system-ui, sans-serif | OFL 1.1, self-hosted via `next/font/local` |

Chosen after rendering both candidate pairings side by side (Newsreader + DM Sans,
Instrument Serif + Instrument Sans) at hero, section and index sizes. Newsreader's light
optical-size cut and true italic gave the warmer, more bookish voice. Instrument Serif's
condensed forms read as fashion, not home. Only the latin subset is shipped, and
Newsreader's weight axis is trimmed to 300–400 (the only weights used), which cut the two
serif files from 279KB to 181KB.

### 4.2 Weights

- Newsreader: **300** for display and headings; **400** for the wordmark, lead
  paragraphs and quotations ≤ 28px; **300 italic** for emphasis and the descriptor.
  Never bold.
- DM Sans: **400** body; **500** buttons and labels (DM Sans 600 is heavy at small sizes;
  500 matches Apple's role for 600 in SF). Nothing else.

### 4.3 Scale (fluid between 375px and 1440px viewports)

| Token | CSS | ≈375 | ≈1440 | Face | Line-height | Tracking |
|---|---|---|---|---|---|---|
| `--t-hero` | `clamp(3.25rem, 1.95rem + 5.6vw, 7.25rem)` | 52px | 116px | Newsreader 300, opsz 72 | 0.98 | -0.032em |
| `--t-section` | `clamp(2.5rem, 1.75rem + 3.2vw, 4.75rem)` | 40px | 76px | Newsreader 300 | 1.02 | -0.026em |
| `--t-service` | `clamp(2.25rem, 1.7rem + 2.3vw, 3.625rem)` | 36px | 58px | Newsreader 300 | 1.04 | -0.022em |
| `--t-sub` | `clamp(1.5rem, 1.25rem + 1vw, 2.25rem)` | 24px | 36px | Newsreader 300 | 1.15 | -0.014em |
| `--t-lead` | `clamp(1.25rem, 1.1rem + 0.6vw, 1.625rem)` | 20px | 26px | Newsreader 400 | 1.38 | -0.006em |
| `--t-body` | `clamp(1.0625rem, 1rem + 0.25vw, 1.1875rem)` | 17px | 19px | DM Sans 400 | 1.6 | 0 |
| `--t-small` | `clamp(0.9375rem, 0.9rem + 0.15vw, 1.0625rem)` | 15px | 17px | DM Sans 400 | 1.55 | 0 |
| `--t-nav` | `0.9375rem` | 15px | 15px | DM Sans 400 | 1.2 | 0.005em |
| `--t-index` | `0.9375rem` | 15px | 15px | DM Sans 500, sentence case | 1.3 | 0 |

Rules:

- **Tight display tracking is mandatory.** Oura's live hero is -0.05em; this site uses
  -0.032em at hero size, relaxing as size drops. Never track serif text positively.
- **Body never below 17px** (Apple's "reading, not scanning").
- **Measure:** body max `36rem`; leads max `32rem`; headings use `text-wrap: balance`,
  body uses `text-wrap: pretty` to avoid orphans. Break display lines by hand where a
  balanced break still reads badly.
- **Serif for feeling, sans for facts** (Oura). Headlines, statements, quotations, service
  names and leads are Newsreader. Lists of inclusions, prices, labels, FAQ answers, forms,
  navigation and buttons are DM Sans.
- **Italic is rare.** The hero ("In Service of *Family* Life") is the only heading with
  an italic word. An italic word in every heading reads as a template; leave headings
  roman. Italic stays available inside sentences and for the service name above a
  service page's headline.
- `--t-index` is a small **sentence-case** label in DM Sans 500, never uppercase or
  letter-spaced. It's for column headings in the footer, "Often paired with", "Next" and
  form groups, never as an eyebrow above a section heading (§16).
- Numerals in indexes and prices: `font-variant-numeric: tabular-nums lining-nums`.

---

## 5. Space and rhythm

### 5.1 Scale (8px base)

`--s-1` 4 · `--s-2` 8 · `--s-3` 12 · `--s-4` 16 · `--s-5` 24 · `--s-6` 32 · `--s-7` 48 ·
`--s-8` 64 · `--s-9` 96 · `--s-10` 128 · `--s-11` 192

### 5.2 Three intervals between sections

| Interval | Token | Mobile | Desktop | Use when… |
|---|---|---|---|---|
| **Breath** | `--gap-breath` | 40px | 64px | The next section continues the same thought. |
| **Chapter** | `--gap-chapter` | 64px | 112px | A new subject begins. Default. |
| **Silence** | `--gap-silence` | 88px | 152px | Before a single closing line. Once per page. |

Tightened on 2026-12-19 (from 64/96/128 mobile and 104/168/232 desktop) after Ellie
found the spacing bizarre: the gaps were large enough to read as missing content.

- **No two consecutive gaps use the same interval**, unless one of them sits on a color
  change.
- Sections on a colored band use internal padding equal to the chosen interval and sit
  flush (0 gap) against neighbors: the color change is the divider (Apple).
- Inside a section: label → heading `--s-5`; heading → lead `--s-5`; lead → body `--s-5`;
  body → action `--s-7`; list items `--s-3`.
- Avoid excessive empty scrolling: no viewport may be more than ~70% empty paper unless
  it is the single Silence interval.

---

## 6. Grid and composition

### 6.1 Grid

| | <768 | 768–1023 | ≥1024 |
|---|---|---|---|
| Columns | 4 | 8 | 12 |
| Outer margin | 22px | 40px | `clamp(48px, 5.6vw, 104px)` |
| Gutter | 16px | 24px | 32px |
| Max content width | — | — | 1560px; margins absorb the rest |

### 6.2 Composition patterns (the vocabulary)

**A. Spread.** The homepage opening. Without a photograph: the display statement runs
across the page on one line; beneath it, on the same left edge (cols 1–6), the supporting
line, the service line, one primary button and one text link. With an approved hero
photograph, the text takes cols 1–7 and the photograph bleeds off the right edge
(cols 9–12). Mobile: everything stacked, then the photograph (4:5, full-bleed).

**B. Service opening.** Service pages. The service name in Newsreader 300 italic at
`--t-sub` in `--olive-ink`, then the editorial headline in `--t-section`, both from col 1
and inside the `h1`. Followed by a
full-bleed landscape photograph (16:9 desktop, 4:5 mobile) or, without one, a
linen band holding the introduction set large in `--t-lead`.

**C. Plate.** One photograph on cols 1–7 or 6–12 (never the same side twice in a row),
native ratio, with text in the remaining columns aligned to the photograph's **bottom**
edge. Without a photograph, the text spans cols 1–9 and the pattern becomes D.

**D. Statement.** A single serif sentence in `--t-section` or `--t-sub`, left-aligned from
col 1 (or from col 5 for a deliberate right-hand statement). Nothing else.

**E. Index.** Text rows separated by `--stone` hairlines: a serif name and a DM Sans
detail, no numbers. Used for the service index, pricing and signature offerings.
**Replaces card grids.** Without photographs the rows run the full width. Once any
service has an approved index photograph, the rows take cols 1–7 and a sticky panel on
cols 9–12 shows the photograph of the focused/hovered row.

Text starts at the page's left edge (col 1) unless it sits beside something. A text
block indented into the middle of the page with nothing to its left reads as a mistake.

**F. Ledger.** Two or three columns of DM Sans lists under small serif subheads, used for
service inclusions. Columns are unequal (e.g. 5/4/3) and top-aligned, never boxed.

**G. Band.** A full-bleed espresso, deep-olive or linen section for one reflective
moment (philosophy, "Let me take the night."). Text in ivory on dark bands. At most two
dark bands per page, never consecutive.

**H. Margin note.** A body column (cols 4–9) with short notes set in `--t-small`
`--olive-ink` in the margin column (cols 10–12), aligned to the paragraph they annotate.
Used for scope clarifications ("Agreed in advance") and practical examples.

**I. Centered.** The only centered composition: the closing invitation. Once per page.

### 6.3 Rules

- Left alignment is the default. Centered text only in pattern I, and for lines of six
  words or fewer.
- Don't use the same pattern twice in a row. Don't alternate two patterns more than twice.
- Every page includes at least one asymmetric composition (A, B, C, E with panel, or H).
- **Text never sits on top of a photograph.** Words go beside or below.

---

## 7. Photography

### 7.1 Character

Documentary, editorial, intimate, natural, honest, warm, textural, softly lit, rich in
tonal depth, true to life. Hands in the middle of doing something. Morning light across
linen. Steam over a pot. A child absorbed in play, seen from the child's height. Never
staged perfection, never posed smiles at the camera as the lead image, never commercial
cleaning imagery, never stock.

### 7.2 Balance across the six services

Aim for roughly 20% postpartum, 20% infancy & childhood, 15% each housekeeping,
organization, nourishment and family concierge. A newborn is never the only image that
represents the practice.

### 7.3 Ratios, crops and treatment

| Slot | Desktop | Mobile |
|---|---|---|
| Spread (A) | 4:5 portrait, bleeding right | 4:5 full-bleed |
| Chapter opening (B) | 16:9 full-bleed, max-height 86svh | 4:5 full-bleed |
| Plate (C) | native 3:2 or 2:3 | native |
| Index panel (E) | 4:5 | inline 3:2 under each row |
| Portrait of Ellie | 4:5 | 4:5 |
| Detail (hands, objects) | 4:5 | 4:5 |

Square (1:1) crops are not used: they read as social media tiles.

- `border-radius: 0`, no shadows, overlays, scrims, duotones or CSS filters. **Never alter
  a photograph's color or any person in it.** Crop and size only, with `object-position`
  set per image to keep faces and hands clear of edges.
- `next/image` with explicit `sizes`, AVIF/WebP, lazy below the fold, `priority` for the
  first image in view.
- Alt text describes the moment ("Hands folding a small cotton onesie on a linen bed"),
  never the file or the service.

### 7.4 When no approved photograph exists

Every photograph slot is optional and is read from `src/content/photography.ts`. A slot
without an approved image **changes the composition**. It never shows a grey box, a
broken image, a filename or an empty rectangle:

- Spread → the title runs full width with the text stacked beneath it on the left.
- Service opening → the linen introduction band.
- Plate → becomes a Statement (D) or widens the text.
- Index panel → no panel; the index rows run full width.
- Portrait of Ellie → the About section becomes a two-column text spread with a pull
  sentence in the margin. (Ellie's portrait was supplied and approved on 2026-12-19, so
  About now shows it on cols 1–5 with the biography on cols 7–12.)

---

## 8. Navigation

### 8.1 Header

- Height 76px desktop, 64px mobile, `--ivory`, no border.
- Left: the lockup (§2).
- Right (≥1024px): `About` · `Services` · `Signature Offerings` · `Investment` ·
  `Kind Words` (only when approved testimonials exist) · **`Inquire`**. DM Sans
  `--t-nav`, `--walnut`, 28px apart. `Inquire` is the conversion action, set as a small
  outlined pill (1px walnut, 40px tall). It's the only bordered item in the header and
  never filled, so it never competes with the page's primary button.
- **Services** opens an editorial submenu: a single panel on ivory, a hairline above,
  the six services as a list in Newsreader 300 `--t-sub`, each with its
  one-line descriptor in DM Sans `--t-small`, and "All services" at the end. One
  photograph may sit to the right when approved. Opens on click/Enter/Space (not hover
  alone), closes on Esc, outside click or focus leaving; `aria-expanded` and
  `aria-controls` set. Not a mega-menu: no columns of links, no icons, no promos.
- Behavior (Apple): the header scrolls away and reappears when the user scrolls up, on
  ivory at 92% with `backdrop-filter: saturate(160%) blur(18px)`.
- Availability notice (§13) sits **above** the header as a single quiet line.

### 8.2 Mobile menu (<1024px)

- Toggle: the word "Menu" / "Close" (DM Sans 500, 15px), 44×44px target, `aria-expanded`.
- Full-height ivory panel under the header. Links in Newsreader 300 `--t-sub` with 8px
  between rows; "Services" is a disclosure that expands the six chapters inline. The
  `Inquire` button and, when configured, "Text Ellie" sit at the bottom, within thumb
  reach.
- Focus moves into the panel on open and returns to the toggle on close; Esc closes;
  background scroll is locked only while the panel is open and always released on close
  or route change.

### 8.3 Footer

`--espresso` band, ivory text.
- Top: the closing line "I look forward to getting to know your family." in
  `--t-section`, then the lockup.
- Three short columns in DM Sans: **Services** (six chapters), **Information** (About,
  Signature Offerings, Investment, Kind Words when available, FAQ), **Connect**
  (Inquire, plus Email / Text / Instagram only when configured).
- Bottom row: "San Diego, California", Privacy, Terms, © current year.
- No newsletter, no social icon row, no badges.

---

## 9. Interactive elements

### 9.1 Buttons and links

| Variant | Spec |
|---|---|
| **Primary** | `--deep-olive` fill, `--ivory` text, DM Sans 500 16px, height 52px, padding 0 28px, radius 999px. One per viewport. |
| **Primary on dark** | `--ivory` fill, `--walnut` text, same geometry. |
| **Header pill** | Transparent, 1px `--walnut` border, 40px tall, DM Sans 500 15px. Header only. |
| **Text link** | `--walnut` text with a 1px `--stone` underline at 0.28em offset; on hover/focus the underline becomes 1.5px `--tobacco-ink`. May end in "→". |

- Pills mean action, and only action: no pill labels, tags or badges (§16).
- Press: `transform: scale(0.97)` over 120ms (Apple, softened).
- Hover (pointer devices only): primary darkens to `#40463A`. No lift, no shadow.
- Minimum target 44×44px.

### 9.2 Accordions (FAQ, ledgers, expandable offerings)

Native `<details>/<summary>`. Summary row: Newsreader 300 `--t-lead` (FAQ) or DM Sans 500
(ledgers), with a typographic "+" / "–" at the right in `--olive-ink`, a full-width hit
area, hairline between rows. Open/close animates height with `interpolate-size` where
supported and is instant under reduced motion.

### 9.3 Forms

- Labels above fields, always visible, DM Sans 500 15px. Hints in `--olive-ink` 15px.
- Text fields: `--porcelain` fill, 1px `--stone` border, 2px `--walnut` bottom border on
  focus, radius 0, height 52px, DM Sans 17px. Textarea min-height 160px.
- Choice groups (services, frequency): large selectable rows. A native checkbox/radio,
  visually restyled as a 20px square/circle in walnut, beside the label in Newsreader
  `--t-lead`. They're laid out as an index, not pills.
- Errors: text below the field in `#8C2F1C` (6.4:1 on ivory), prefixed "Error:" for screen
  readers, `aria-invalid`, `aria-describedby`; an error summary at the top of the form
  with links to each field; focus moves to the summary.
- Status messages use `role="status"` / `role="alert"`.

### 9.4 Focus

`outline: 2px solid var(--walnut); outline-offset: 3px;` on `:focus-visible` everywhere;
`--ivory` on dark bands. Never removed without replacement.

---

## 10. Motion

| Token | Value |
|---|---|
| `--ease` | `cubic-bezier(0.2, 0, 0, 1)` |
| `--dur-press` | 120ms |
| `--dur-ui` | 220ms (links, menu, submenu, accordion) |
| `--dur-image` | 600ms (index panel crossfade, photo reveal) |

- Permitted: photograph fade-in, index panel crossfade, accordion height, menu
  opacity/translate (8px), header show/hide, link underline.
- Not permitted: parallax, scroll-jacking, custom cursors, text splitting, counters,
  marquees, loading screens, continuous animation, autoplay video.
- `prefers-reduced-motion: reduce` turns all of these into instant changes.

---

## 11. Elevation and shape

- **No shadows** anywhere, except the submenu panel's 1px `--stone` top rule.
- Radius: `0` for everything, `999px` for buttons only.
- Hairlines: 1px `--stone` on light surfaces, `rgba(245,242,235,0.16)` on dark.

---

## 12. Responsive behavior

Breakpoints: 480 · 768 · 1024 · 1280 · 1440 · 1728. Verified at 320, 375, 390, 430,
768, 1024, 1280, 1440, 1728 and 1920.

**Mobile is composed, not collapsed:**

- Spread: statement, supporting line, buttons stacked full-width (primary first), then
  a full-bleed 4:5 photograph when one is approved.
- Service index: each row shows name and descriptor directly (no hover reliance);
  photographs, when present, sit inline under each row at 3:2.
- Ledgers become single columns with the small serif subheads kept.
- Margin notes (H) drop below their paragraph, indented 16px with a 1px `--stone` rule.
- Forms are single column; choice rows are full-width 56px targets.
- The bottom of every service page keeps a visible inquiry action without a sticky bar.
- Remove before shrinking: if an element doesn't earn its place at 375px, hide it there
  with a comment explaining why.
- No horizontal overflow at 320px.

---

## 13. Availability notice

A single line above the header on `--linen`, DM Sans 15px, `--walnut`: the configured
message followed by a text link ("Inquire"). Height 40px; wraps to two lines on mobile
rather than truncating. No color burst, no icon, no close button, no countdown.
Configured in `src/content/availability.ts` (dates evaluated in America/Los_Angeles).

---

## 14. Accessibility (non-negotiable)

WCAG 2.2 AA target: skip link; landmarks; one `h1` per page with no skipped levels;
keyboard access to every control; visible focus; 44px targets; contrast per §3.1; text
reflows at 320px and resizes to 200%; reduced motion honored; no hover-only
information; forms with programmatic labels, grouped choices in `fieldset/legend`,
error association and announced status. Automated checks are not a compliance claim.

---

## 15. Consistency across pages

Shared everywhere: header, availability line, footer, ivory paper, type scale, intervals,
the action color, focus ring. Varied per page: which patterns appear
and in what order. Each service page uses at least three patterns no other service page
uses in the same order (see the recipes in `src/content/services.ts`).

---

## 16. Prohibited patterns

Banned unless a functional or editorial reason is written in a code comment next to the
exception **and** noted in the commit.

| Prohibited | Use instead |
|---|---|
| Card grids of any column count; six identical service cards; bento grids | Index (E), Ledger (F) |
| Rounded rectangles on images, sections, containers; rounded photographs | Square corners, color bands |
| Floating white/beige cards with soft shadows | Content directly on paper |
| Pill-shaped labels, tags, chips, badges | Nothing, or `--t-index` text |
| Icon containers, floating circular icons, decorative Lucide/Heroicons | Words |
| Alternating image-left/image-right rows | Vary patterns (§6.3) |
| An eyebrow above every heading | Index labels only where they index |
| Chapter numbers (01–06), numbered service lists, giant decorative numerals | Names alone |
| Small uppercase letter-spaced labels ("SERVICES", "ABOUT") | Nothing, or a sentence-case `--t-index` label where a column needs a heading |
| An italic word in every heading | Roman headings; italic in the hero only |
| Text blocks indented into the middle of the page with nothing beside them | Start at col 1 |
| Gradients, mesh gradients, glassmorphism, blur blobs | Paper and bands |
| SaaS landing architecture (hero → logos → features → testimonials → pricing tiers → FAQ → CTA) | Chapters built from §6.2 |
| Identical spacing between sections | Three intervals (§5.2) |
| Decorative shapes, florals, botanical line art, hearts, stars, sparkles, rainbows, butterflies, cartoon babies, pregnant silhouettes, emoji | Nothing |
| Handwritten or script fonts | Newsreader italic |
| Repeated centered headings, symmetrical layouts | Left-aligned, asymmetric |
| A call to action after every section | One invitation per page plus header and footer |
| Statistics, trust badges, award logos, review stars, "as seen in" | Nothing, unless verified and approved |
| Fake testimonials, fake scarcity, countdowns, pop-ups, chat widgets | Nothing |
| Pricing comparison tables, subscription tiers | Index rows |
| Stock photography | Ellie's approved photography, or typography (§7.4) |
| Default Tailwind/shadcn styling (rounded-lg, shadow-sm, slate greys, `Inter`) | Tokens here |
| Text over photographs | Captions beside or below |

---

## 17. Quality assurance

For every substantial visual change:

1. Render in a real browser (Playwright/Chromium) at **320, 375, 390, 430, 768, 1024,
   1280, 1440, 1728, 1920**: full-page screenshots of the homepage and every changed
   page, then look at them. `npm run build` passing is not evidence of visual quality.
   `scripts/screenshots.mjs` does this.
2. **Round one: composition, hierarchy, identity.** Does each screenshot read as this
   book? Is the first look clear?
3. **Round two: typography, spacing, photography, responsiveness, rhythm.** Line breaks,
   orphans, intervals, crops, mobile recomposition, overflow.
4. **Round three: removal.** Check against §16; delete what doesn't earn its place.
5. Keyboard pass; reduced-motion pass; contrast spot-checks.
6. If browser rendering is unavailable, say so. Never claim a visual check that didn't
   happen.

---

## 18. Deciding something new

Before adding a component, pattern, color or convention, write down (commit message or
PR):

1. Which pattern in §6.2 almost does this, and why it's insufficient.
2. Which reference supports it (cite a section of `design-references/`).
3. That it violates nothing in §16.
4. Its mobile composition.

Then add it to this file in the same change.

---

## 19. Influence map

| Decision | Oura (≈70%) | Apple (≈30%) |
|---|---|---|
| Warm paper ground, never white | ● | |
| Light, tightly tracked serif display | ● | tracking discipline |
| Serif for feeling, sans for facts | ● | |
| 17–19px body, strict weight ladder | | ● |
| One action color, once per view | ● | ● |
| Pill = action, only action | ● | ● |
| Long silences, three intervals | ● | |
| Color change as divider | dark band | ● tiles |
| Close documentary photography | ● | |
| Asymmetric split, media bleeding off an edge | ● | |
| Frosted header on scroll-up | | ● |
| `scale()` press feedback | | ● |
| Hairline index rows, accordion precision | footer lists | ● |
| Book-like pacing, olive action, square plates, typography-only resilience | **this site's own** | |

*Last revised: 2026-12-19 (numbers, small capital labels and heading italics removed;
intervals tightened; Ellie's portrait added). Update this date and §19 whenever the
system changes.*
