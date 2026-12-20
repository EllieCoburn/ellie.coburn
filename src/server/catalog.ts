import "server-only";
import type { DbOrTx } from "./db";
import { services } from "./db/schema";
import { audit } from "./audit";

/**
 * The starting service catalog, from the rates Ellie approved on 2026-12-20
 * (src/content/pricing.ts). End-of-Life & Bereavement Support is arranged
 * individually, so it starts with no default rate. Everything is editable in
 * Services; loading the catalog only happens when Ellie asks for it.
 */
export const STARTER_SERVICES: { name: string; defaultRateCents: number; unit: "hour" | "session"; minimumMinutes: number | null; tone: number; description: string }[] = [
  { name: "Postpartum Care", defaultRateCents: 5500, unit: "hour", minimumMinutes: 90, tone: 0, description: "Daytime postpartum and newborn care." },
  { name: "Overnight Newborn Care", defaultRateCents: 6200, unit: "hour", minimumMinutes: 240, tone: 4, description: "Overnight newborn and postpartum care." },
  { name: "Housekeeping", defaultRateCents: 5000, unit: "hour", minimumMinutes: 90, tone: 1, description: "Housekeeping, laundry and household resets." },
  { name: "Home Organization", defaultRateCents: 6500, unit: "hour", minimumMinutes: 90, tone: 3, description: "Home organization." },
  { name: "Kitchen & Pantry", defaultRateCents: 5000, unit: "hour", minimumMinutes: 90, tone: 5, description: "Meal planning and in-home preparation." },
  { name: "Family Concierge", defaultRateCents: 5000, unit: "hour", minimumMinutes: 90, tone: 2, description: "Family concierge services and household management." },
  { name: "Consultation", defaultRateCents: 12500, unit: "session", minimumMinutes: null, tone: 2, description: "Private family consultation and parent education." },
  { name: "End-of-Life & Bereavement Support", defaultRateCents: 0, unit: "hour", minimumMinutes: null, tone: 2, description: "Arranged individually." },
];

export async function loadStarterCatalog(db: DbOrTx, actor: string | null) {
  const existing = await db.select({ id: services.id }).from(services).limit(1);
  if (existing.length) return 0;
  await db.insert(services).values(STARTER_SERVICES.map((s, i) => ({ ...s, sortOrder: i })));
  await audit(db, { actor, action: "load_catalog", entity: "service", entityId: null, details: { count: STARTER_SERVICES.length } });
  return STARTER_SERVICES.length;
}
