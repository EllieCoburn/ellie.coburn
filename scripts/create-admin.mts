/**
 * Creates (or finds) Ellie's administrator account and prints a one-time sign-in link,
 * valid for 15 minutes. On first sign-in she sets up an authenticator app.
 * Usage: DATABASE_URL=… AUTH_SECRET=… PORTAL_URL=https://… npm run admin:create -- ellie@example.com "Ellie Coburn"
 */
import { getDb } from "@/server/db";
import { createAdmin, createLoginToken, isEmail, normalizeEmail } from "@/server/auth/core";
import { portalUrl } from "@/server/settings";

const [emailArg, ...nameParts] = process.argv.slice(2);
const email = normalizeEmail(emailArg ?? "");
if (!isEmail(email)) {
  console.error('Usage: npm run admin:create -- <email> "<name>"');
  process.exit(1);
}
const db = getDb();
await createAdmin(db, email, nameParts.join(" ") || "Ellie Coburn");
const t = await createLoginToken(db, email, "admin");
if (!t) {
  console.error("That address belongs to a family account, not an administrator.");
  process.exit(1);
}
console.log(`Administrator ready: ${email}`);
console.log(`One-time sign-in link (15 minutes):\n${portalUrl(`/admin/verify?token=${encodeURIComponent(t.token)}`)}`);
process.exit(0);
