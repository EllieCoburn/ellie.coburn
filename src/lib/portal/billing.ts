import "server-only";
import type { Queryable } from "@/lib/db";
import { publishedServices } from "@/content/services";
import { getAgreement, type Agreement } from "./records";
import { formatCents, formatHours, lineAmount } from "./money";

/**
 * Invoices, prepaid credit and payments: the practice's own records. Stripe only
 * processes card and bank payments; the result is settled here.
 *
 * Every function that changes money runs inside a transaction (`Queryable` from
 * `db.tx`) and locks the invoice row first, so concurrent requests and webhook
 * deliveries can't double-count.
 */

export type InvoiceKind = "services" | "arrangement" | "advance";
export type InvoiceStatus = "draft" | "open" | "paid" | "void";

export interface Invoice {
  id: string;
  family_id: string;
  agreement_id: string | null;
  kind: InvoiceKind;
  number: string | null;
  status: InvoiceStatus;
  total_cents: number;
  credit_applied_cents: number;
  amount_paid_cents: number;
  memo: string | null;
  issued_at: Date | null;
  due_on: string | null;
  paid_at: Date | null;
  voided_at: Date | null;
  created_at: Date;
}

export interface InvoiceLine {
  id: string;
  invoice_id: string;
  position: number;
  description: string;
  service_slug: string | null;
  quantity_x100: number;
  unit_amount_cents: number;
  amount_cents: number;
  session_id: string | null;
}

export type PaymentStatus = "pending" | "processing" | "succeeded" | "failed" | "canceled";
export type PaymentMethod = "card" | "us_bank_account" | "check" | "bank_transfer" | "cash" | "other";

export interface Payment {
  id: string;
  family_id: string;
  invoice_id: string;
  amount_cents: number;
  currency: "usd";
  method: PaymentMethod | null;
  source: "stripe" | "offline";
  status: PaymentStatus;
  amount_refunded_cents: number;
  disputed: boolean;
  needs_review: string | null;
  stripe_checkout_session_id: string | null;
  stripe_payment_intent_id: string | null;
  checkout_url: string | null;
  checkout_expires_at: Date | null;
  reference: string | null;
  created_at: Date;
  settled_at: Date | null;
}

export interface LedgerEntry {
  id: string;
  family_id: string;
  agreement_id: string | null;
  kind: "credit_purchase" | "credit_applied" | "refund" | "adjustment";
  amount_cents: number;
  invoice_id: string | null;
  payment_id: string | null;
  memo: string | null;
  created_at: Date;
}

export class BillingError extends Error {
  constructor(public code: string) {
    super(code);
  }
}

const INVOICE_COLS = `id, family_id, agreement_id, kind, number, status, total_cents, credit_applied_cents,
  amount_paid_cents, memo, issued_at, to_char(due_on, 'YYYY-MM-DD') AS due_on, paid_at, voided_at, created_at`;

export const amountDue = (inv: Pick<Invoice, "total_cents" | "credit_applied_cents" | "amount_paid_cents">) =>
  Math.max(0, inv.total_cents - inv.credit_applied_cents - inv.amount_paid_cents);

// Reading ----------------------------------------------------------------------------

export async function listInvoices(q: Queryable, familyId: string, opts: { includeDrafts?: boolean } = {}) {
  return q.query<Invoice>(
    `SELECT ${INVOICE_COLS} FROM invoices WHERE family_id = $1 ${opts.includeDrafts ? "" : "AND status <> 'draft'"}
     ORDER BY coalesce(issued_at, created_at) DESC`,
    [familyId],
  );
}

export async function getInvoice(q: Queryable, familyId: string, invoiceId: string, opts: { includeDrafts?: boolean; lock?: boolean } = {}) {
  if (!isUuid(invoiceId)) return null;
  const [row] = await q.query<Invoice>(
    `SELECT ${INVOICE_COLS} FROM invoices WHERE id = $1 AND family_id = $2 ${opts.includeDrafts ? "" : "AND status <> 'draft'"}
     ${opts.lock ? "FOR UPDATE" : ""}`,
    [invoiceId, familyId],
  );
  return row ?? null;
}

