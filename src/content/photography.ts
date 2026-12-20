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

// Approved photographs in the services collection.
const approvedCards: Partial<Record<string, Partial<PhotoSlot>>> = {
  // Supplied by Ellie on 2026-12-20: a client family she has worked with. Ellie
  // confirmed that the family and the photographer gave written permission for public
  // use on her website; keep that permission on file. Used exactly as supplied (black
  // and white as delivered), resized and stripped of metadata only. Never name or
  // describe the family, and never use it anywhere else without asking Ellie.
  postpartum: {
    src: "/images/postpartum/postpartum-card.jpg",
    permission: "approved",
    orientation: "landscape",
    width: 2000,
    height: 1333,
    alt: "A parent nursing a newborn on a sofa while an older child in a sun hat listens with a stethoscope",
    focal: "60% 50%",
  },
  // Supplied by Ellie on 2026-12-20: Ellie with her own child (not a foster placement),
  // photographer's permission confirmed by Ellie. Used as supplied, resized and stripped
  // of metadata only. Never name or describe the child.
  childhood: {
    src: "/images/childhood/childhood-card.jpg",
    permission: "approved",
    width: 1333,
    height: 2000,
    alt: "Ellie in a rocking chair in a sunlit nursery, reading a board book with a toddler on her lap",
    focal: "50% 68%",
  },
};

