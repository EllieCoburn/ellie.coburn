import "server-only";
import { and, eq, inArray, ne, sql } from "drizzle-orm";
import type { Db, DbOrTx, Tx } from "../db";
import { creditLedger, invoices, paymentAllocations, paymentAttempts, payments, refunds, PAYMENT_METHODS } from "../db/schema";
import { isValidDate } from "../core/time";
import { audit } from "../audit";
import { appendEntry, creditBalance, lockFamily } from "./ledger";
import { invoiceMoney, nextReceiptNumber } from "./invoices";

/**
 * Payments and refunds. A payment is either allocated to one invoice (any remainder
 * becomes prepaid credit) or recorded wholly as an advance (prepaid credit). Advance
 * payments are collected money but not earned revenue; services later covered by that
 * credit are earned but not collected again, so nothing is counted twice.
 */

export class PaymentError extends Error {}

export type Method = (typeof PAYMENT_METHODS)[number];

/** What is still owed on an invoice, ignoring a given payment (used when settling it). */
async function owedOn(tx: DbOrTx, invoiceId: string, excludePaymentId?: string) {
  const m = (await invoiceMoney(tx, [invoiceId])).get(invoiceId);
  if (!m || m.status !== "issued") return { owed: 0, money: m };
  let own = 0;
  if (excludePaymentId) {
    const [a] = await tx
      .select({ amount: paymentAllocations.amountCents, status: payments.status })
      .from(paymentAllocations)
      .innerJoin(payments, eq(payments.id, paymentAllocations.paymentId))
      .where(and(eq(paymentAllocations.paymentId, excludePaymentId), eq(paymentAllocations.invoiceId, invoiceId)));
    if (a && (a.status === "succeeded" || a.status === "processing")) own = a.amount;
  }
  const net = m.paidCents - m.refundedCents + m.processingCents - own;
  return { owed: Math.max(0, m.totalCents - m.creditAppliedCents - net), money: m };
}

/**
 * Allocates a succeeded (or processing) payment. To an invoice: up to what is owed,
 * with any excess going to prepaid credit and flagged in the audit log. To an advance
 * request: allocated to it and added to prepaid credit. With no invoice: prepaid credit.
 */
async function allocate(tx: Tx, p: typeof payments.$inferSelect, invoiceId: string | null, actor: string | null) {
  await tx.delete(paymentAllocations).where(eq(paymentAllocations.paymentId, p.id));
  if (!invoiceId) {
    if (p.status === "succeeded")
      await appendEntry(tx, { familyId: p.familyId, entryType: "advance_payment", amountCents: p.amountCents, effectiveDate: p.receivedOn, description: "Advance payment", paymentId: p.id, actor });
    return { allocatedCents: 0, excessCents: p.amountCents };
  }
  const [inv] = await tx.select().from(invoices).where(eq(invoices.id, invoiceId)).for("update");
  if (!inv || inv.familyId !== p.familyId) throw new PaymentError("Invoice not found for this family.");
  if (inv.status !== "issued") {
    // Paid against an invoice that has since been voided: keep the money as credit.
    if (p.status === "succeeded")
      await appendEntry(tx, { familyId: p.familyId, entryType: "overpayment", amountCents: p.amountCents, effectiveDate: p.receivedOn, description: `Payment received after invoice ${inv.number ?? ""} was voided`.trim(), paymentId: p.id, invoiceId: inv.id, actor });
    await audit(tx, { actor, action: "payment_on_void_invoice", entity: "payment", entityId: p.id, familyId: p.familyId, details: { invoiceId } });
    return { allocatedCents: 0, excessCents: p.amountCents };
  }
  const { owed } = await owedOn(tx, invoiceId, p.id);
  const allocated = Math.min(owed, p.amountCents);
  if (allocated > 0) await tx.insert(paymentAllocations).values({ paymentId: p.id, invoiceId, amountCents: allocated });
  if (inv.kind === "advance" && allocated > 0 && p.status === "succeeded") {
    await appendEntry(tx, { familyId: p.familyId, entryType: "advance_payment", amountCents: allocated, effectiveDate: p.receivedOn, description: `Advance payment, ${inv.number}`, paymentId: p.id, invoiceId, actor });
  }
  const excess = p.amountCents - allocated;
  if (excess > 0 && p.status === "succeeded") {
    await appendEntry(tx, { familyId: p.familyId, entryType: "overpayment", amountCents: excess, effectiveDate: p.receivedOn, description: `Overpayment on invoice ${inv.number} kept as prepaid credit`, paymentId: p.id, invoiceId, actor });
    await audit(tx, { actor, action: "overpayment", entity: "payment", entityId: p.id, familyId: p.familyId, details: { invoiceId, excessCents: excess } });
  }
  return { allocatedCents: allocated, excessCents: excess };
}

