#!/usr/bin/env node
/**
 * Fills a LOCAL PGlite database with a fictional demo family so the portal can be tried
 * and screenshotted without Neon, Stripe or email. Refuses anything but a pglite: URL.
 *
 *   DATABASE_URL=pglite:./.data/portal PORTAL_SESSION_SECRET=... node scripts/seed-portal-demo.mjs
 *
 * Prints two session cookies (family and admin) for local screenshots only. The demo
 * family, names and addresses are invented; none of it is client data.
 */
import { createHmac, randomBytes } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";

const url = process.env.DATABASE_URL || "";
const secret = process.env.PORTAL_SESSION_SECRET || "";
if (!url.startsWith("pglite:")) throw new Error("Demo data goes only into a local pglite: database.");
if (secret.length < 32) throw new Error("Set PORTAL_SESSION_SECRET (32+ characters).");

const pg = new PGlite(url.slice("pglite:".length));
await pg.exec("CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())");
const done = new Set((await pg.query("SELECT name FROM schema_migrations")).rows.map((r) => r.name));
const dir = join(process.cwd(), "db", "migrations");
for (const name of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
  if (done.has(name)) continue;
  await pg.exec(`BEGIN;\n${readFileSync(join(dir, name), "utf8")}\nINSERT INTO schema_migrations (name) VALUES ('${name}');\nCOMMIT;`);
}

const one = async (sql, params) => (await pg.query(sql, params)).rows[0];
const hash = (token) => createHmac("sha256", secret).update(`session:${token}`).digest("base64url");

const fam = await one("INSERT INTO families (display_name) VALUES ('The Demo Family') RETURNING id");
const member = await one(
  "INSERT INTO family_members (family_id, name, email, status, accepted_at) VALUES ($1, 'Alex Demo', 'alex.demo@example.com', 'active', now()) RETURNING id",
  [fam.id],
);
const prepaid = await one(
  `INSERT INTO service_agreements (family_id, title, kind, service_slugs, standard_rate_cents, discount_bps, rate_cents, prepaid_hours_x100, prepaid_total_cents, starts_on, notes)
   VALUES ($1, 'Postpartum care, 40-hour prepaid arrangement', 'prepaid', '{postpartum}', 5500, 1000, 4950, 4000, 198000, '2027-01-04',
           'Daytime support, scheduled weekly as agreed.') RETURNING id`,
  [fam.id],
);
await pg.query(
  `INSERT INTO service_agreements (family_id, title, kind, service_slugs, standard_rate_cents, discount_bps, rate_cents)
   VALUES ($1, 'Housekeeping, hourly', 'hourly', '{housekeeping}', 5000, 0, 5000)`,
  [fam.id],
);

// The arrangement, paid by card; then a services invoice partly covered by credit.
const buy = await one(
  `INSERT INTO invoices (family_id, agreement_id, kind, number, status, total_cents, amount_paid_cents, issued_at, paid_at)
   VALUES ($1, $2, 'arrangement', 'EC-0001', 'paid', 198000, 198000, now() - interval '20 days', now() - interval '19 days') RETURNING id`,
  [fam.id, prepaid.id],
);
await pg.query(
  "INSERT INTO invoice_lines (invoice_id, position, description, quantity_x100, unit_amount_cents, amount_cents) VALUES ($1, 1, 'Prepaid arrangement: 40 hours at $49.50 per hour', 100, 198000, 198000)",
  [buy.id],
);
const pay = await one(
  `INSERT INTO payments (family_id, invoice_id, amount_cents, method, source, status, settled_at, created_at)
   VALUES ($1, $2, 198000, 'card', 'stripe', 'succeeded', now() - interval '19 days', now() - interval '19 days') RETURNING id`,
  [fam.id, buy.id],
);
await pg.query(
  "INSERT INTO ledger_entries (family_id, agreement_id, kind, amount_cents, invoice_id, payment_id, memo, created_at) VALUES ($1, $2, 'credit_purchase', 198000, $3, $4, 'Prepaid arrangement, invoice EC-0001', now() - interval '19 days')",
  [fam.id, prepaid.id, buy.id, pay.id],
);
const used = await one(
  `INSERT INTO invoices (family_id, agreement_id, kind, number, status, total_cents, credit_applied_cents, issued_at, paid_at)
   VALUES ($1, $2, 'services', 'EC-0002', 'paid', 59400, 59400, now() - interval '6 days', now() - interval '6 days') RETURNING id`,
  [fam.id, prepaid.id],
);
await pg.query(
  "INSERT INTO invoice_lines (invoice_id, position, description, service_slug, quantity_x100, unit_amount_cents, amount_cents) VALUES ($1, 1, 'Postpartum Care, January 5, 2027', 'postpartum', 600, 4950, 29700), ($1, 2, 'Postpartum Care, January 7, 2027', 'postpartum', 600, 4950, 29700)",
  [used.id],
);
await pg.query(
  "INSERT INTO ledger_entries (family_id, agreement_id, kind, amount_cents, invoice_id, memo, created_at) VALUES ($1, $2, 'credit_applied', -59400, $3, 'Applied to invoice EC-0002', now() - interval '6 days')",
  [fam.id, prepaid.id, used.id],
);
const due = await one(
  `INSERT INTO invoices (family_id, kind, number, status, total_cents, issued_at, due_on, memo)
   VALUES ($1, 'services', 'EC-0003', 'open', 30000, now() - interval '1 day', current_date + 14, 'Thank you for having me this month.') RETURNING id`,
  [fam.id],
);
await pg.query(
  "INSERT INTO invoice_lines (invoice_id, position, description, service_slug, quantity_x100, unit_amount_cents, amount_cents) VALUES ($1, 1, 'Housekeeping, January 9, 2027', 'housekeeping', 300, 5000, 15000), ($1, 2, 'Housekeeping, January 16, 2027', 'housekeeping', 300, 5000, 15000)",
  [due.id],
);
await pg.query("SELECT setval('invoice_number_seq', 3)");
for (const days of [2, 4, 9]) {
  await pg.query(
    "INSERT INTO scheduled_sessions (family_id, agreement_id, service_slug, starts_at, duration_x100) VALUES ($1, $2, 'postpartum', date_trunc('day', now()) + make_interval(days => $3) + interval '17 hours', 600)",
    [fam.id, prepaid.id, days],
  );
}

const familyToken = randomBytes(32).toString("base64url");
await pg.query(
  "INSERT INTO user_sessions (token_hash, kind, member_id, family_id, expires_at) VALUES ($1, 'family', $2, $3, now() + interval '1 day')",
  [hash(familyToken), member.id, fam.id],
);
const admin = await one("INSERT INTO admins (email, mfa_enabled_at) VALUES ('admin.demo@example.com', now()) ON CONFLICT (email) DO UPDATE SET email = EXCLUDED.email RETURNING id");
const adminToken = randomBytes(32).toString("base64url");
await pg.query(
  "INSERT INTO user_sessions (token_hash, kind, admin_id, mfa_verified_at, expires_at) VALUES ($1, 'admin', $2, now(), now() + interval '1 day')",
  [hash(adminToken), admin.id],
);
await pg.close();
console.log(JSON.stringify({ familyId: fam.id, invoiceId: due.id, familyToken, adminToken }));
