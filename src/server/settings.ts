import "server-only";
import { eq } from "drizzle-orm";
import type { DbOrTx } from "./db";
import { settings, type BusinessDetails } from "./db/schema";
import { contact } from "@/content/contact";
import { site } from "@/content/site";

export interface PortalSettings {
  business: BusinessDetails;
  invoicePrefix: string;
  defaultPaymentInstructions: string;
  /** Hours before an appointment to send a reminder. */
  reminderHours: number;
  /** Days after the due date to send one payment reminder (0 = off, the default). */
  paymentReminderDays: number;
}

export const DEFAULT_SETTINGS: PortalSettings = {
  business: {
    name: "Ellie Coburn",
    descriptor: "In Service of Family Life",
    email: contact.email.value,
    phone: contact.phone.display,
    addressLines: ["San Diego, California"],
    website: site.url.replace(/^https?:\/\//, ""),
  },
  invoicePrefix: "EC",
  defaultPaymentInstructions: "You can pay online through your family portal. If you would prefer another payment method, please contact me. Please include the invoice number with any payment.",
  reminderHours: 24,
  paymentReminderDays: 0,
};

export async function getSettings(db: DbOrTx): Promise<PortalSettings> {
  const [row] = await db.select().from(settings).where(eq(settings.key, "portal"));
  const v = (row?.value ?? {}) as Partial<PortalSettings>;
  return { ...DEFAULT_SETTINGS, ...v, business: { ...DEFAULT_SETTINGS.business, ...(v.business ?? {}) } };
}

export async function saveSettings(db: DbOrTx, value: PortalSettings) {
  await db
    .insert(settings)
    .values({ key: "portal", value })
    .onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: new Date() } });
}

export function portalUrl(path = "") {
  const base = (process.env.PORTAL_URL || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  return `${base}${path}`;
}