export async function getInvoiceLines(q: Queryable, invoiceId: string) {
  return q.query<InvoiceLine>("SELECT * FROM invoice_lines WHERE invoice_id = $1 ORDER BY position, id", [invoiceId]);
}

export async function listPayments(q: Queryable, familyId: string) {
  return q.query<Payment & { invoice_number: string | null }>(
    `SELECT p.*, i.number AS invoice_number FROM payments p JOIN invoices i ON i.id = p.invoice_id
     WHERE p.family_id = $1 AND p.status <> 'pending' AND p.status <> 'canceled' ORDER BY p.created_at DESC`,
    [familyId],
  );
}

export async function paymentsForInvoice(q: Queryable, familyId: string, invoiceId: string) {
  return q.query<Payment>("SELECT * FROM payments WHERE invoice_id = $1 AND family_id = $2 ORDER BY created_at DESC", [invoiceId, familyId]);
}

export async function listLedger(q: Queryable, familyId: string) {
  return q.query<LedgerEntry & { invoice_number: string | null }>(
    `SELECT l.*, i.number AS invoice_number FROM ledger_entries l LEFT JOIN invoices i ON i.id = l.invoice_id
     WHERE l.family_id = $1 ORDER BY l.created_at DESC, l.id`,
    [familyId],
  );
}

export interface Balances {
  /** Credit from advance payments, usable on any invoice. */
  general: number;
  /** Credit per prepaid arrangement, usable only on that arrangement's invoices. */
  byAgreement: Record<string, number>;
  total: number;
}

export async function balances(q: Queryable, familyId: string): Promise<Balances> {
  const rows = await q.query<{ agreement_id: string | null; sum: number }>(
    "SELECT agreement_id, sum(amount_cents)::int AS sum FROM ledger_entries WHERE family_id = $1 GROUP BY agreement_id",
    [familyId],
  );
  const out: Balances = { general: 0, byAgreement: {}, total: 0 };
  for (const r of rows) {
    if (r.agreement_id) out.byAgreement[r.agreement_id] = r.sum;
    else out.general = r.sum;
    out.total += r.sum;
  }
  return out;
}

// Drafting ---------------------------------------------------------------------------

export async function createDraftInvoice(
  q: Queryable,
  input: { familyId: string; kind: InvoiceKind; agreementId?: string | null; memo?: string | null; dueOn?: string | null },
) {
  let agreement: Agreement | null = null;
  if (input.agreementId) {
    agreement = await getAgreement(q, input.familyId, input.agreementId);
    if (!agreement) throw new BillingError("agreement_not_found");
  }
  if (input.kind === "arrangement" && (!agreement || agreement.kind !== "prepaid")) throw new BillingError("arrangement_requires_prepaid_agreement");
  if (input.kind === "advance" && agreement) throw new BillingError("advance_has_no_agreement");

  const [inv] = await q.query<Invoice>(
    `INSERT INTO invoices (family_id, agreement_id, kind, memo, due_on) VALUES ($1, $2, $3, $4, $5) RETURNING ${INVOICE_COLS}`,
    [input.familyId, agreement?.id ?? null, input.kind, input.memo?.trim() || null, input.dueOn || null],
  );
  if (input.kind === "arrangement" && agreement) {
    await addLine(q, input.familyId, inv.id, {
      description: `Prepaid arrangement: ${formatHours(agreement.prepaid_hours_x100!)} at ${formatCents(agreement.rate_cents)} per hour`,
      quantityX100: 100,
      unitAmountCents: agreement.prepaid_total_cents!,
    });
  }
  return (await getInvoice(q, input.familyId, inv.id, { includeDrafts: true }))!;
}

async function lockDraft(q: Queryable, familyId: string, invoiceId: string) {
  const inv = await getInvoice(q, familyId, invoiceId, { includeDrafts: true, lock: true });
  if (!inv) throw new BillingError("invoice_not_found");
  if (inv.status !== "draft") throw new BillingError("invoice_not_draft");
  return inv;
}

