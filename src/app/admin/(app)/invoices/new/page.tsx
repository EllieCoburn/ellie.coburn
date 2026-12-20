import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/server/db";
import { activeServices, familyOptions } from "@/server/admin/queries";
import { unbilledBlocks } from "@/server/billing/blocks";
import { addDays, todayLocal } from "@/server/core/time";
import { isUuid } from "@/server/portal/data";
import { UnbilledList } from "@/components/admin/UnbilledList";
import { Text } from "@/components/admin/fields";
import { Notices, type SP } from "@/components/portal/Notices";
import { createInvoice } from "../../../actions";

export const metadata: Metadata = { title: "Create Invoice" };

export default async function NewInvoice({ searchParams }: { searchParams: SP }) {
  const q = await searchParams;
  const db = getDb();
  const familyId = isUuid(q.family) ? q.family : "";
  const [fams, svcs] = await Promise.all([familyOptions(db), activeServices(db)]);
  const family = fams.find((f) => f.id === familyId);
  const today = todayLocal();
  const unbilled = family ? await unbilledBlocks(db, { familyId: family.id }) : [];
  const names = new Map(svcs.map((s) => [s.id, s.name]));

  return (
    <>
      <Notices q={q} />
      <div className="page-head">
        <div>
          <Link href="/admin/invoices" className="crumb link">
            Invoices
          </Link>
          <h1>Create Invoice</h1>
        </div>
      </div>
      <form method="get" action="/admin/invoices/new" className="filters">
        <label>
          <span className="sr-only">Family</span>
          <select name="family" defaultValue={familyId} className="field__input" required>
            <option value="">Choose a family</option>
            {fams.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn btn--secondary btn--small">
          Continue
        </button>
      </form>

      {family ? (
        <>
          <section className="block mt-8">
            <div className="block__head">
              <h2>From Completed Support</h2>
            </div>
            {unbilled.length ? (
              <form action={createInvoice} className="form">
                <input type="hidden" name="familyId" value={family.id} />
                <input type="hidden" name="mode" value="blocks" />
                <UnbilledList items={unbilled.map((u) => ({ ...u, serviceName: u.block.serviceId ? names.get(u.block.serviceId) : undefined }))} />
                <div className="form-actions">
                  <button type="submit" className="btn btn--primary">
                    Create Draft from Selected
                  </button>
                </div>
              </form>
            ) : (
              <p className="block__note">No completed support is waiting to be billed. Mark support complete in the calendar first.</p>
            )}
          </section>

          <details className="panel mt-8">
            <summary>From a Date Range</summary>
            <div className="panel__body">
              <form action={createInvoice} className="form">
                <input type="hidden" name="familyId" value={family.id} />
                <input type="hidden" name="mode" value="range" />
                <div className="form-grid form-grid--2">
                  <Text label="From" name="from" id="range-from" type="date" defaultValue={addDays(today, -6)} required />
                  <Text label="To" name="to" id="range-to" type="date" defaultValue={today} required />
                </div>
                <p className="hint">Includes every completed, unbilled support in the range.</p>
                <div className="form-actions">
                  <button type="submit" className="btn btn--secondary">
                    Create Draft
                  </button>
                </div>
              </form>
            </div>
          </details>
          <details className="panel">
            <summary>Blank Invoice</summary>
            <div className="panel__body">
              <form action={createInvoice} className="form">
                <input type="hidden" name="familyId" value={family.id} />
                <input type="hidden" name="mode" value="scratch" />
                <p className="hint">Start with no lines and add your own, for example a consultation or a cancellation fee.</p>
                <div className="form-actions">
                  <button type="submit" className="btn btn--secondary">
                    Create Blank Draft
                  </button>
                </div>
              </form>
            </div>
          </details>
          <details className="panel">
            <summary>Advance Payment Request</summary>
            <div className="panel__body">
              <form action={createInvoice} className="form">
                <input type="hidden" name="familyId" value={family.id} />
                <input type="hidden" name="mode" value="advance" />
                <Text label="Amount ($)" name="advanceAmount" inputMode="decimal" required hint="When it's paid, the amount becomes prepaid credit." autoComplete="off" />
                <div className="form-actions">
                  <button type="submit" className="btn btn--secondary">
                    Create Draft
                  </button>
                </div>
              </form>
            </div>
          </details>
        </>
      ) : null}
    </>
  );
}