export interface ExternalPaymentInput {
  familyId: string;
  method: Exclude<Method, "stripe">;
  amountCents: number;
  receivedOn: string;
  reference?: string | null;
  privateNotes?: string | null;
  /** Null records an advance (prepaid credit). */
  invoiceId: string | null;
}

/** Zelle, check, cash, bank transfer: recorded by Ellie, applied immediately, no Stripe involved. */
export async function recordExternalPayment(db: Db, input: ExternalPaymentInput, actor: string | null, today: string) {
  if (!Number.isSafeInteger(input.amountCents) || input.amountCents <= 0) throw new PaymentError("Enter an amount.");
  if (!(PAYMENT_METHODS as readonly string[]).includes(input.method) || input.method === ("stripe" as string)) throw new PaymentError("Choose a payment method.");
  if (!isValidDate(input.receivedOn) || input.receivedOn > today) throw new PaymentError("The date received can't be in the future.");
  const result = await db.transaction(async (tx) => {
    await lockFamily(tx, input.familyId);
    const year = Number(input.receivedOn.slice(0, 4));
    const [p] = await tx
      .insert(payments)
      .values({
        familyId: input.familyId,
        method: input.method,
        status: "succeeded",
        amountCents: input.amountCents,
        receivedOn: input.receivedOn,
        reference: input.reference?.trim() || null,
        privateNotes: input.privateNotes?.trim() || null,
        receiptNumber: await nextReceiptNumber(tx, year),
        createdBy: actor,
        succeededAt: new Date(),
      })
      .returning();
    const a = await allocate(tx, p, input.invoiceId, actor);
    await audit(tx, { actor, action: "record_payment", entity: "payment", entityId: p.id, familyId: input.familyId, details: { method: input.method, amountCents: input.amountCents, invoiceId: input.invoiceId, ...a } });
    return { payment: p, ...a };
  });
  return result;
}

/**
 * Corrects a mistaken external payment: the payment is marked reversed (so it no longer
 * counts toward any invoice) and credit it created is reversed in the ledger. Refused
 * if that credit has already been spent.
 */
export async function reverseExternalPayment(db: Db, paymentId: string, reason: string, actor: string | null, today: string) {
  if (!reason.trim()) throw new PaymentError("Explain the correction.");
  return db.transaction(async (tx) => {
    const [p] = await tx.select().from(payments).where(eq(payments.id, paymentId)).for("update");
    if (!p) throw new PaymentError("Payment not found.");
    if (p.method === "stripe") throw new PaymentError("Online payments are corrected with a refund.");
    if (p.status !== "succeeded") throw new PaymentError("This payment can't be reversed.");
    await lockFamily(tx, p.familyId);
    const credits = await tx
      .select()
      .from(creditLedger)
      .where(and(eq(creditLedger.paymentId, paymentId), inArray(creditLedger.entryType, ["advance_payment", "overpayment"])));
    const toReverse = credits.reduce((s, c) => s + c.amountCents, 0);
    if (toReverse > 0 && (await creditBalance(tx, p.familyId)) < toReverse)
      throw new PaymentError("Part of this payment's credit has already been applied. Reverse those applications first.");
    for (const c of credits) {
      await appendEntry(tx, { familyId: p.familyId, entryType: "reversal", amountCents: -c.amountCents, effectiveDate: today, description: `Reversal: ${reason.trim()}`, paymentId, reversesEntryId: c.id, actor });
    }
    await tx.update(payments).set({ status: "reversed" }).where(eq(payments.id, paymentId));
    await audit(tx, { actor, action: "reverse_payment", entity: "payment", entityId: paymentId, familyId: p.familyId, details: { amountCents: p.amountCents } });
  });
}

