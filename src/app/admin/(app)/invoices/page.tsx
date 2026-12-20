import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/server/db";
import { familyOptions, invoiceRows } from "@/server/admin/queries";
import { formatUsd } from "@/server/core/money";
import { formatDate, todayLocal } from "@/server/core/time";
import { isUuid } from "@/server/portal/data";
import { InvoiceStatus } from "@/components/portal/Status";
import { Notices, type SP } from "@/components/portal/Notices";
import { issueDrafts } from "../../actions";

export const metadata: Metadata = { title: "Invoices" };

const FILTERS = [
  ["", "All"],
  ["draft", "Drafts"],
  ["outstanding", "Outstanding"],
  ["overdue", "Overdue"],
  ["paid", "Paid"],
  ["void", "Void"],
] as const;

export default async function AdminInvoices({ searchParams }: { searchParams: SP }) {
  const q = await searchParams;
  const db = getDb();
  const status = FILTERS.some(([k]) => k === q.status) ? q.status ?? "" : "";
  const familyId = isUuid(q.family) ? q.family : undefined;
  const today = todayLocal();
  const [rows, fams] = await Promise.all([invoiceRows(db, today, { familyId, status: status || undefined }), familyOptions(db, true)]);
  const drafts = rows.filter((r) => r.status === "draft");
  const qs = (s: string) => `/admin/invoices?${new URLSearchParams({ ...(s ? { status: s } : {}), ...(familyId ? { family: familyId } : {}) })}`;
  const back = qs(status);

  return (
    <>
      <Notices q={q} />
      <div className="page-head">
        <h1>Invoices</h1>
        <div className="page-head__actions">
          <Link href="/admin/invoices/weekly" className="btn btn--secondary btn--small">
            Weekly Billing
          </Link>
          <Link href={`/admin/invoices/new${familyId ? `?family=${familyId}` : ""}`} className="btn btn--primary btn--small">
            Create Invoice
          </Link>
        </div>
      </div>
      <nav className="filters" aria-label="Invoice filters">
        {FILTERS.map(([k, label]) => (
          <Link key={k} href={qs(k)} aria-current={status === k ? "true" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      <form className="filters" method="get" action="/admin/invoices">
        {status ? <input type="hidden" name="status" value={status} /> : null}
        <label>
          <span className="sr-only">Family</span>
          <select name="family" defaultValue={familyId ?? ""} className="field__input">
            <option value="">All families</option>
            {fams.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
                {f.archivedAt ? " (archived)" : ""}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn btn--secondary btn--small">
          Filter
        </button>
      </form>

      {rows.length ? (
        <form action={issueDrafts}>
          <input type="hidden" name="back" value={back} />
          <ul className="rows">
            {rows.map((i) => (
              <li key={i.id} className="row">
                <div className="row__main" style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  {i.status === "draft" ? (
                    <input type="checkbox" name="invoiceIds" value={i.id} aria-label={`Select draft for ${i.familyName}`} className="row__check" />
                  ) : null}
                  <div>
                    <p className="row__title">
                      <Link href={`/admin/invoices/${i.id}`}>{i.number ?? "Draft"}</Link> · {i.familyName}
                    </p>
                    <p className="row__meta">
                      {i.kind === "advance" ? "Advance payment · " : ""}
                      {i.issueDate ? `Issued ${formatDate(i.issueDate, "short")}` : "Not issued"}
                      {i.dueDate && i.status === "issued" ? ` · Due ${formatDate(i.dueDate, "short")}` : ""}
                      {i.status === "issued" && !i.sentAt ? " · Not emailed" : ""}
                    </p>
                  </div>
                </div>
                <div className="row__side">
                  <p className="tabular">{formatUsd(i.totalCents)}</p>
                  {i.status === "issued" && i.balanceCents > 0 ? <p className="row__meta tabular">{formatUsd(i.balanceCents)} due</p> : null}
                  <InvoiceStatus status={i.status} payment={i.payment} overdue={i.overdue} />
                </div>
              </li>
            ))}
          </ul>
          {drafts.length ? (
            <div className="form-actions mt-6">
              <label className="check">
                <input type="checkbox" name="send" />
                <span>Email each invoice to the family as it is issued</span>
              </label>
              <button type="submit" className="btn btn--secondary btn--small">
                Issue Selected Drafts
              </button>
            </div>
          ) : null}
        </form>
      ) : (
        <p className="block__note">No invoices here.</p>
      )}
    </>
  );
}
