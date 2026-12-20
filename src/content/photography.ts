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
    placement: "Homepage hero, right 55% of the first screen. Until supplied, the hero shows a short text introduction instead (the portrait is reserved for About)",
    subject: "Ellie at work in a real family home, in natural light: at a kitchen counter, folding laundry, or with a child, face visible",
    orientation: "landscape", ratio: "5:4 (desktop crop) and 4:5 (mobile crop); supply 3:2 or larger", width: 3000, height: 2000,
    recommendedFile: "/images/hero/ellie-at-home.jpg",
    alt: "",
  }),
  slot({
    id: "ellie-portrait",
    placement: "Homepage About section, left column beside the biography",
    subject: "Ellie, relaxed, in natural light. Not a corporate headshot",
    orientation: "portrait", ratio: "2:3", width: 1333, height: 2000,
    recommendedFile: "/images/ellie/portrait.jpg",
    // Supplied by Ellie on 2026-12-19. She is the only person in it.
    // Used exactly as supplied: no retouching, color change or regeneration.
    src: "/images/ellie/ellie-coburn-portrait.jpg",
    permission: "approved",
    alt: "Ellie Coburn outdoors in soft light, smiling, in tortoiseshell glasses and a pale green shirt",
    focal: "50% 30%",
  }),
  // About page family photographs (a row of whole photographs). Supplied by Ellie on
  // 2026-12-19, who confirmed that the children are her own (no foster placements),
  // that the other adult in the beach photograph agreed to appear, and that she has the
  // photographer's permission for commercial use. Resized and stripped of metadata only.
  // Never name the people in them, and never reuse these outside /about.
  ...([
    ["family-1", "Ellie kneeling beside a toddler choosing pumpkins at a pumpkin patch in afternoon sun", 1333, 2000, "35% 62%"],
    ["family-2", "Ellie in a sunlit kitchen, holding up a handful of bubbles to a baby bathing in the sink", 1333, 2000, "55% 62%"],
    ["family-3", "Ellie holding a small child among desert boulders while another child hugs her leg", 1440, 1440, "50% 45%"],
    ["family-4", "Ellie, another adult and two smiling children standing barefoot on a beach at sunset", 1333, 2000, "50% 58%"],
  ] as const).map(([id, alt, width, height, focal]) =>
    slot({
      id,
      placement: "About page, family photographs row (shown whole, never cropped)",
      subject: "Ellie with family, as supplied",
      orientation: width === height ? "square" : "portrait",
      ratio: width === height ? "1:1" : "2:3",
      width, height,
      recommendedFile: `/images/ellie/${id}.jpg`,
      src: `/images/ellie/${id}.jpg`,
      permission: "approved",
      alt,
      focal,
    }),
  ),
  slot({
    id: "ellie-at-work",
    placement: "Not currently placed. Reserved for a future About or service page photograph of Ellie at work",
    subject: "Ellie's hands at work, or Ellie with a baby or child in a home setting",
    orientation: "portrait", ratio: "4:5", width: 1600, height: 2000,
    recommendedFile: "/images/ellie/at-work.jpg",
    alt: "",
  }),

  // Services collection (homepage, 4:5) and service page openings (landscape)
  ...([
    ["postpartum", "postpartum", "A newborn being held or fed; a bottle being prepared in soft daylight. Parents' faces optional"],
    ["childhood", "childhood", "A child absorbed in play on the floor, photographed from the child's height"],
    ["housekeeping", "housekeeping", "A freshly made bed with cotton linens, or a clean, lived-in kitchen in daylight"],
    ["organization", "organization", "A wardrobe or playroom shelf in use: baskets, folded clothes, children's things within reach"],
    ["nourishment", "nourishment", "Hands preparing vegetables at a kitchen counter; a pot on the stove; an organized pantry shelf with labeled jars"],
    ["concierge", "concierge", "Luggage being packed for a family trip, wrapped gifts, or a calendar and lists on a kitchen table"],
    ["consultation", "consultation", "Ellie and a parent in conversation at a kitchen table with notes and children's books; a calm, organized nursery or playroom shelf"],
    // No hospital, hospice, funeral or cemetery imagery, no stock grief photographs and
    // nothing generated (PHOTOGRAPHY_GUIDE.md).
    ["end-of-life", "end-of-life", "Hands sorting family photographs or letters at a table; a recipe card in handwriting; a tidy, quiet kitchen in daylight"],
  ] as const).flatMap(([id, dir, subject]) => [
    slot({
      id: `${id}-card`,
      placement: `Homepage services collection and Services menu (${id})`,
      subject,
      orientation: "portrait", ratio: "4:5", width: 1600, height: 2000,
      recommendedFile: `/images/${dir}/${id}-card.jpg`,
      alt: "",
    }),
    slot({
      id: `${id}-opening`,
      placement: `Service page introduction, right column (${id})`,
      subject,
      orientation: "landscape", ratio: "4:3", width: 2400, height: 1800,
      recommendedFile: `/images/${dir}/${id}-opening.jpg`,
      alt: "",
    }),
  ]),

  // Feature bands inside service pages
  slot({
    id: "postpartum-feature",
    placement: "Postpartum page, 'Planning Overnight Care' band",
    subject: "A dim nursery at night: a lamp, a swaddle, a bottle on a tray. No faces required",
    orientation: "portrait", ratio: "4:5", width: 1600, height: 2000,
    recommendedFile: "/images/postpartum/night-nursery.jpg",
    alt: "",
  }),
  slot({
    id: "housekeeping-feature",
    placement: "Housekeeping page, 'Deep Cleaning' band",
    subject: "A bright, clean bathroom or kitchen detail: a wiped counter, a clean sink, folded towels. No cleaning products as props",
    orientation: "portrait", ratio: "4:5", width: 1600, height: 2000,
    recommendedFile: "/images/housekeeping/deep-clean.jpg",
    alt: "",
  }),
  slot({
    id: "nourishment-feature",
    placement: "Kitchen & Pantry page, 'Postpartum Meals' band",
    subject: "Labeled containers of prepared food in a refrigerator, or a breakfast plate on a tray",
    orientation: "portrait", ratio: "4:5", width: 1600, height: 2000,
    recommendedFile: "/images/nourishment/prepared-meals.jpg",
    alt: "",
  }),

  // Signature offerings
  ...(["sunday-reset", "homecoming", "night", "return-home"] as const).map((id) =>
    slot({
      id: `signature-${id}`,
      placement: `Homepage "Ways to Work Together" (${id})`,
      subject:
        id === "sunday-reset" ? "Lunches packed for Monday and a reset kitchen"
        : id === "homecoming" ? "A prepared nursery: changing station, folded infant clothes"
        : id === "night" ? "A nightlight and a bassinet in a quiet room"
        : "Suitcases being unpacked beside a basket of fresh laundry",
      orientation: "landscape", ratio: "3:2", width: 1800, height: 1200,
      recommendedFile: `/images/signature/${id}.jpg`,
      alt: "",
    }),
  ),
];