/**
 * Records a refund against a payment. The part refunded from an invoice reopens that
 * invoice's balance; any part of an advance or overpayment comes out of prepaid credit
 * (which must still be available).
 */
export async function recordRefund(
  db: Db,
  input: { paymentId: string; amountCents: number; reason: string; refundedOn: string; stripeRefundId?: string | null; status?: "pending" | "succeeded" | "failed" },
  actor: string | null,
  existingTx?: Tx,
) {
  const run = async (tx: Tx) => {
    if (input.stripeRefundId) {
      const [dup] = await tx.select().from(refunds).where(eq(refunds.stripeRefundId, input.stripeRefundId));
      if (dup) return dup;
    }
    const [p] = await tx.select().from(payments).where(eq(payments.id, input.paymentId)).for("update");
    if (!p || p.status !== "succeeded") throw new PaymentError("Only received payments can be refunded.");
    await lockFamily(tx, p.familyId);
    const [prior] = await tx
      .select({ total: sql<string>`coalesce(sum(${refunds.amountCents}), 0)` })
      .from(refunds)
      .where(and(eq(refunds.paymentId, p.id), ne(refunds.status, "failed")));
    if (Number(prior.total) + input.amountCents > p.amountCents) throw new PaymentError("That's more than was paid.");
    const allocs = await tx
      .select({ invoiceId: paymentAllocations.invoiceId, amount: paymentAllocations.amountCents, kind: invoices.kind, status: invoices.status })
      .from(paymentAllocations)
      .innerJoin(invoices, eq(invoices.id, paymentAllocations.invoiceId))
      .where(eq(paymentAllocations.paymentId, p.id));
    // A payment on a voided invoice already became prepaid credit, so it refunds from credit.
    const serviceAlloc = allocs.find((a) => a.kind === "services" && a.status === "issued");
    // Refund from the invoice first (up to what's left of its allocation), then from credit.
    let fromInvoice = 0;
    if (serviceAlloc) {
      const [r] = await tx
        .select({ total: sql<string>`coalesce(sum(${refunds.amountCents}), 0)` })
        .from(refunds)
        .where(and(eq(refunds.paymentId, p.id), eq(refunds.invoiceId, serviceAlloc.invoiceId), ne(refunds.status, "failed")));
      fromInvoice = Math.min(input.amountCents, serviceAlloc.amount - Number(r.total));
    }
    const fromCredit = input.amountCents - fromInvoice;
    const status = input.status ?? "succeeded";
    const rows = [];
    if (fromInvoice > 0) {
      const [r] = await tx
        .insert(refunds)
        .values({ paymentId: p.id, invoiceId: serviceAlloc!.invoiceId, amountCents: fromInvoice, reason: input.reason, refundedOn: input.refundedOn, stripeRefundId: fromCredit > 0 ? null : input.stripeRefundId ?? null, status, createdBy: actor })
        .returning();
      rows.push(r);
    }
    if (fromCredit > 0) {
      const [r] = await tx
        .insert(refunds)
        .values({ paymentId: p.id, invoiceId: null, amountCents: fromCredit, reason: input.reason, refundedOn: input.refundedOn, stripeRefundId: input.stripeRefundId ?? null, status, createdBy: actor })
        .returning();
      rows.push(r);
      if (status !== "failed")
        await appendEntry(tx, { familyId: p.familyId, entryType: "refund", amountCents: -fromCredit, effectiveDate: input.refundedOn, description: `Refund: ${input.reason}`.slice(0, 300), paymentId: p.id, actor });
    }
    await audit(tx, { actor, action: "refund", entity: "payment", entityId: p.id, familyId: p.familyId, details: { amountCents: input.amountCents, fromInvoice, fromCredit, stripeRefundId: input.stripeRefundId ?? null } });
    return rows[0];
  };
  return existingTx ? run(existingTx) : db.transaction(run);
}

