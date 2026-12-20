"use client";

import { useMemo, useRef, useState } from "react";
import { invoiceTotals, lineAmount, type LineInput } from "@/server/core/billing";
import { formatQuantity, formatUsd, parseQuantity, parseUsd } from "@/server/core/money";

type Kind = LineInput["kind"];

export interface BuilderLine {
  kind: Kind;
  serviceDate: string | null;
  description: string;
  detail: string | null;
  quantityMilli: number | null;
  unitLabel: string | null;
  rateCents: number | null;
  amountCents: number;
  blockId: string | null;
  segmentId: string | null;
}

interface Row {
  key: number;
  kind: Kind;
  serviceDate: string;
  description: string;
  detail: string;
  quantity: string;
  unitLabel: string;
  rate: string;
  amount: string;
  blockId: string | null;
  segmentId: string | null;
  /** For lines from scheduled support: the segment's own amount and rate. */
  segAmount: number | null;
  segRate: number | null;
}

const KIND_LABEL: Record<Kind, string> = { service: "Service", fee: "Fee", discount: "Discount", adjustment: "Adjustment", advance: "Advance payment" };

const dollars = (c: number | null) => (c == null ? "" : (Math.abs(c) / 100).toFixed(2));

/** The amount a row would bill, as the server will compute it; null when it can't be read. */
function rowAmount(r: Row): number | null {
  const q = r.quantity.trim() ? parseQuantity(r.quantity) : null;
  const rate = r.rate.trim() ? parseUsd(r.rate) : null;
  const amt = r.amount.trim() ? parseUsd(r.amount) : null;
  if ((r.quantity.trim() && q == null) || (r.rate.trim() && rate == null) || (r.amount.trim() && amt == null)) return null;
  // Mirrors the server: a line from scheduled support keeps the support's amount unless its rate is changed here.
  if (r.segmentId && r.segAmount != null && !(q != null && rate != null && r.segRate != null && rate !== r.segRate)) return r.segAmount;
  return lineAmount({ kind: r.kind, quantityMilli: q, rateCents: rate, amountCents: q != null && rate != null ? null : amt });
}

/**
 * The invoice builder: edit, add, remove and reorder lines with live totals. Lines go
 * to the server as JSON; the server recomputes every amount and total, so nothing the
 * browser calculates is trusted.
 */