export const photos: PhotoSlot[] = [
  // Home
  slot({
    id: "hero",
    placement: "Homepage hero, right 55% of the first screen. Until supplied, the hero shows a short text introduction instead (the portrait is reserved for About)",
    subject: "Ellie at work in a real family home, in natural light: at a kitchen counter, folding laundry, or with a child, face visible",
    orientation: "landscape", ratio: "5:4 (desktop crop) and 4:5 (mobile crop); supply 3:2 or larger",
    recommendedFile: "/images/hero/ellie-at-home.jpg",
    // Ellie with her own child, chosen by Ellie for the homepage on 2026-12-20 (the same
    // photograph as family-2, which Ellie removed from the /about row on 2026-12-20). Cropped at her request to remove the wall sign and
    // come closer to the bath; crop only, nothing else changed.
    src: "/images/hero/ellie-at-home.jpg",
    permission: "approved",
    width: 1253,
    height: 920,
    alt: "Ellie leaning over a kitchen sink, playing with soap bubbles with a laughing baby in the bath",
    focal: "20% 40%",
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
  // Never name the people in them, and never reuse these outside /about, except the
  // homepage hero crop of family-2, which Ellie chose (2026-12-20).
  ...([
    ["family-1", "Ellie kneeling beside a toddler choosing pumpkins at a pumpkin patch in afternoon sun", 1333, 2000, "35% 62%"],
    ["family-2", "Ellie in a sunlit kitchen, holding up a handful of bubbles to a baby bathing in the sink", 1333, 2000, "55% 62%"],
    ["family-3", "Ellie holding a small child among desert boulders while another child hugs her leg", 1440, 1440, "50% 45%"],
    ["family-4", "Ellie, another adult and two smiling children standing barefoot on a beach at sunset", 1333, 2000, "50% 58%"],
    // Added 2026-12-20; Ellie confirmed again that the children are her own (no foster
    // placements) and that she has the photographers' permission.
    ["family-5", "Ellie in a white dress on sea-washed rocks at sunset, holding a baby and the hand of a toddler", 1600, 1067, "50% 50%"],
    ["family-6", "Ellie smiling beside a laughing toddler riding a white rabbit on a carousel", 1067, 1600, "50% 40%"],
    ["family-7", "Ellie kissing a grinning child on the cheek beside a canvas tent at dusk", 1500, 2000, "50% 60%"],
  ] as const).map(([id, alt, width, height, focal]) =>
    slot({
      id,
      placement: "About page, family photographs row (shown whole, never cropped)",
      subject: "Ellie with family, as supplied",
      orientation: width === height ? "square" : width > height ? "landscape" : "portrait",
      ratio: width === height ? "1:1" : `${width}:${height}`,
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
      ...(approvedCards[id] ?? {}),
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
  stock("postpartum-card", 32744350, 1400, 2100, "A parent holding a baby close on a bed of soft cushions in warm light"),
  stock("childhood-card", 4609073, 1400, 2100, "An adult reading a book with two young children curled up beside her"),
  stock("housekeeping-card", 5858237, 1400, 2100, "White bed linens and pillows in soft daylight"),
  stock("organization-card", 8581052, 1400, 933, "Woven storage baskets on a white shelf", "30% 50%"),
  stock("nourishment-card", 8580742, 1400, 2100, "Glass jars of grains and pasta arranged on pantry shelves"),
  stock("concierge-card", 9185832, 1400, 2100, "Hands packing folded clothes into a suitcase"),
  stock("consultation-card", 34250126, 1400, 2101, "Children's books stacked on a wooden bookshelf"),
  stock("end-of-life-card", 9107394, 1400, 1050, "An old sepia photograph resting on handwritten letters", "62% 50%"),
]);

/**
 * Preview-only photographs for "A Note from Ellie" on each service page (Ellie,
 * 2026-12-20: "replace all of those images with stock photos", in place of her
 * portrait). Slot ids `note-{service slug}`. Like every stock photograph, they render
 * only where STOCK_PREVIEW_ENABLED is true; on production the note is text-only.
 */
const noteStock = (slug: string, id: number, height: number, alt: string, focal?: string): [string, StockPhoto] => [
  `note-${slug}`,
  { src: `/images/stock/notes/${slug}-pexels-${id}.jpg`, width: 1400, height, alt, focal, source: `https://www.pexels.com/photo/${id}/` },
];
Object.assign(
  stockPreview,
  Object.fromEntries([
    noteStock("postpartum", 4045539, 2100, "Rumpled white bed sheets in soft morning light"),
    noteStock("infancy-childhood", 3661336, 2100, "A toddler sitting on a pale floor, playing with small toys", "50% 45%"),
    noteStock("housekeeping", 18207383, 2108, "A small round table with a vase of white flowers beside a sunlit window"),
    noteStock("organization", 5864282, 2100, "A tidy wardrobe nook with hanging clothes and books on a shelf"),
    noteStock("kitchen-pantry", 5903446, 2100, "Hands kneading dough on a white kitchen counter"),
    noteStock("family-concierge", 3927238, 2100, "Hands tying a black ribbon around a gift wrapped in brown paper"),
    noteStock("consultation", 12078902, 2100, "A book beside a cup of tea and trailing green leaves on a white table"),
    noteStock("end-of-life-bereavement", 9566058, 2100, "A single stem in a stone vase on a quiet windowsill"),
  ]),
);

const serviceStock = (slug: string, id: number, width: number, height: number, alt: string): StockPhoto => ({
  src: `/images/stock/services/${slug}-pexels-${id}.jpg`,
  width,
  height,
  alt,
  source: `https://www.pexels.com/photo/${id}/`,
});

/**
 * Preview-only photograph rows for the service pages (Ellie's request, 2026-12-20: five or
 * six photographs per service page, preview only). Free Pexels photographs, resized only.
 * They render only where STOCK_PREVIEW_ENABLED is true, never on production. No person in
 * them is presented as Ellie or a client.
 */
const serviceStockRows: Record<string, StockPhoto[]> = {
  "postpartum": [
    serviceStock("postpartum", 33321451, 933, 1400, "A parent holding a baby close in a softly lit bedroom"),
    serviceStock("postpartum", 3398675, 993, 1400, "A parent looking down at a sleeping newborn wrapped in a blanket by a window"),
    serviceStock("postpartum", 32447390, 933, 1400, "Two parents gazing at their newborn in warm window light"),
    serviceStock("postpartum", 18070132, 933, 1400, "Two parents holding their newborn between them, cheek to cheek"),
    serviceStock("postpartum", 34566655, 933, 1400, "A parent holding a newborn by a softly lit window, in silhouette"),
    serviceStock("postpartum", 30631449, 1400, 935, "Hands resting gently on either side of a swaddled newborn, in black and white"),
  ],
  "infancy-childhood": [
    serviceStock("infancy-childhood", 6743217, 933, 1400, "An adult reading a picture book with a toddler on her lap on a white floor"),
    serviceStock("infancy-childhood", 3818956, 1400, 933, "Two adults reading a picture book with a smiling toddler on the sofa"),
    serviceStock("infancy-childhood", 12887057, 933, 1400, "An adult and a child laughing together on a park bench with a ball"),
    serviceStock("infancy-childhood", 5239934, 1400, 935, "An adult dancing hand in hand with a girl in a red dress outdoors"),
    serviceStock("infancy-childhood", 1741230, 1400, 933, "An adult and a child turning the pages of an illustrated storybook"),
    serviceStock("infancy-childhood", 16145654, 1400, 933, "A baby sitting among wooden toys in a bright playroom"),
  ],
  "housekeeping": [
    serviceStock("housekeeping", 7219911, 933, 1400, "Hands holding a neat stack of freshly folded linens"),
    serviceStock("housekeeping", 7310204, 1400, 933, "Hands smoothing a stack of folded white shirts"),
    serviceStock("housekeeping", 6461392, 935, 1400, "Folded linens stacked on a wooden table beside dried grasses"),
    serviceStock("housekeeping", 31594912, 933, 1400, "A tidy, sunlit living room with a folded throw on the sofa"),
    serviceStock("housekeeping", 11755926, 787, 1400, "White pillows and bedding in morning light"),
    serviceStock("housekeeping", 7703662, 1400, 933, "Hands folding laundry beside a drying rack"),
  ],
  "organization": [
    serviceStock("organization", 8580730, 1400, 933, "Woven baskets holding neatly folded clothes"),
    serviceStock("organization", 3932930, 933, 1400, "A child's room with woven storage cubes, a cot, and a shelf of wooden toys"),
    serviceStock("organization", 6692930, 933, 1400, "A calm playroom with a wooden bed frame and a balance bike"),
    serviceStock("organization", 41340979, 936, 1400, "An open wardrobe with hanging clothes and woven baskets"),
    serviceStock("organization", 8924163, 933, 1400, "Wooden learning toys arranged on low open shelves"),
  ],
  "kitchen-pantry": [
    serviceStock("kitchen-pantry", 5119837, 1400, 935, "An adult and a child kneading dough together on a floured table"),
    serviceStock("kitchen-pantry", 38774927, 1400, 933, "An older adult and a child shaping dough at a kitchen table"),
    serviceStock("kitchen-pantry", 7469438, 933, 1400, "Two parents cooking together while one holds their baby"),
    serviceStock("kitchen-pantry", 12788324, 933, 1400, "A family eating breakfast together at a sunlit kitchen table"),
    serviceStock("kitchen-pantry", 19472143, 933, 1400, "Hands shaping a ball of dough in low sunlight"),
    serviceStock("kitchen-pantry", 8581021, 1400, 933, "A hand reaching for a glass jar on organized pantry shelves"),
  ],
  "family-concierge": [
    serviceStock("family-concierge", 7034454, 933, 1400, "A person writing in a planner beside a cup of coffee"),
    serviceStock("family-concierge", 18176512, 1400, 1025, "Hands writing a weekly plan in a notebook beside a coffee"),
    serviceStock("family-concierge", 4865722, 933, 1400, "Hands tying twine around a gift wrapped in brown paper"),
    serviceStock("family-concierge", 4270155, 1400, 933, "Hands placing dried flowers in a glass vase"),
    serviceStock("family-concierge", 5566912, 1400, 933, "A person sorting fresh flowers on a table before arranging them"),
    serviceStock("family-concierge", 7328580, 933, 1400, "A birthday cake and tulips on a table set for a family celebration"),
  ],
  "consultation": [
    serviceStock("consultation", 7190718, 1400, 933, "An open book, reading glasses, a pencil, and a cup of tea on a white table"),
    serviceStock("consultation", 6690899, 933, 1400, "A cup of tea beside an open lined notebook on a wooden table"),
    serviceStock("consultation", 6627188, 933, 1400, "A stack of books on a small wooden table in afternoon sun"),
    serviceStock("consultation", 34079281, 1400, 1054, "An open notebook of handwritten notes with a pen"),
    serviceStock("consultation", 6692948, 933, 1400, "A wooden shape-sorting puzzle in soft pastel colors"),
    serviceStock("consultation", 31259040, 1400, 933, "Children's picture books on a small wooden stand"),
  ],
  "end-of-life-bereavement": [
    serviceStock("end-of-life-bereavement", 8172814, 1400, 1050, "An older person's hand resting over a younger person's hand"),
    serviceStock("end-of-life-bereavement", 8307722, 933, 1400, "An older woman and a child looking at photographs together"),
    serviceStock("end-of-life-bereavement", 34384402, 1400, 933, "A hand holding an old family photograph above a box of pictures"),
    serviceStock("end-of-life-bereavement", 5494180, 933, 1400, "An adult daughter resting her head on her older mother's shoulder"),
    serviceStock("end-of-life-bereavement", 32583293, 933, 1400, "White peonies in a vase on a sunlit windowsill"),
    serviceStock("end-of-life-bereavement", 5207627, 1400, 788, "A bundle of handwritten letters tied with string beside an old photograph"),
  ],
};

/** The preview-only photograph row for a service page; empty unless previews are enabled. */
export function getServiceStockRow(slug: string): (StockPhoto & { id: string })[] {
  if (!STOCK_PREVIEW_ENABLED) return [];
  return (serviceStockRows[slug] ?? []).map((p) => ({ ...p, id: p.src }));
}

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