// ---------------------------------------------------------------------------
// Stripe settlement (called from verified webhooks only)

export interface StripeOutcome {
  sessionId: string;
  paymentIntentId: string | null;
  amountCents: number;
  /** "paid" settles now; "processing" (ACH) waits; "failed" releases the balance. */
  state: "paid" | "processing" | "failed";
}

/**
 * Applies a checkout outcome exactly once and in order: a payment never moves backward
 * (succeeded stays succeeded), duplicate or late events are no-ops, and amounts come
 * from Stripe's verified event, never from the browser.
 */
export async function settleCheckout(db: Db, o: StripeOutcome, today: string) {
  return db.transaction(async (tx) => {
    const [attempt] = await tx.select().from(paymentAttempts).where(eq(paymentAttempts.stripeSessionId, o.sessionId)).for("update");
    if (!attempt) return { outcome: "unknown_session" as const };
    await lockFamily(tx, attempt.familyId);
    const [existing] = await tx.select().from(payments).where(eq(payments.stripeCheckoutSessionId, o.sessionId)).for("update");

    if (existing && (existing.status === "succeeded" || existing.status === "failed" || existing.status === "reversed")) return { outcome: "already_final" as const, payment: existing };
    if (existing && existing.status === "processing" && o.state === "processing") return { outcome: "unchanged" as const, payment: existing };

    const status = o.state === "paid" ? "succeeded" : o.state === "processing" ? "processing" : "failed";
    let p = existing;
    if (!p) {
      [p] = await tx
        .insert(payments)
        .values({
          familyId: attempt.familyId,
          method: "stripe",
          status,
          amountCents: o.amountCents,
          receivedOn: today,
          stripeCheckoutSessionId: o.sessionId,
          stripePaymentIntentId: o.paymentIntentId,
          createdBy: attempt.createdBy,
        })
        .returning();
    } else {
      [p] = await tx.update(payments).set({ status, stripePaymentIntentId: o.paymentIntentId ?? existing.stripePaymentIntentId }).where(eq(payments.id, p.id)).returning();
    }
    if (status === "succeeded") {
      [p] = await tx
        .update(payments)
        .set({ succeededAt: new Date(), receivedOn: today, receiptNumber: p.receiptNumber ?? (await nextReceiptNumber(tx, Number(today.slice(0, 4)))) })
        .where(eq(payments.id, p.id))
        .returning();
    }
    let allocation = { allocatedCents: 0, excessCents: 0 };
    if (status === "failed") await tx.delete(paymentAllocations).where(eq(paymentAllocations.paymentId, p.id));
    else allocation = await allocate(tx, p, attempt.invoiceId, null);
    await tx
      .update(paymentAttempts)
      .set({ status: status === "failed" ? "failed" : "complete" })
      .where(eq(paymentAttempts.id, attempt.id));
    await audit(tx, { action: `stripe_${status}`, entity: "payment", entityId: p.id, familyId: p.familyId, details: { amountCents: p.amountCents, invoiceId: attempt.invoiceId, ...allocation } });
    return { outcome: status, payment: p, invoiceId: attempt.invoiceId, ...allocation };
  });
}

export async function markAttemptExpired(db: DbOrTx, sessionId: string) {
  await db
    .update(paymentAttempts)
    .set({ status: "expired" })
    .where(and(eq(paymentAttempts.stripeSessionId, sessionId), inArray(paymentAttempts.status, ["creating", "open"])));
}

export async function markDisputed(db: DbOrTx, paymentIntentId: string, disputed: boolean) {
  const [p] = await db.update(payments).set({ disputed }).where(eq(payments.stripePaymentIntentId, paymentIntentId)).returning();
  if (p) await audit(db, { action: disputed ? "dispute_opened" : "dispute_closed", entity: "payment", entityId: p.id, familyId: p.familyId });
  return p ?? null;
}