/**
 * Placeholder photographs (Ellie's instruction, 2026-12-19: "I will add photos later,
 * just put placeholder photos"). While true, a slot without an approved photograph
 * shows a plain tonal block at the slot's ratio, so the photographic composition can be
 * reviewed. Placeholders contain no imagery and nothing generated, and are hidden from
 * assistive technology. Set to false before launch if any slot is still empty: each
 * layout then falls back to its compact typographic composition (DESIGN.md §11).
 */
export const SHOW_PHOTO_PLACEHOLDERS = true;

/**
 * Stock preview photographs (Ellie's decision, 2026-12-20: "preview only"). Free
 * Pexels photographs (pexels.com/license) stand in for empty homepage slots so the
 * design can be judged with real images. They render ONLY on Vercel preview
 * deployments, or locally with STOCK_PREVIEW=1. Never on production
 * (VERCEL_ENV=production) or any other build, so they can't reach the launched site,
 * and DESIGN.md §14 (no stock photography) still holds there. Each disappears as soon
 * as an approved photograph fills its slot. People shown are Pexels models, never
 * presented as Ellie or her clients; no names or captions.
 */
export const STOCK_PREVIEW_ENABLED =
  process.env.VERCEL_ENV === "preview" || process.env.STOCK_PREVIEW === "1";

interface StockPhoto {
  src: string;
  width: number;
  height: number;
  alt: string;
  focal?: string;
  /** The Pexels page the photograph came from. */
  source: string;
}

const stock = (slot: string, id: number, width: number, height: number, alt: string, focal?: string): [string, StockPhoto] => [
  slot,
  { src: `/images/stock/${slot.replace(/-card$/, "")}-pexels-${id}.jpg`, width, height, alt, focal, source: `https://www.pexels.com/photo/${id}/` },
];

export const stockPreview: Record<string, StockPhoto> = Object.fromEntries([
  stock("hero", 34483129, 2000, 2667, "Morning sunlight across a white kitchen counter with a coffee maker and sink", "50% 55%"),
  stock("postpartum-card", 30012172, 1400, 2100, "A sleeping newborn swaddled in an ochre wrap in a woven basket"),
  stock("childhood-card", 3933255, 1400, 2100, "A toddler sitting on the floor playing with wooden blocks", "50% 60%"),
  stock("housekeeping-card", 5858237, 1400, 2100, "White bed linens and pillows in soft daylight"),
  stock("organization-card", 8581052, 1400, 933, "Woven storage baskets on a white shelf", "30% 50%"),
  stock("nourishment-card", 8580742, 1400, 2100, "Glass jars of grains and pasta arranged on pantry shelves"),
  stock("concierge-card", 9185832, 1400, 2100, "Hands packing folded clothes into a suitcase"),
  stock("consultation-card", 34250126, 1400, 2101, "Children's books stacked on a wooden bookshelf"),
  stock("end-of-life-card", 9107394, 1400, 1050, "An old sepia photograph resting on handwritten letters", "62% 50%"),
]);

/** A stock preview photograph for an empty slot, only where previews are enabled. */
export function getStockPreview(id: string | undefined): StockPhoto | null {
  if (!id || !STOCK_PREVIEW_ENABLED || getPhoto(id)) return null;
  return stockPreview[id] ?? null;
}

export type ApprovedPhoto = PhotoSlot & { src: string };

/** Returns the photo only if it has a file, approved permission and alt text. */
export function getPhoto(id: string | undefined): ApprovedPhoto | null {
  if (!id) return null;
  const p = photos.find((x) => x.id === id);
  if (!p || !p.src || p.permission !== "approved" || !p.alt.trim()) return null;
  return p as ApprovedPhoto;
}

/** True when the slot will show something: an approved photograph or a placeholder. */
export function hasPicture(id: string | undefined): boolean {
  return !!getPhoto(id) || !!getStockPreview(id) || (!!id && SHOW_PHOTO_PLACEHOLDERS && photos.some((x) => x.id === id));
}