async function recalcTotal(q: Queryable, invoiceId: string) {
  await q.query(
    "UPDATE invoices SET total_cents = coalesce((SELECT sum(amount_cents) FROM invoice_lines WHERE invoice_id = $1), 0) WHERE id = $1",
    [invoiceId],
  );
}

export async function addLine(
  q: Queryable,
  familyId: string,
  invoiceId: string,
  line: { description: string; serviceSlug?: string | null; quantityX100: number; unitAmountCents: number; sessionId?: string | null },
) {
  await lockDraft(q, familyId, invoiceId);
  const [{ next }] = await q.query<{ next: number }>(
    "SELECT coalesce(max(position), 0)::int + 1 AS next FROM invoice_lines WHERE invoice_id = $1",
    [invoiceId],
  );
  await q.query(
    `INSERT INTO invoice_lines (invoice_id, position, description, service_slug, quantity_x100, unit_amount_cents, amount_cents, session_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      invoiceId,
      next,
      line.description.trim(),
      line.serviceSlug || null,
      line.quantityX100,
      line.unitAmountCents,
      lineAmount(line.quantityX100, line.unitAmountCents),
      line.sessionId || null,
    ],
  );
  await recalcTotal(q, invoiceId);
}

export async function removeLine(q: Queryable, familyId: string, invoiceId: string, lineId: string) {
  await lockDraft(q, familyId, invoiceId);
  const [line] = await q.query<InvoiceLine>("DELETE FROM invoice_lines WHERE id = $1 AND invoice_id = $2 RETURNING *", [lineId, invoiceId]);
  if (line?.session_id) await q.query("UPDATE scheduled_sessions SET invoice_id = NULL WHERE id = $1", [line.session_id]);
  await recalcTotal(q, invoiceId);
}

/**
 * Adds completed, unbilled sessions to a draft services invoice at the agreement's
 * rate (or the given hourly rate when a session has no agreement).
 */
export async function addCompletedSessions(q: Queryable, familyId: string, invoiceId: string, fallbackRateCents?: number) {
  const inv = await lockDraft(q, familyId, invoiceId);
  if (inv.kind !== "services") throw new BillingError("not_services_invoice");
  const sessions = await q.query<{ id: string; service_slug: string; starts_at: Date; duration_x100: number; rate_cents: number | null }>(
    `SELECT s.id, s.service_slug, s.starts_at, s.duration_x100, a.rate_cents
     FROM scheduled_sessions s LEFT JOIN service_agreements a ON a.id = s.agreement_id
     WHERE s.family_id = $1 AND s.status = 'completed' AND s.invoice_id IS NULL
       AND ($2::uuid IS NULL OR s.agreement_id = $2)
     ORDER BY s.starts_at FOR UPDATE OF s`,
    [familyId, inv.agreement_id],
  );
  let added = 0;
  for (const s of sessions) {
    const rate = s.rate_cents ?? fallbackRateCents;
    if (rate === undefined) continue;
    const day = s.starts_at.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/Los_Angeles" });
    await addLine(q, familyId, invoiceId, {
      description: `${serviceLabel(s.service_slug)}, ${day}`,
      serviceSlug: s.service_slug,
      quantityX100: s.duration_x100,
      unitAmountCents: rate,
      sessionId: s.id,
    });
    await q.query("UPDATE scheduled_sessions SET invoice_id = $1 WHERE id = $2", [invoiceId, s.id]);
    added += 1;
  }
  return added;
}

/** The service's page title ("Postpartum Care"), for invoice lines and schedules. */
export function serviceLabel(slug: string) {
  const s = publishedServices.find((x) => x.slug === slug);
  return s ? s.title ?? s.name : "Service";
}

export async function deleteDraft(q: Queryable, familyId: string, invoiceId: string) {
  await lockDraft(q, familyId, invoiceId);
  await q.query("UPDATE scheduled_sessions SET invoice_id = NULL WHERE invoice_id = $1", [invoiceId]);
  await q.query("DELETE FROM invoices WHERE id = $1", [invoiceId]);
}

// Issuing and voiding --------------------------------------------------------------

/**
 * Issues a draft: assigns the next number and, for services invoices, applies prepaid
 * credit first (the arrangement's own credit, then general credit).
 */
export async function issueInvoice(q: Queryable, familyId: string, invoiceId: string) {
  const inv = await lockDraft(q, familyId, invoiceId);
  if (inv.total_cents <= 0) throw new BillingError("invoice_empty");
  await q.query("SELECT id FROM families WHERE id = $1 FOR UPDATE", [familyId]);
  const [{ n }] = await q.query<{ n: string }>("SELECT nextval('invoice_number_seq')::text AS n");
  const number = `EC-${n.padStart(4, "0")}`;
  await q.query("UPDATE invoices SET status = 'open', number = $2, issued_at = now() WHERE id = $1", [invoiceId, number]);

  if (inv.kind === "services") {
    let remaining = inv.total_cents;
    const b = await balances(q, familyId);
    const pools: [string | null, number][] = [];
    if (inv.agreement_id) pools.push([inv.agreement_id, b.byAgreement[inv.agreement_id] ?? 0]);
    pools.push([null, b.general]);
    let applied = 0;
    for (const [agreementId, available] of pools) {
      const use = Math.min(remaining, Math.max(0, available));
      if (use <= 0) continue;
      await q.query(
        "INSERT INTO ledger_entries (family_id, agreement_id, kind, amount_cents, invoice_id, memo) VALUES ($1, $2, 'credit_applied', $3, $4, $5)",
        [familyId, agreementId, -use, invoiceId, `Applied to invoice ${number}`],
      );
      remaining -= use;
      applied += use;
    }
    if (applied) await q.query("UPDATE invoices SET credit_applied_cents = $2 WHERE id = $1", [invoiceId, applied]);
  }
  await markPaidIfCovered(q, invoiceId);
  return (await getInvoice(q, familyId, invoiceId))!;
}

async function markPaidIfCovered(q: Queryable, invoiceId: string) {
  await q.query(
    `UPDATE invoices SET status = 'paid', paid_at = now()
     WHERE id = $1 AND status = 'open' AND credit_applied_cents + amount_paid_cents >= total_cents`,
    [invoiceId],
  );
}

/** Voids an open invoice with no settled or in-flight payments, returning any credit. */
export async function voidInvoice(q: Queryable, familyId: string, invoiceId: string) {
  const inv = await getInvoice(q, familyId, invoiceId, { lock: true });
  if (!inv) throw new BillingError("invoice_not_found");
  if (inv.status !== "open") throw new BillingError("invoice_not_open");
  const busy = await q.query("SELECT 1 FROM payments WHERE invoice_id = $1 AND status IN ('processing', 'succeeded')", [invoiceId]);
  if (busy.length) throw new BillingError("invoice_has_payments");
  const applied = await q.query<{ agreement_id: string | null; sum: number }>(
    "SELECT agreement_id, sum(amount_cents)::int AS sum FROM ledger_entries WHERE invoice_id = $1 AND kind = 'credit_applied' GROUP BY agreement_id",
    [invoiceId],
  );
  for (const a of applied) {
    if (a.sum === 0) continue;
    await q.query(
      "INSERT INTO ledger_entries (family_id, agreement_id, kind, amount_cents, invoice_id, memo) VALUES ($1, $2, 'adjustment', $3, $4, $5)",
      [familyId, a.agreement_id, -a.sum, invoiceId, `Credit returned from void invoice ${inv.number}`],
    );
  }
  await q.query("UPDATE payments SET status = 'canceled', updated_at = now() WHERE invoice_id = $1 AND status = 'pending'", [invoiceId]);
  await q.query("UPDATE scheduled_sessions SET invoice_id = NULL WHERE invoice_id = $1", [invoiceId]);
  await q.query("UPDATE invoices SET status = 'void', voided_at = now(), credit_applied_cents = 0 WHERE id = $1", [invoiceId]);
}

export async function addAdjustment(q: Queryable, familyId: string, input: { amountCents: number; agreementId?: string | null; memo: string }) {
  if (!Number.isInteger(input.amountCents) || input.amountCents === 0) throw new BillingError("invalid_amount");
  if (input.agreementId && !(await getAgreement(q, familyId, input.agreementId))) throw new BillingError("agreement_not_found");
  await q.query(
    "INSERT INTO ledger_entries (family_id, agreement_id, kind, amount_cents, memo) VALUES ($1, $2, 'adjustment', $3, $4)",
    [familyId, input.agreementId || null, input.amountCents, input.memo.trim()],
  );
}

// Payments ---------------------------------------------------------------------------

const RANK: Record<PaymentStatus, number> = { pending: 0, processing: 1, succeeded: 2, failed: 2, canceled: 2 };

export async function getPaymentForUpdate(q: Queryable, where: { id?: string; checkoutSessionId?: string; paymentIntentId?: string }) {
  const [col, val] = where.id
    ? ["id", where.id]
    : where.checkoutSessionId
      ? ["stripe_checkout_session_id", where.checkoutSessionId]
      : ["stripe_payment_intent_id", where.paymentIntentId];
  if (!val || (col === "id" && !isUuid(val))) return null;
  const [row] = await q.query<Payment>(`SELECT * FROM payments WHERE ${col} = $1 FOR UPDATE`, [val]);
  return row ?? null;
}

/** Moves a payment forward. Never moves it backward (events can arrive out of order). */
async function advance(q: Queryable, payment: Payment, status: PaymentStatus, extra: { method?: string | null; paymentIntentId?: string | null } = {}) {
  if (payment.status !== "pending" && payment.status !== "processing") return false;
  if (RANK[status] < RANK[payment.status]) return false;
  await q.query(
    `UPDATE payments SET status = $2, method = coalesce($3, method), stripe_payment_intent_id = coalesce(stripe_payment_intent_id, $4),
       updated_at = now() WHERE id = $1`,
    [payment.id, status, extra.method ?? null, extra.paymentIntentId ?? null],
  );
  return status !== payment.status;
}

export async function markProcessing(q: Queryable, payment: Payment, extra: { method?: string | null; paymentIntentId?: string | null }) {
  return advance(q, payment, "processing", extra);
}

export async function markFailed(q: Queryable, payment: Payment, extra: { paymentIntentId?: string | null } = {}) {
  return advance(q, payment, "failed", extra);
}

export async function markCanceled(q: Queryable, payment: Payment) {
  if (payment.status !== "pending") return false;
  return advance(q, payment, "canceled");
}

/**
 * Settles a payment once the money is confirmed: card at completion, bank debit when
 * it clears, offline payments when recorded. Credits prepaid balances for arrangement
 * and advance invoices. Returns false when it was already settled (idempotent).
 */
export async function settlePayment(
  q: Queryable,
  payment: Payment,
  extra: { method?: string | null; paymentIntentId?: string | null; amountReceivedCents?: number | null } = {},
) {
  if (payment.status === "succeeded") return false;
  const inv = await getInvoice(q, payment.family_id, payment.invoice_id, { lock: true });
  if (!inv) throw new BillingError("invoice_not_found");

  const review: string[] = [];
  if (extra.amountReceivedCents != null && extra.amountReceivedCents !== payment.amount_cents) review.push("amount differs from Stripe");
  if (inv.status === "void") review.push("invoice was void when the payment settled");
  if (inv.status === "paid" || payment.amount_cents > amountDue(inv)) review.push("overpayment");
  if (payment.status === "failed" || payment.status === "canceled") review.push(`settled after ${payment.status}`);

  await q.query(
    `UPDATE payments SET status = 'succeeded', settled_at = now(), method = coalesce($2, method),
       stripe_payment_intent_id = coalesce(stripe_payment_intent_id, $3), needs_review = $4, updated_at = now() WHERE id = $1`,
    [payment.id, extra.method ?? null, extra.paymentIntentId ?? null, review.length ? review.join("; ") : null],
  );
  await q.query("UPDATE invoices SET amount_paid_cents = amount_paid_cents + $2 WHERE id = $1", [inv.id, payment.amount_cents]);
  await markPaidIfCovered(q, inv.id);

  if (inv.kind === "arrangement" || inv.kind === "advance") {
    await q.query(
      `INSERT INTO ledger_entries (family_id, agreement_id, kind, amount_cents, invoice_id, payment_id, memo)
       VALUES ($1, $2, 'credit_purchase', $3, $4, $5, $6) ON CONFLICT DO NOTHING`,
      [
        inv.family_id,
        inv.kind === "arrangement" ? inv.agreement_id : null,
        payment.amount_cents,
        inv.id,
        payment.id,
        inv.kind === "arrangement" ? `Prepaid arrangement, invoice ${inv.number}` : `Advance payment, invoice ${inv.number}`,
      ],
    );
  }
  return true;
}

/**
 * Records a refund from Stripe. `cumulativeRefundedCents` is the charge's total refunded
 * so far, which makes repeated or out-of-order events harmless. Refunded prepaid credit
 * is removed from the balance.
 */
export async function applyRefund(q: Queryable, payment: Payment, cumulativeRefundedCents: number) {
  const delta = Math.min(cumulativeRefundedCents, payment.amount_cents) - payment.amount_refunded_cents;
  if (delta <= 0) return false;
  await q.query("UPDATE payments SET amount_refunded_cents = amount_refunded_cents + $2, updated_at = now() WHERE id = $1", [payment.id, delta]);
  const [purchase] = await q.query<LedgerEntry>(
    "SELECT * FROM ledger_entries WHERE payment_id = $1 AND kind = 'credit_purchase'",
    [payment.id],
  );
  if (purchase) {
    await q.query(
      `INSERT INTO ledger_entries (family_id, agreement_id, kind, amount_cents, invoice_id, payment_id, memo)
       VALUES ($1, $2, 'refund', $3, $4, $5, 'Refund')`,
      [payment.family_id, purchase.agreement_id, -delta, payment.invoice_id, payment.id],
    );
  }
  await q.query("UPDATE payments SET needs_review = concat_ws('; ', needs_review, 'refunded') WHERE id = $1", [payment.id]);
  return true;
}

export async function markDisputed(q: Queryable, payment: Payment) {
  if (payment.disputed) return false;
  await q.query(
    "UPDATE payments SET disputed = true, needs_review = concat_ws('; ', needs_review, 'disputed'), updated_at = now() WHERE id = $1",
    [payment.id],
  );
  return true;
}

/** A payment received outside Stripe (check, bank transfer), recorded by Ellie. */
export async function recordOfflinePayment(
  q: Queryable,
  input: { familyId: string; invoiceId: string; amountCents: number; method: Exclude<PaymentMethod, "card" | "us_bank_account">; reference?: string | null },
) {
  const inv = await getInvoice(q, input.familyId, input.invoiceId, { lock: true });
  if (!inv) throw new BillingError("invoice_not_found");
  if (inv.status !== "open") throw new BillingError("invoice_not_open");
  if (!Number.isInteger(input.amountCents) || input.amountCents <= 0 || input.amountCents > amountDue(inv)) throw new BillingError("invalid_amount");
  const [payment] = await q.query<Payment>(
    `INSERT INTO payments (family_id, invoice_id, amount_cents, method, source, status, reference)
     VALUES ($1, $2, $3, $4, 'offline', 'pending', $5) RETURNING *`,
    [input.familyId, input.invoiceId, input.amountCents, input.method, input.reference?.trim() || null],
  );
  await settlePayment(q, payment);
  return payment;
}

export async function paymentsNeedingReview(q: Queryable) {
  return q.query<Payment & { display_name: string; invoice_number: string | null }>(
    `SELECT p.*, f.display_name, i.number AS invoice_number FROM payments p
     JOIN families f ON f.id = p.family_id JOIN invoices i ON i.id = p.invoice_id
     WHERE p.needs_review IS NOT NULL OR p.disputed ORDER BY p.updated_at DESC LIMIT 50`,
  );
}

export function isUuid(s: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
}
