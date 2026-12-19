/**
 * Photography manifest. Every image on the site is read from here.
 *
 * A slot is shown only when BOTH:
 *   - `src` points to a file in /public (e.g. "/images/hero/kitchen-morning.jpg"), and
 *   - `permission` is "approved" (documented public-use permission from everyone
 *     identifiable in the photograph).
 * Otherwise the layout switches to its typographic composition. Nothing breaks and no
 * empty box appears. See PHOTOGRAPHY_GUIDE.md for the full brief for each slot.
 *
 * Never alter people in photographs or apply color filters. Crop with `focal` only.
 */
import type { PhotoSlot } from "./types";

const slot = (s: Omit<PhotoSlot, "src" | "permission"> & Partial<Pick<PhotoSlot, "src" | "permission">>): PhotoSlot => ({
  src: null,
  permission: "pending",
  ...s,
});

export const photos: PhotoSlot[] = [
  // Home
  slot({
    id: "hero",
    placement: "Homepage opening spread, right column, bleeds off the right edge",
    subject: "A lived-in family kitchen in morning light; a caregiver and child preparing food together, hands in frame",
    orientation: "portrait", ratio: "4:5", width: 2000, height: 2500,
    recommendedFile: "/images/hero/kitchen-morning.jpg",
    alt: "",
  }),
  slot({
    id: "opening-detail",
    placement: "Homepage opening statement, small detail beside the text",
    subject: "A quiet domestic detail: folded laundry on a bed, or a bottle drying beside a sink",
    orientation: "portrait", ratio: "4:5", width: 1200, height: 1500,
    recommendedFile: "/images/editorial/folded-laundry.jpg",
    alt: "",
  }),
  slot({
    id: "ellie-portrait",
    placement: "About section, beside the biography",
    subject: "Ellie at home or in a client-like domestic setting, natural light, relaxed, not a corporate headshot",
    orientation: "portrait", ratio: "2:3", width: 1333, height: 2000,
    recommendedFile: "/images/ellie/portrait.jpg",
    // Supplied by Ellie for the About section on 2026-12-19. She is the only person in it.
    // Used exactly as supplied: no retouching, color change or regeneration.
    src: "/images/ellie/ellie-coburn-portrait.jpg",
    permission: "approved",
    alt: "Ellie Coburn outdoors in soft light, smiling, in tortoiseshell glasses and a pale green shirt",
    focal: "50% 28%",
  }),
  slot({
    id: "ellie-detail",
    placement: "About section, small secondary detail",
    subject: "Ellie's hands at work: folding a small garment, writing a list, chopping vegetables",
    orientation: "portrait", ratio: "4:5", width: 1200, height: 1500,
    recommendedFile: "/images/ellie/hands-detail.jpg",
    alt: "",
  }),
  slot({
    id: "philosophy-detail",
    placement: "Philosophy band (deep olive), small documentary photograph",
    subject: "Something warm being prepared in the early morning; steam, a mug, a pot",
    orientation: "portrait", ratio: "4:5", width: 1200, height: 1500,
    recommendedFile: "/images/editorial/morning-pot.jpg",
    alt: "",
  }),

  // Service index, menu and chapter openings
  ...([
    ["postpartum", "postpartum", "A parent resting while a newborn is held nearby; softly lit nursery; a bottle being prepared"],
    ["childhood", "childhood", "A child absorbed in play on a wooden floor, photographed from the child's height"],
    ["housekeeping", "housekeeping", "A freshly made bed with cotton linens in morning light, or a reset kitchen"],
    ["organization", "organization", "A functional pantry or a children's wardrobe in natural materials"],
    ["nourishment", "nourishment", "Hands preparing vegetables on a kitchen counter; ingredients and a pot"],
    ["concierge", "concierge", "Carefully packed luggage, wrapped gifts, or children's things laid out for tomorrow"],
  ] as const).flatMap(([id, dir, subject]) => [
    slot({
      id: `${id}-index`,
      placement: `Homepage service index panel (${id})`,
      subject,
      orientation: "portrait", ratio: "4:5", width: 1600, height: 2000,
      recommendedFile: `/images/${dir}/${id}-index.jpg`,
      alt: "",
    }),
    slot({
      id: `${id}-opening`,
      placement: `Service page chapter opening, full-bleed (${id})`,
      subject,
      orientation: "landscape", ratio: "16:9 (desktop) and 4:5 crop (mobile)", width: 2560, height: 1440,
      recommendedFile: `/images/${dir}/${id}-opening.jpg`,
      alt: "",
    }),
  ]),

  // Plates inside service pages
  slot({
    id: "postpartum-night",
    placement: "Postpartum page, 'Let me take the night' band",
    subject: "A dim nursery at night: a lamp, a swaddle, a bottle on a tray. No faces required",
    orientation: "portrait", ratio: "4:5", width: 1200, height: 1500,
    recommendedFile: "/images/postpartum/night-nursery.jpg",
    alt: "",
  }),
  slot({
    id: "housekeeping-plate",
    placement: "Housekeeping page plate",
    subject: "Folded towels or linens in natural light",
    orientation: "landscape", ratio: "3:2", width: 2400, height: 1600,
    recommendedFile: "/images/housekeeping/folded-linens.jpg",
    alt: "",
  }),
  slot({
    id: "organization-plate",
    placement: "Organization page plate",
    subject: "A pantry with labeled jars and baskets, used, not staged",
    orientation: "portrait", ratio: "2:3", width: 1600, height: 2400,
    recommendedFile: "/images/organization/pantry.jpg",
    alt: "",
  }),
  slot({
    id: "nourishment-plate",
    placement: "Nourishment page plate",
    subject: "A pot of soup on the stove, glass containers of prepared food",
    orientation: "landscape", ratio: "3:2", width: 2400, height: 1600,
    recommendedFile: "/images/nourishment/soup.jpg",
    alt: "",
  }),

  // Signature offerings
  ...(["sunday-reset", "homecoming", "night", "return-home"] as const).map((id) =>
    slot({
      id: `signature-${id}`,
      placement: `Homepage Signature Offerings (${id})`,
      subject:
        id === "sunday-reset" ? "Lunches packed for Monday and a reset kitchen"
        : id === "homecoming" ? "A prepared nursery: changing station, folded infant clothes"
        : id === "night" ? "A nightlight and a bassinet in a quiet room"
        : "Suitcases being unpacked beside a basket of fresh laundry",
      orientation: "portrait", ratio: "4:5", width: 1200, height: 1500,
      recommendedFile: `/images/signature/${id}.jpg`,
      alt: "",
    }),
  ),
];

export type ApprovedPhoto = PhotoSlot & { src: string };

/** Returns the photo only if it has a file, approved permission and alt text. */
export function getPhoto(id: string | undefined): ApprovedPhoto | null {
  if (!id) return null;
  const p = photos.find((x) => x.id === id);
  if (!p || !p.src || p.permission !== "approved" || !p.alt.trim()) return null;
  return p as ApprovedPhoto;
}
