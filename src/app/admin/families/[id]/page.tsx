import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminHead } from "@/components/portal/AdminHead";
import { Notice } from "@/components/portal/Notice";
import { publishedServices } from "@/content/services";
import { getDb } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/next";
import { amountDue, balances, isUuid, listInvoices, serviceLabel } from "@/lib/portal/billing";
import { getFamily, listAgreements, listMembers, listSessions } from "@/lib/portal/records";
import { formatCents, formatHours, formatPercent } from "@/lib/portal/money";
import { formatDate, formatDateTime, INVOICE_KIND, INVOICE_STATUS } from "@/lib/portal/format";
import { ADMIN_DONE, adminError } from "@/lib/portal/admin-messages";
import {
  addMemberAction,
  adjustmentAction,
  agreementStatusAction,
  createAgreementAction,
  createInvoiceAction,
  createSessionAction,
  inviteMemberAction,
  revokeMemberAction,
  sessionStatusAction,
} from "../../actions";

const MEMBER_STATUS = { invited: "Invited", active: "Active", revoked: "Access removed" } as const;
const SESSION_STATUS = { scheduled: "Scheduled", completed: "Completed", canceled: "Canceled" } as const;

export default async function AdminFamily({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; done?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const { error, done } = await searchParams;
  if (!isUuid(id)) notFound();
  const db = await getDb();
  const family = await getFamily(db, id);
  if (!family) notFound();
  const [members, agreements, sessions, invoices, bal] = await Promise.all([
    listMembers(db, id),
    listAgreements(db, id),
    listSessions(db, id),
    listInvoices(db, id, { includeDrafts: true }),
    balances(db, id),
  ]);
  const active = agreements.filter((a) => a.status === "active");
  const prepaid = agreements.filter((a) => a.kind === "prepaid");
  const hidden = (name: string, value: string) => <input type="hidden" name={name} value={value} />;

  return (
    <section className="wrap portal">
      <AdminHead title={family.display_name} meta="Family" current="" />
      {adminError(error) && <Notice tone="error" title={adminError(error)!} />}
      {done && ADMIN_DONE[done] && <Notice title={ADMIN_DONE[done]} />}

      <div className="portal-section">
        <h2>Balances</h2>
        <dl className="figures">
          <div>
            <dt>Amount due</dt>
            <dd>{formatCents(invoices.filter((i) => i.status === "open").reduce((s, i) => s + amountDue(i), 0))}</dd>
          </div>
          <div>
            <dt>General credit</dt>
            <dd>{formatCents(bal.general)}</dd>
          </div>
          {prepaid.map((a) => (
            <div key={a.id}>
              <dt>{a.title}</dt>
              <dd>{formatCents(bal.byAgreement[a.id] ?? 0)}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="portal-section">
        <h2>Invoices</h2>
        {invoices.length > 0 && (
          <div className="table-scroll" role="region" aria-label="Invoices" tabIndex={0}>
            <table className="statement">
              <thead>
                <tr>
                  <th scope="col">Invoice</th>
                  <th scope="col">Type</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="num">Total</th>
                  <th scope="col" className="num">Due</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((i) => (
                  <tr key={i.id}>
                    <td>
                      <Link className="link" href={`/admin/families/${id}/invoices/${i.id}`}>{i.number ?? `Draft, ${formatDate(i.created_at)}`}</Link>
                    </td>
                    <td>{INVOICE_KIND[i.kind]}</td>
                    <td>{INVOICE_STATUS[i.status]}</td>
                    <td className="num">{formatCents(i.total_cents)}</td>
                    <td className="num">{i.status === "open" ? formatCents(amountDue(i)) : "\u2014"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <h3 className="portal-sub">New Invoice</h3>
        <form action={createInvoiceAction} className="form-grid form-grid--3">
          {hidden("family", id)}
          <div className="field">
            <label className="field__label" htmlFor="inv-kind">Type</label>
            <select className="field__input" id="inv-kind" name="kind" defaultValue="services">
              <option value="services">Services</option>
              <option value="arrangement">Prepaid arrangement</option>
              <option value="advance">Advance payment</option>
            </select>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="inv-agreement">Agreement</label>
            <select className="field__input" id="inv-agreement" name="agreement" defaultValue="">
              <option value="">None</option>
              {active.map((a) => (
                <option key={a.id} value={a.id}>{a.title}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="inv-due">Due date (optional)</label>
            <input className="field__input" id="inv-due" name="due_on" type="date" />
          </div>
          <div className="field span-all">
            <label className="field__label" htmlFor="inv-memo">Note to the family (optional)</label>
            <input className="field__input" id="inv-memo" name="memo" maxLength={400} />
          </div>
          <div className="span-all">
            <button type="submit" className="btn btn--primary">Create Draft</button>
          </div>
        </form>
      </div>

      <div className="portal-section">
        <h2>Sessions</h2>
        {sessions.length > 0 && (
          <div className="table-scroll" role="region" aria-label="Sessions" tabIndex={0}>
            <table className="statement">
              <thead>
                <tr>
                  <th scope="col">When</th>
                  <th scope="col">Service</th>
                  <th scope="col" className="num">Hours</th>
                  <th scope="col">Status</th>
                  <th scope="col">Change</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((s) => (
                  <tr key={s.id}>
                    <td>{formatDateTime(s.starts_at)}</td>
                    <td>{serviceLabel(s.service_slug)}</td>
                    <td className="num">{formatHours(s.duration_x100)}</td>
                    <td>{s.invoice_id ? "Invoiced" : SESSION_STATUS[s.status]}</td>
                    <td>
                      {!s.invoice_id && (
                        <div className="inline-actions">
                          {(["completed", "canceled", "scheduled"] as const)
                            .filter((st) => st !== s.status)
                            .map((st) => (
                              <form key={st} action={sessionStatusAction}>
                                {hidden("family", id)}
                                {hidden("session", s.id)}
                                {hidden("status", st)}
                                <button type="submit" className="text-button">
                                  {st === "completed" ? "Mark Completed" : st === "canceled" ? "Cancel" : "Reschedule"}
                                </button>
                              </form>
                            ))}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <h3 className="portal-sub">Schedule a Session</h3>
        <form action={createSessionAction} className="form-grid form-grid--3">
          {hidden("family", id)}
          <div className="field">
            <label className="field__label" htmlFor="s-service">Service</label>
            <select className="field__input" id="s-service" name="service" required>
              {publishedServices.map((s) => (
                <option key={s.slug} value={s.slug}>{s.title ?? s.name}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="s-agreement">Agreement</label>
            <select className="field__input" id="s-agreement" name="agreement" defaultValue="">
              <option value="">None</option>
              {active.map((a) => (
                <option key={a.id} value={a.id}>{a.title}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="s-hours">Hours</label>
            <input className="field__input" id="s-hours" name="hours" inputMode="decimal" required placeholder="3" />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="s-date">Date</label>
            <input className="field__input" id="s-date" name="date" type="date" required />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="s-time">Start time (San Diego)</label>
            <input className="field__input" id="s-time" name="time" type="time" required />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="s-notes">Note (optional)</label>
            <input className="field__input" id="s-notes" name="notes" maxLength={400} />
          </div>
          <div className="span-all">
            <button type="submit" className="btn btn--secondary">Add Session</button>
          </div>
        </form>
      </div>

      <div className="portal-section">
        <h2>Agreements</h2>
        {agreements.length > 0 && (
          <div className="table-scroll" role="region" aria-label="Agreements" tabIndex={0}>
            <table className="statement">
              <thead>
                <tr>
                  <th scope="col">Agreement</th>
                  <th scope="col" className="num">Standard</th>
                  <th scope="col" className="num">Discount</th>
                  <th scope="col" className="num">Family rate</th>
                  <th scope="col" className="num">Prepaid</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {agreements.map((a) => (
                  <tr key={a.id}>
                    <td>
                      {a.title}
                      <br />
                      <span className="muted">{a.service_slugs.map(serviceLabel).join(", ")}</span>
                    </td>
                    <td className="num">{formatCents(a.standard_rate_cents)}</td>
                    <td className="num">{a.discount_bps ? formatPercent(a.discount_bps) : "\u2014"}</td>
                    <td className="num">{formatCents(a.rate_cents)}</td>
                    <td className="num">{a.kind === "prepaid" ? `${formatHours(a.prepaid_hours_x100!)}, ${formatCents(a.prepaid_total_cents!)}` : "Hourly"}</td>
                    <td>
                      {a.status[0].toUpperCase() + a.status.slice(1)}
                      {a.status === "active" && (
                        <div className="inline-actions">
                          {(["completed", "canceled"] as const).map((st) => (
                            <form key={st} action={agreementStatusAction}>
                              {hidden("family", id)}
                              {hidden("agreement", a.id)}
                              {hidden("status", st)}
                              <button type="submit" className="text-button">{st === "completed" ? "Complete" : "End"}</button>
                            </form>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <h3 className="portal-sub">New Agreement</h3>
        <p className="muted">The family&rsquo;s rate and the arrangement total are calculated from the standard rate, discount and hours. Only this family sees them, in their portal.</p>
        <form action={createAgreementAction} className="form-grid form-grid--3" style={{ marginTop: "var(--s-5)" }}>
          {hidden("family", id)}
          <div className="field span-all">
            <label className="field__label" htmlFor="a-title">Title</label>
            <input className="field__input" id="a-title" name="title" required maxLength={160} placeholder="Postpartum care, 40-hour prepaid arrangement" />
          </div>
          <fieldset className="field span-all">
            <legend className="field__label">Services</legend>
            <div className="choices" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(14rem, 1fr))" }}>
              {publishedServices.map((s) => (
                <label key={s.slug} className="choice">
                  <input type="checkbox" name="services" value={s.slug} />
                  <span className="choice__label">{s.title ?? s.name}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="field">
            <label className="field__label" htmlFor="a-kind">Type</label>
            <select className="field__input" id="a-kind" name="kind" defaultValue="hourly">
              <option value="hourly">Hourly</option>
              <option value="prepaid">Prepaid arrangement</option>
            </select>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="a-rate">Standard hourly rate ($)</label>
            <input className="field__input" id="a-rate" name="standard_rate" inputMode="decimal" required placeholder="55" />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="a-discount">Preferential pricing (%)</label>
            <input className="field__input" id="a-discount" name="discount" inputMode="decimal" placeholder="0" />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="a-hours">Prepaid hours</label>
            <p className="hint" id="a-hours-hint">Prepaid arrangements only.</p>
            <input className="field__input" id="a-hours" name="hours" inputMode="decimal" aria-describedby="a-hours-hint" />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="a-start">Starts (optional)</label>
            <input className="field__input" id="a-start" name="starts_on" type="date" />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="a-end">Ends (optional)</label>
            <input className="field__input" id="a-end" name="ends_on" type="date" />
          </div>
          <div className="field span-all">
            <label className="field__label" htmlFor="a-notes">Note shown to the family (optional)</label>
            <input className="field__input" id="a-notes" name="notes" maxLength={600} />
          </div>
          <div className="span-all">
            <button type="submit" className="btn btn--secondary">Add Agreement</button>
          </div>
        </form>
      </div>

      <div className="portal-section">
        <h2>Portal Members</h2>
        <div className="table-scroll" role="region" aria-label="Portal members" tabIndex={0}>
          <table className="statement">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Email</th>
                <th scope="col">Status</th>
                <th scope="col">Change</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id}>
                  <td>{m.name}</td>
                  <td>{m.email}</td>
                  <td>{MEMBER_STATUS[m.status]}</td>
                  <td>
                    {m.status !== "revoked" && (
                      <div className="inline-actions">
                        <form action={inviteMemberAction}>
                          {hidden("family", id)}
                          {hidden("member", m.id)}
                          <button type="submit" className="text-button">{m.status === "invited" ? "Resend Invitation" : "Send Sign-In Invitation"}</button>
                        </form>
                        <form action={revokeMemberAction}>
                          {hidden("family", id)}
                          {hidden("member", m.id)}
                          <button type="submit" className="text-button">Remove Access</button>
                        </form>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h3 className="portal-sub">Add a Portal Member</h3>
        <form action={addMemberAction} className="form-grid">
          {hidden("family", id)}
          <div className="field">
            <label className="field__label" htmlFor="m-name">Name</label>
            <input className="field__input" id="m-name" name="member_name" required maxLength={120} autoComplete="off" />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="m-email">Email address</label>
            <input className="field__input" id="m-email" name="member_email" type="email" required maxLength={254} autoComplete="off" />
          </div>
          <div className="span-all">
            <button type="submit" className="btn btn--secondary">Add Member</button>
          </div>
        </form>
      </div>

      <div className="portal-section">
        <h2>Credit Adjustment</h2>
        <p className="muted">For credit received or returned outside an invoice. Use a minus sign to reduce credit. The family sees the adjustment and its note.</p>
        <form action={adjustmentAction} className="form-grid form-grid--3" style={{ marginTop: "var(--s-5)" }}>
          {hidden("family", id)}
          <div className="field">
            <label className="field__label" htmlFor="adj-amount">Amount ($)</label>
            <input className="field__input" id="adj-amount" name="amount" required inputMode="decimal" placeholder="-25.00" />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="adj-agreement">Credit pool</label>
            <select className="field__input" id="adj-agreement" name="agreement" defaultValue="">
              <option value="">General credit</option>
              {prepaid.map((a) => (
                <option key={a.id} value={a.id}>{a.title}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="adj-memo">Note</label>
            <input className="field__input" id="adj-memo" name="memo" required maxLength={200} />
          </div>
          <div className="span-all">
            <button type="submit" className="btn btn--secondary">Record Adjustment</button>
          </div>
        </form>
      </div>
    </section>
  );
}
