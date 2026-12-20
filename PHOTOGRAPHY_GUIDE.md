# PHOTOGRAPHY_GUIDE.md: Adding photographs to the site

The site is designed to look finished with **no photographs at all** and to become
richer as approved photographs are added (DESIGN.md §7). Every image slot is optional.
A slot with no approved image changes the composition; it never shows an empty box.

## The rules (non-negotiable)

1. **Permission first.** A photograph is used only with documented public-use permission
   from every identifiable person in it (for children, their parents or guardians).
   Owning the photograph isn't the same as having marketing permission. Don't use
   private client galleries without explicit approval.
2. **No alterations to people.** Never change a person's face, body or skin, never use
   generative fill or AI expansion on people, and never composite people.
3. **No filters.** No colour filters, duotones, overlays, scrims or CSS filters. Crop and
   size only. Edit for honest, true-to-life tone before export.
4. **No stock photography** in Ellie's own shot list. The Pexels photographs now on the
   site (Ellie, 2026-12-20) are temporary stand-ins until her own replace them.
5. **Balance.** Aim for roughly 20% postpartum, 20% infancy & childhood, and 15% each for
   housekeeping, organization, kitchen and pantry, and family concierge. A newborn is never the
   only image representing the practice.
6. **Privacy in the frame.** No house numbers, street signs, school names, documents,
   screens or anything that locates a family.

## Placeholders (temporary)

At Ellie's request (2026-12-19), empty slots on the homepage and /services show plain
tonal placeholder blocks while `SHOW_PHOTO_PLACEHOLDERS` is true in
`src/content/photography.ts`. They contain no imagery. Each disappears as soon as an
approved photograph fills its slot. Before launch, fill the remaining slots or set the
switch to false, and the layouts fall back to their typographic compositions.

## Stock photographs (temporary, on every build since 2026-12-20)

At Ellie's request (2026-12-20), nine free Pexels photographs stand in for the empty
homepage hero and gallery slots on Vercel preview deployments, so the design can be
judged with real images. On 2026-12-20 Ellie chose to show them on the live site too
("promote all stock images to production"); `STOCK_PHOTOS=0` turns them off. Source pages are recorded
in `stockPreview` in `src/content/photography.ts`. They also show the kind of
photograph each slot wants (the shot list below still applies to Ellie's own).

The same rule covers the photograph rows on the seven service pages (Ellie,
2026-12-20): five or six Pexels photographs each, listed in `serviceStockRows`, now on
the live site too. Her own photographs, with documented permission, replace them.

## How to add one

1. Export a JPEG (sRGB, quality ~82) at the size in the table below. Next.js creates
   AVIF/WebP versions automatically.
2. Put it in `public/images/<folder>/`, using the recommended file name.
3. In `src/content/photography.ts`, find the slot and set:
   - `src: "/images/…/file.jpg"`
   - `alt`: describe the moment in under 20 words, without "image of"
     ("Hands folding a small cotton onesie on a linen bed")
   - `focal`: optional `object-position`, such as `"50% 30%"`, to keep faces and hands
     clear of the crop edges
   - `permission: "approved"` **only** when written permission is on file
4. Run `npm run check`, then `node scripts/screenshots.mjs` and look at the result.

A slot shows no photograph until it has a `src`, `permission: "approved"` and non-empty
`alt` (until then, a placeholder or nothing; see above).

## The slots

Slots are defined in `src/content/photography.ts`. Only Ellie's portrait is approved
today.

| Slot id | Where it appears | Ratio · supply at least | Without it |
|---|---|---|---|
| `hero` | Homepage hero, ~55% of the first screen | landscape, 3:2 · 3000×2000 (cropped tall on desktop, 3:2 tablet, square phone) | The statement alone |
| `ellie-portrait` | Homepage About and /about, left column | 4:5 crop · 1333×2000. **In use** (approved 2026-12-19) | Text spans the width |
| `family-1`…`family-4` | /about photograph row only (shown whole, never cropped) | as supplied. **In use** (approved 2026-12-19: Ellie's own children, the other adult agreed, photographer's permission confirmed) | Row hidden |
| `ellie-at-work` | Reserved | 4:5 · 1600×2000 | Not placed |
| `{service}-card` ×8 | Homepage and /services gallery | 4:5 · 1600×2000 (square on tablets) | Compact typographic index |
| `{service}-opening` ×6 | Service page introduction, right column | 4:3 · 2400×1800 | "What's Included" index |
| `postpartum-feature` | Postpartum "Planning Overnight Care" band | 4:5 · 1600×2000 | Text only |
| `housekeeping-feature` | Housekeeping "Deep Cleaning" band | 4:5 · 1600×2000 | Text and list |
| `nourishment-feature` | Kitchen & Pantry "Postpartum Meals" band | 4:5 · 1600×2000 | Text only |

Service ids in slot names: `postpartum`, `childhood`, `housekeeping`, `organization`,
`nourishment`, `concierge`. The same photograph must never appear twice on one page.

## Shot list, in priority order

1. **Hero: Ellie at work in a family home** (landscape 3:2). Kitchen counter, folding
   laundry, or with a child; face visible, natural light. The single biggest
   improvement: it completes the first screen.
2. **Eight service card images** (4:5), roughly equal weight across services:
   a parent resting while Ellie holds a newborn (postpartum); a child absorbed in play,
   from the child's height (childhood); folded linens or a clean, lived-in kitchen
   (housekeeping); an unstaged, organized pantry or closet (organization); food being
   prepared on a stovetop or labeled containers (kitchen and pantry); a packed bag, a calendar
   or gifts being wrapped (concierge); Ellie and a parent talking at a kitchen table
   with notes and children's books, or a calm playroom shelf (consultation); hands
   sorting family photographs or letters, or a handwritten recipe card (end of life).
   For end of life: no hospital, hospice, funeral or cemetery imagery, no stock grief
   photographs, nothing generated, and no identifiable person who is ill.
3. **Housekeeping and Postpartum openings** (4:3): the two pages families compare most.
4. **Deep cleaning feature** (4:5): a bright clean surface, no products as props.
5. **The remaining four openings** and the postpartum and kitchen and pantry features.
6. **Four arrangement images** (3:2).
7. **Ellie at work** (4:5) for a second About or service image.

Client homes or children appear only with written permission recorded as
`permission: "approved"`.

## Character

Documentary, editorial, intimate, natural, honest, warm, textural, softly lit, rich in
tonal depth, true to life. Hands in the middle of doing something. Morning light across
linen. Steam over a pot. A child absorbed in play, seen from the child's height. Never
posed smiles at the camera as the lead image, never commercial cleaning imagery.

*Last revised: 2026-12-19.*
