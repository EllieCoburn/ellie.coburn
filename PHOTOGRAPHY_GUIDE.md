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
4. **No stock photography.**
5. **Balance.** Aim for roughly 20% postpartum, 20% infancy & childhood, and 15% each for
   housekeeping, organization, nourishment and family concierge. A newborn is never the
   only image representing the practice.
6. **Privacy in the frame.** No house numbers, street signs, school names, documents,
   screens or anything that locates a family.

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

A slot shows nothing until it has a `src`, `permission: "approved"` and non-empty `alt`.

## The slots

| Slot id | Where it appears | Ratio · size | Subject brief | Fallback without it |
|---|---|---|---|---|
| `hero` | Homepage opening, right column, bleeding off the edge | 4:5 · 2000×2500 | A lived-in family kitchen in morning light; a caregiver and child preparing food, hands in frame | The contents list of the six chapters |
| `opening-detail` | Beside the opening statement | 4:5 · 1200×1500 | Folded laundry on a bed, or a bottle drying by a sink | Statement on its own |
| `ellie-portrait` | About, beside the biography | 4:5 crop · at least 1300px wide | Ellie at home, natural light, relaxed; not a corporate headshot. **In use:** Ellie's own headshot, supplied and approved 2026-12-19 | Two-column text with a pull sentence |
| `ellie-detail` | About, margin | 4:5 · 1200×1500 | Ellie's hands at work | Pull sentence alone |
| `philosophy-detail` | Philosophy band | 4:5 · 1200×1500 | Something warm being prepared in the early morning | Text only |
| `{service}-index` ×6 | Homepage service index panel (desktop); inline under each row on phones | 4:5 · 1600×2000 (shown 3:2 on phones) | See `photography.ts` for each service's brief | No panel; the service rows run the full width |
| `{service}-opening` ×6 | Service page opening, full bleed | 16:9 · 2560×1440 (cropped to 4:5 on phones; keep the subject central) | As above | Linen band with the introduction set large |
| `postpartum-night` | Postpartum "Let me take the night" band | 4:5 · 1200×1500 | A dim nursery at night; no faces needed | Text only |
| `housekeeping-plate` | Housekeeping page | 3:2 · 2400×1600 | Folded towels or linens in natural light | Caption becomes a statement |
| `organization-plate` | Organization page | 2:3 · 1600×2400 | A used, unstaged pantry | Caption becomes a statement |
| `nourishment-plate` | Nourishment page | 3:2 · 2400×1600 | Soup on the stove, glass containers of food | Caption becomes a statement |
| `signature-*` ×4 | Featured signature offerings | 4:5 · 1200×1500 | Sunday reset, homecoming nursery, night, return home | Text only |

Service ids in slot names: `postpartum`, `childhood`, `housekeeping`, `organization`,
`nourishment`, `concierge`.

## Character

Documentary, editorial, intimate, natural, honest, warm, textural, softly lit, rich in
tonal depth, true to life. Hands in the middle of doing something. Morning light across
linen. Steam over a pot. A child absorbed in play, seen from the child's height. Never
posed smiles at the camera as the lead image, never commercial cleaning imagery.

*Last revised: 2026-12-19.*