export function InvoiceBuilder({
  action,
  invoiceId,
  kind,
  lines,
  header,
  creditAvailableCents,
  defaultInstructions,
  hasBillingEmail,
}: {
  action: (f: FormData) => void | Promise<void>;
  invoiceId: string;
  kind: "services" | "advance";
  lines: BuilderLine[];
  header: {
    periodStart: string | null;
    periodEnd: string | null;
    issueDate: string | null;
    dueDate: string | null;
    message: string | null;
    paymentInstructions: string | null;
    privateNotes: string | null;
    plannedCreditCents: number;
  };
  creditAvailableCents: number;
  defaultInstructions: string;
  hasBillingEmail: boolean;
}) {
  const next = useRef(lines.length);
  const [rows, setRows] = useState<Row[]>(() =>
    lines.map((l, i) => ({
      key: i,
      kind: l.kind,
      serviceDate: l.serviceDate ?? "",
      description: l.description,
      detail: l.detail ?? "",
      quantity: l.quantityMilli != null ? formatQuantity(l.quantityMilli) : "",
      unitLabel: l.unitLabel ?? "",
      rate: dollars(l.rateCents),
      amount: l.quantityMilli != null && l.rateCents != null ? "" : dollars(l.amountCents),
      blockId: l.blockId,
      segmentId: l.segmentId,
      segAmount: l.segmentId ? l.amountCents : null,
      segRate: l.segmentId ? l.rateCents : null,
    })),
  );
  const [credit, setCredit] = useState(dollars(header.plannedCreditCents) || "");
  const [announce, setAnnounce] = useState("");

  const amounts = rows.map(rowAmount);
  const totals = useMemo(() => invoiceTotals(amounts.map((a, i) => ({ kind: rows[i].kind, amountCents: a ?? 0 }))), [amounts, rows]);
  const creditCents = kind === "advance" ? 0 : Math.max(0, Math.min(parseUsd(credit) ?? 0, creditAvailableCents, Math.max(0, totals.totalCents)));
  const invalid = amounts.some((a) => a == null) || rows.some((r) => !r.description.trim());

  const update = (key: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const add = (k: Kind) => {
    const key = next.current++;
    setRows((rs) => [
      ...rs,
      { key, kind: k, serviceDate: "", description: k === "discount" ? "Discount" : k === "fee" ? "" : k === "advance" ? "Advance payment toward prepaid support" : "", detail: "", quantity: "", unitLabel: k === "service" ? "hours" : "", rate: "", amount: "", blockId: null, segmentId: null, segAmount: null, segRate: null },
    ]);
    setAnnounce(`${KIND_LABEL[k]} line added.`);
    requestAnimationFrame(() => document.getElementById(`desc-${key}`)?.focus());
  };
  const move = (i: number, d: -1 | 1) => {
    setRows((rs) => {
      const j = i + d;
      if (j < 0 || j >= rs.length) return rs;
      const out = [...rs];
      [out[i], out[j]] = [out[j], out[i]];
      return out;
    });
    setAnnounce(`Moved to line ${i + d + 1}.`);
  };
  const remove = (i: number) => {
    setRows((rs) => rs.filter((_, x) => x !== i));
    setAnnounce("Line removed.");
  };

  const payload = JSON.stringify(
    rows.map((r) => ({
      kind: r.kind,
      serviceDate: r.serviceDate || null,
      description: r.description,
      detail: r.detail || null,
      quantity: r.quantity,
      unitLabel: r.unitLabel || null,
      rate: r.rate,
      amount: r.amount,
      blockId: r.blockId,
      segmentId: r.segmentId,
    })),
  );

  return (
    <form action={action} className="form">
      <input type="hidden" name="invoiceId" value={invoiceId} />
      <input type="hidden" name="lines" value={payload} />
      <p className="sr-only" role="status" aria-live="polite">
        {announce}
      </p>

      <ol className="lines" aria-label="Invoice lines">
        {rows.map((r, i) => {
          const a = amounts[i];
          const timed = r.quantity.trim() !== "" && r.rate.trim() !== "";
          const from = r.segmentId ? "From scheduled support" : null;
          return (
            <li key={r.key} className="line">
              <div className="field">
                <label className="field__label" htmlFor={`kind-${r.key}`}>
                  Type
                </label>
                <select id={`kind-${r.key}`} className="field__input" value={r.kind} onChange={(e) => update(r.key, { kind: e.target.value as Kind })}>
                  {(kind === "advance" ? (["advance", "adjustment"] as Kind[]) : (["service", "fee", "discount", "adjustment"] as Kind[])).map((k) => (
                    <option key={k} value={k}>
                      {KIND_LABEL[k]}
                    </option>
                  ))}
                </select>
                <label className="field__label" htmlFor={`date-${r.key}`} style={{ marginTop: 8 }}>
                  Date
                </label>
                <input id={`date-${r.key}`} type="date" className="field__input" value={r.serviceDate} onChange={(e) => update(r.key, { serviceDate: e.target.value })} />
              </div>
              <div className="field">
                <label className="field__label" htmlFor={`desc-${r.key}`}>
                  Description
                </label>
                <input id={`desc-${r.key}`} className="field__input" value={r.description} required aria-invalid={!r.description.trim() || undefined} onChange={(e) => update(r.key, { description: e.target.value })} />
                <label className="field__label" htmlFor={`detail-${r.key}`} style={{ marginTop: 8 }}>
                  Detail <span className="muted">(optional)</span>
                </label>
                <input id={`detail-${r.key}`} className="field__input" value={r.detail} onChange={(e) => update(r.key, { detail: e.target.value })} />
                {from ? <p className="hint">{from}</p> : null}
              </div>
              <div className="field">
                <label className="field__label" htmlFor={`qty-${r.key}`}>
                  Quantity
                </label>
                <input id={`qty-${r.key}`} className="field__input" inputMode="decimal" value={r.quantity} onChange={(e) => update(r.key, { quantity: e.target.value })} />
                <label className="field__label" htmlFor={`unit-${r.key}`} style={{ marginTop: 8 }}>
                  Unit
                </label>
                <input id={`unit-${r.key}`} className="field__input" value={r.unitLabel} onChange={(e) => update(r.key, { unitLabel: e.target.value })} />
              </div>
              <div className="field">
                <label className="field__label" htmlFor={`rate-${r.key}`}>
                  Rate ($)
                </label>
                <input id={`rate-${r.key}`} className="field__input" inputMode="decimal" value={r.rate} onChange={(e) => update(r.key, { rate: e.target.value })} />
                <label className="field__label" htmlFor={`amt-${r.key}`} style={{ marginTop: 8 }}>
                  Amount ($)
                </label>
                <input
                  id={`amt-${r.key}`}
                  className="field__input"
                  inputMode="decimal"
                  value={timed ? "" : r.amount}
                  placeholder={timed ? "From rate" : undefined}
                  disabled={timed}
                  onChange={(e) => update(r.key, { amount: e.target.value })}
                />
              </div>
              <div className="line__amount" aria-label={`Line ${i + 1} amount`}>
                {a == null ? <span className="error-text">Check the figures</span> : formatUsd(a)}
              </div>
              <div className="line__tools">
                <button type="button" className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move line ${i + 1} up`}>
                  ↑
                </button>
                <button type="button" className="icon-btn" onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label={`Move line ${i + 1} down`}>
                  ↓
                </button>
                <button type="button" className="link-button" onClick={() => remove(i)}>
                  Remove<span className="sr-only"> line {i + 1}</span>
                </button>
              </div>
            </li>
          );
        })}
      </ol>
      {!rows.length ? <p className="block__note">No lines yet. Add one below.</p> : null}

      <div className="form-actions">
        {kind === "advance" ? (
          <button type="button" className="btn btn--secondary btn--small" onClick={() => add("advance")}>
            Add Advance Line
          </button>
        ) : (
          <>
            <button type="button" className="btn btn--secondary btn--small" onClick={() => add("service")}>
              Add Service
            </button>
            <button type="button" className="btn btn--secondary btn--small" onClick={() => add("fee")}>
              Add Fee
            </button>
            <button type="button" className="btn btn--secondary btn--small" onClick={() => add("discount")}>
              Add Discount
            </button>
          </>
        )}
      </div>

      <dl className="totals" aria-live="polite">
        <div>
          <dt>Subtotal</dt>
          <dd>{formatUsd(totals.subtotalCents)}</dd>
        </div>
        {totals.discountCents ? (
          <div>
            <dt>Discounts</dt>
            <dd>−{formatUsd(totals.discountCents)}</dd>
          </div>
        ) : null}
        <div>
          <dt>Total</dt>
          <dd>{formatUsd(totals.totalCents)}</dd>
        </div>
        {creditCents ? (
          <div>
            <dt>Prepaid credit applied</dt>
            <dd>−{formatUsd(creditCents)}</dd>
          </div>
        ) : null}
        <div className="totals__due">
          <dt>Amount due</dt>
          <dd>{formatUsd(totals.totalCents - creditCents)}</dd>
        </div>
      </dl>

      <div className="form-grid form-grid--4">
        <Field label="Service period from" id="periodStart" type="date" defaultValue={header.periodStart} />
        <Field label="Service period to" id="periodEnd" type="date" defaultValue={header.periodEnd} />
        <Field label="Issue date" id="issueDate" type="date" defaultValue={header.issueDate} hint="Blank means the day you issue." />
        <Field label="Due date" id="dueDate" type="date" defaultValue={header.dueDate} hint="Blank uses the family's terms." />
      </div>
      {kind === "services" && creditAvailableCents > 0 ? (
        <div className="field">
          <label className="field__label" htmlFor="plannedCredit">
            Apply prepaid credit ($)
          </label>
          <p className="hint" id="plannedCredit-hint">
            {formatUsd(creditAvailableCents)} available. Applied when you issue, never more than the total.
          </p>
          <input id="plannedCredit" name="plannedCredit" className="field__input field__input--short" inputMode="decimal" value={credit} onChange={(e) => setCredit(e.target.value)} aria-describedby="plannedCredit-hint" />
          <button type="button" className="link-button" onClick={() => setCredit((Math.min(creditAvailableCents, Math.max(0, totals.totalCents)) / 100).toFixed(2))}>
            Apply the most available
          </button>
        </div>
      ) : (
        <input type="hidden" name="plannedCredit" value="0" />
      )}
      <div className="field">
        <label className="field__label" htmlFor="message">
          Message to the family <span className="muted">(optional)</span>
        </label>
        <textarea id="message" name="message" className="field__input" rows={2} defaultValue={header.message ?? ""} />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="paymentInstructions">
          Payment instructions
        </label>
        <p className="hint" id="paymentInstructions-hint">
          Blank uses your standard instructions.
        </p>
        <textarea id="paymentInstructions" name="paymentInstructions" className="field__input" rows={2} placeholder={defaultInstructions} defaultValue={header.paymentInstructions ?? ""} aria-describedby="paymentInstructions-hint" />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="privateNotes">
          Private note
        </label>
        <p className="hint" id="privateNotes-hint">
          Only you see this. It never appears on the invoice.
        </p>
        <textarea id="privateNotes" name="privateNotes" className="field__input" rows={2} defaultValue={header.privateNotes ?? ""} aria-describedby="privateNotes-hint" />
      </div>

      {invalid ? (
        <p className="error-text" role="alert">
          Every line needs a description and readable figures before it can be saved.
        </p>
      ) : null}
      <div className="form-actions sticky-actions">
        <button type="submit" name="next" value="save" className="btn btn--secondary" disabled={invalid}>
          Save Draft
        </button>
        <button type="submit" name="next" value="preview" className="btn btn--secondary" disabled={invalid}>
          Save and Preview
        </button>
        <button
          type="submit"
          name="next"
          value="issue"
          className="btn btn--primary"
          disabled={invalid || !rows.length}
          onClick={(e) => {
            if (!window.confirm("Issue this invoice? It will be numbered and can then only be voided or replaced. It won't be emailed.")) e.preventDefault();
          }}
        >
          Issue
        </button>
        {hasBillingEmail ? (
          <button
            type="submit"
            name="next"
            value="issue_send"
            className="btn btn--secondary"
            disabled={invalid || !rows.length}
            onClick={(e) => {
              if (!window.confirm("Issue this invoice and email it to the family now?")) e.preventDefault();
            }}
          >
            Issue and Send
          </button>
        ) : null}
      </div>
    </form>
  );
}

function Field({ label, id, hint, defaultValue, type }: { label: string; id: string; hint?: string; defaultValue: string | null; type: string }) {
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      {hint ? (
        <p className="hint" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
      <input id={id} name={id} type={type} className="field__input" defaultValue={defaultValue ?? ""} aria-describedby={hint ? `${id}-hint` : undefined} />
    </div>
  );
}
