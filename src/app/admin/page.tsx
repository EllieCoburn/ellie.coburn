import Link from "next/link";
import { AdminHead } from "@/components/portal/AdminHead";
import { Notice } from "@/components/portal/Notice";
import { getDb } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/next";
import { listFamilies } from "@/lib/portal/records";
import { paymentsNeedingReview } from "@/lib/portal/billing";
import { formatCents } from "@/lib/portal/money";
import { formatDate } from "@/lib/portal/format";
import { adminError } from "@/lib/portal/admin-messages";
import { createFamilyAction } from "./actions";

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const admin = await requireAdmin();
  const { error } = await searchParams;
  const db = await getDb();
  const [families, review] = await Promise.all([listFamilies(db), paymentsNeedingReview(db)]);

  return (
    <section className="wrap portal">
      <AdminHead title="Families" meta={`Signed in as ${admin.email}`} current="/admin" />
      {adminError(error) && <Notice tone="error" title={adminError(error)!} />}

      {review.length > 0 && (
        <div className="portal-section">
          <h2>Payments to Review</h2>
          <p className="muted">Refunds, disputes, overpayments and amounts that didn&rsquo;t match. Resolve them in Stripe and here.</p>
          <div className="table-scroll" role="region" aria-label="Payments to review" tabIndex={0}>
            <table className="statement">
              <thead>
                <tr>
                  <th scope="col">Family</th>
                  <th scope="col">Invoice</th>
                  <th scope="col">Date</th>
                  <th scope="col">Note</th>
                  <th scope="col" className="num">Amount</th>
                </tr>
              </thead>
              <tbody>
                {review.map((p) => (
                  <tr key={p.id}>
                    <td>{p.display_name}</td>
                    <td>
                      <Link className="link" href={`/admin/families/${p.family_id}/invoices/${p.invoice_id}`}>{p.invoice_number}</Link>
                    </td>
                    <td>{formatDate(p.settled_at ?? p.created_at)}</td>
                    <td className="review-note">{p.needs_review ?? "disputed"}</td>
                    <td className="num">{formatCents(p.amount_cents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="portal-section">
        <h2>All Families</h2>
        {families.length ? (
          <div className="table-scroll" role="region" aria-label="Families" tabIndex={0}>
            <table className="statement">
              <thead>
                <tr>
                  <th scope="col">Family</th>
                  <th scope="col" className="num">Portal members</th>
                  <th scope="col" className="num">Open invoices</th>
                </tr>
              </thead>
              <tbody>
                {families.map((f) => (
                  <tr key={f.id}>
                    <td>
                      <Link className="link" href={`/admin/families/${f.id}`}>{f.display_name}</Link>
                    </td>
                    <td className="num">{f.members}</td>
                    <td className="num">{f.open_invoices}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="muted">No families yet.</p>
        )}
      </div>

      <div className="portal-section">
        <h2>Add a Family</h2>
        <form action={createFamilyAction} className="form-grid">
          <div className="field span-all">
            <label className="field__label" htmlFor="family_name">Family name</label>
            <p className="hint" id="family_name-hint">How the family appears in the portal, e.g. &ldquo;The Rivera Family&rdquo;.</p>
            <input className="field__input" id="family_name" name="family_name" required maxLength={120} aria-describedby="family_name-hint" />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="member_name">First portal member&rsquo;s name</label>
            <input className="field__input" id="member_name" name="member_name" required maxLength={120} autoComplete="off" />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="member_email">Their email address</label>
            <input className="field__input" id="member_email" name="member_email" type="email" required maxLength={254} autoComplete="off" />
          </div>
          <label className="choice span-all">
            <input type="checkbox" name="send_invitation" defaultChecked />
            <span className="choice__label">Email them an invitation now</span>
          </label>
          <div className="span-all">
            <button type="submit" className="btn btn--primary">Add Family</button>
          </div>
        </form>
      </div>
    </section>
  );
}
