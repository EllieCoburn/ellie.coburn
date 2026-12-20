import type { Metadata } from "next";
import { FamilyHead } from "@/components/portal/FamilyHead";
import { getDb } from "@/lib/db";
import { requireFamily } from "@/lib/auth/next";
import { balances, serviceLabel } from "@/lib/portal/billing";
import { listAgreements } from "@/lib/portal/records";
import { formatCents, formatHours, formatPercent, hoursCovered } from "@/lib/portal/money";
import { formatDate } from "@/lib/portal/format";

export const metadata: Metadata = { title: "Arrangements | Ellie Coburn" };

const STATUS: Record<string, string> = { draft: "Being prepared", active: "Active", completed: "Completed", canceled: "Ended" };

/**
 * The family's own agreed terms, including any preferential pricing. Visible only to
 * this family, signed in, rendered on the server (CLAUDE.md, the portal exception).
 */
export default async function PortalArrangements() {
  const family = await requireFamily();
  const db = await getDb();
  const [agreements, bal] = await Promise.all([listAgreements(db, family.familyId), balances(db, family.familyId)]);
  const visible = agreements.filter((a) => a.status !== "draft");

  return (
    <section className="wrap portal">
      <FamilyHead title="Arrangements" familyName={family.familyName} current="/portal/arrangements" />

      {bal.general > 0 && (
        <div className="portal-section">
          <h2>Advance Payments</h2>
          <p>
            You have {formatCents(bal.general)} in advance payments, applied automatically to your next invoices.
          </p>
        </div>
      )}

      {visible.length ? (
        visible.map((a) => {
          const credit = bal.byAgreement[a.id] ?? 0;
          return (
            <div className="portal-section" key={a.id}>
              <h2>{a.title}</h2>
              <p className="muted">
                {a.service_slugs.map(serviceLabel).join(", ")}
                {a.starts_on && ` \u00b7 From ${formatDate(a.starts_on)}`}
                {a.ends_on && ` to ${formatDate(a.ends_on)}`}
                {` \u00b7 ${STATUS[a.status]}`}
              </p>
              <dl className="figures" style={{ marginTop: "var(--s-5)" }}>
                {a.discount_bps > 0 && (
                  <div>
                    <dt>Standard rate</dt>
                    <dd>{formatCents(a.standard_rate_cents)} <small>/ hour</small></dd>
                  </div>
                )}
                <div>
                  <dt>Your rate</dt>
                  <dd>
                    {formatCents(a.rate_cents)} <small>/ hour</small>
                  </dd>
                </div>
                {a.discount_bps > 0 && (
                  <div>
                    <dt>Preferential pricing</dt>
                    <dd>{formatPercent(a.discount_bps)}</dd>
                  </div>
                )}
                {a.kind === "prepaid" && (
                  <>
                    <div>
                      <dt>Prepaid hours</dt>
                      <dd>{formatHours(a.prepaid_hours_x100!)}</dd>
                    </div>
                    <div>
                      <dt>Arrangement total</dt>
                      <dd>{formatCents(a.prepaid_total_cents!)}</dd>
                    </div>
                    <div>
                      <dt>Remaining credit</dt>
                      <dd>
                        {formatCents(Math.max(0, credit))}
                        {credit > 0 && <small className="figures__note">About {formatHours(hoursCovered(credit, a.rate_cents))} at your rate</small>}
                      </dd>
                    </div>
                  </>
                )}
              </dl>
              {a.notes && <p style={{ marginTop: "var(--s-5)" }}>{a.notes}</p>}
            </div>
          );
        })
      ) : (
        <div className="portal-section">
          <p className="muted">Your agreed arrangements will appear here.</p>
        </div>
      )}
    </section>
  );
}
