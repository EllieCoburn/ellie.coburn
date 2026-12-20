import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { getDb } from "@/server/db";
import { emailDeliveries } from "@/server/db/schema";
import { getSettings } from "@/server/settings";
import { deliveryMode } from "@/server/email/deliver";
import { stripeConfigured } from "@/server/billing/stripe";
import { formatDayShort, formatTime } from "@/server/core/time";
import { Area, Text } from "@/components/admin/fields";
import { Notices, type SP } from "@/components/portal/Notices";
import { saveSettings } from "../../actions";

export const metadata: Metadata = { title: "Settings" };

const MODE_TEXT = {
  log: "Email is off: messages are recorded here but nothing is sent. This is the safe setting for development and review.",
  redirect: "Email goes to a single test address instead of families.",
  live: "Email goes to families.",
} as const;
const STATUS = { pending: "Pending", sent: "Sent", failed: "Failed", suppressed: "Not sent (email off)" } as const;

export default async function AdminSettings({ searchParams }: { searchParams: SP }) {
  const q = await searchParams;
  const db = getDb();
  const [cfg, outbox] = await Promise.all([getSettings(db), db.select().from(emailDeliveries).orderBy(desc(emailDeliveries.createdAt)).limit(30)]);
  const b = cfg.business;
  const mode = deliveryMode();
  const stripe = stripeConfigured();
  const live = (process.env.STRIPE_SECRET_KEY ?? "").startsWith("sk_live_");

  return (
    <>
      <Notices q={q} />
      <div className="page-head">
        <h1>Settings</h1>
      </div>

      <dl className="details">
        <div>
          <dt>Email</dt>
          <dd>{MODE_TEXT[mode]}</dd>
        </div>
        <div>
          <dt>Online payments</dt>
          <dd>{stripe ? (live ? "Stripe is connected in live mode." : "Stripe is connected in test mode. No real money moves.") : "Not connected. The portal doesn't offer online payment until it is."}</dd>
        </div>
      </dl>

      <form action={saveSettings} className="form mt-8">
        <fieldset className="fieldset">
          <legend>On Invoices and Receipts</legend>
          <div className="form-grid form-grid--2">
            <Text label="Business name" name="name" defaultValue={b.name} required />
            <Text label="Descriptor" name="descriptor" defaultValue={b.descriptor} />
            <Text label="Email" name="email" type="email" defaultValue={b.email} />
            <Text label="Phone" name="phone" type="tel" defaultValue={b.phone} />
            <Text label="Website" name="website" defaultValue={b.website} />
            <Text label="Invoice number prefix" name="invoicePrefix" defaultValue={cfg.invoicePrefix} hint="Letters only. Numbers look like EC-2027-0001." />
          </div>
          <Area label="Address" name="address" rows={3} defaultValue={b.addressLines.join("\n")} hint="Up to four lines. A city and state is enough." />
          <Area label="Standard payment instructions" name="paymentInstructions" rows={3} defaultValue={cfg.defaultPaymentInstructions} />
        </fieldset>
        <fieldset className="fieldset">
          <legend>Reminders</legend>
          <div className="form-grid form-grid--2">
            <Text label="Appointment reminder (hours before)" name="reminderHours" inputMode="numeric" defaultValue={String(cfg.reminderHours)} hint="0 turns reminders off. Families can also turn them off." />
            <Text label="Payment reminder (days after due)" name="paymentReminderDays" inputMode="numeric" defaultValue={String(cfg.paymentReminderDays)} hint="0 (the default) never sends one." />
          </div>
        </fieldset>
        <div className="form-actions">
          <button type="submit" className="btn btn--primary">
            Save Settings
          </button>
        </div>
      </form>

      <section className="block mt-8">
        <div className="block__head">
          <h2>Recent Email</h2>
        </div>
        {outbox.length ? (
          <ul className="rows">
            {outbox.map((e) => (
              <li key={e.id} className="row">
                <div className="row__main">
                  <p className="row__title">{e.subject}</p>
                  <p className="row__meta">
                    {e.toEmail} · {formatDayShort(e.createdAt)}, {formatTime(e.createdAt)}
                  </p>
                </div>
                <div className="row__side row__meta">{STATUS[e.status]}</div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="block__note">No email yet.</p>
        )}
      </section>
    </>
  );
}
