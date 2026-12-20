/**
 * Pure billing rules: rate hierarchy, segment arithmetic and validation, invoice
 * totals and statuses. No database access; fully unit-tested.
 */
import { hourlyAmount, quantityAmount, sumCents } from "./money";
import { minutesBetween } from "./time";

// ---------------------------------------------------------------------------
// Rate hierarchy: invoice override > appointment override > family rate > service default.

export interface RateSources {
  serviceDefaultCents?: number | null;
  familyRateCents?: number | null;
  appointmentRateCents?: number | null;
  invoiceRateCents?: number | null;
}
export type RateSource = "invoice" | "appointment" | "family" | "service" | "none";

export function resolveRate(s: RateSources): { rateCents: number; source: RateSource } {
  if (s.invoiceRateCents != null) return { rateCents: s.invoiceRateCents, source: "invoice" };
  if (s.appointmentRateCents != null) return { rateCents: s.appointmentRateCents, source: "appointment" };
  if (s.familyRateCents != null) return { rateCents: s.familyRateCents, source: "family" };
  if (s.serviceDefaultCents != null) return { rateCents: s.serviceDefaultCents, source: "service" };
  return { rateCents: 0, source: "none" };
}

// ---------------------------------------------------------------------------
// Segments

export interface SegmentInput {
  id?: string;
  kind: string;
  description: string;
  startsAt?: Date | null;
  endsAt?: Date | null;
  rateCents?: number | null;
  /** For flat segments (fees, cancellation charges, discounts). */
  amountCents?: number | null;
  billable: boolean;
}

export interface ComputedSegment extends SegmentInput {
  minutes: number | null;
  amountCents: number;
}

const FLAT_KINDS = new Set(["flat_fee", "cancellation", "discount"]);

export function computeSegment(s: SegmentInput): ComputedSegment {
  const timed = s.startsAt && s.endsAt && !FLAT_KINDS.has(s.kind);
  if (timed) {
    const minutes = minutesBetween(s.startsAt!, s.endsAt!);
    const amount = !s.billable || s.kind === "break" ? 0 : hourlyAmount(s.rateCents ?? 0, minutes);
    return { ...s, minutes, amountCents: amount };
  }
  let amount = s.billable ? s.amountCents ?? 0 : 0;
  if (s.kind === "discount") amount = -Math.abs(amount);
  return { ...s, minutes: null, amountCents: amount };
}

export interface SegmentProblem {
  index: number;
  message: string;
}

/**
 * Validates segments against their support block: each timed segment must have a
 * positive length, sit within the block's actual (or scheduled) time, and not overlap
 * another timed segment, so no minute is billed twice.
 */
export function validateSegments(segments: SegmentInput[], window: { start: Date; end: Date }): SegmentProblem[] {
  const problems: SegmentProblem[] = [];
  const timed: { i: number; s: Date; e: Date }[] = [];
  segments.forEach((seg, i) => {
    if (!seg.description?.trim()) problems.push({ index: i, message: "Add a description." });
    if (FLAT_KINDS.has(seg.kind)) {
      if (seg.amountCents == null) problems.push({ index: i, message: "Enter an amount." });
      return;
    }
    if (!seg.startsAt || !seg.endsAt) {
      problems.push({ index: i, message: "Enter a start and end time." });
      return;
    }
    if (seg.endsAt <= seg.startsAt) problems.push({ index: i, message: "The end must be after the start." });
    if (seg.startsAt < window.start || seg.endsAt > window.end)
      problems.push({ index: i, message: "This time falls outside the support block." });
    if (seg.billable && seg.kind !== "break" && (seg.rateCents == null || seg.rateCents < 0))
      problems.push({ index: i, message: "Enter a rate." });
    timed.push({ i, s: seg.startsAt, e: seg.endsAt });
  });
  timed.sort((a, b) => a.s.getTime() - b.s.getTime());
  for (let k = 1; k < timed.length; k++) {
    if (timed[k].s < timed[k - 1].e)
      problems.push({ index: timed[k].i, message: "This time overlaps another segment." });
  }
  return problems;
}

// ---------------------------------------------------------------------------
// Invoice lines and totals

export interface LineInput {
  kind: "service" | "fee" | "discount" | "adjustment" | "advance";
  quantityMilli?: number | null;
  rateCents?: number | null;
  /** Used when there's no quantity × rate (flat lines, imported segments). */
  amountCents?: number | null;
}

export function lineAmount(l: LineInput): number {
  let amount: number;
  if (l.quantityMilli != null && l.rateCents != null) amount = quantityAmount(l.rateCents, l.quantityMilli);
  else amount = l.amountCents ?? 0;
  if (l.kind === "discount") amount = -Math.abs(amount);
  return amount;
}

export interface Totals {
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
}

/** Subtotal of charges; discounts shown separately (as a positive number); total = subtotal − discounts. */
export function invoiceTotals(lines: { kind: string; amountCents: number }[]): Totals {
  const charges = sumCents(lines.filter((l) => l.amountCents >= 0).map((l) => l.amountCents));
  const credits = -sumCents(lines.filter((l) => l.amountCents < 0).map((l) => l.amountCents));
  return { subtotalCents: charges, discountCents: credits, totalCents: charges - credits };
}

/** How much prepaid credit can be applied: never more than the total or the available balance. */
export function creditToApply(opts: { requestedCents: number; availableCents: number; totalCents: number }): number {
  return Math.max(0, Math.min(opts.requestedCents, opts.availableCents, opts.totalCents));
}

// ---------------------------------------------------------------------------
// Invoice status. Document status, payment status and overdue are kept separate.

export type DocumentStatus = "draft" | "issued" | "void";
export type PaymentStatus =
  | "unpaid"
  | "partially_paid"
  | "processing"
  | "paid"
  | "covered_by_credit"
  | "refunded"
  | "partially_refunded"
  | "none";

export interface InvoiceMoney {
  status: DocumentStatus;
  totalCents: number;
  creditAppliedCents: number;
  /** Succeeded allocations to this invoice. */
  paidCents: number;
  /** Succeeded refunds against this invoice. */
  refundedCents: number;
  /** Allocated amounts of payments still processing (ACH). */
  processingCents: number;
  dueDate: string | null;
}

export function balanceDue(m: InvoiceMoney): number {
  if (m.status !== "issued") return 0;
  return Math.max(0, m.totalCents - m.creditAppliedCents - (m.paidCents - m.refundedCents));
}

export function paymentStatus(m: InvoiceMoney): PaymentStatus {
  if (m.status !== "issued") return "none";
  const net = m.paidCents - m.refundedCents;
  const owed = m.totalCents - m.creditAppliedCents;
  if (m.refundedCents > 0 && net <= 0 && m.paidCents > 0) return "refunded";
  if (m.refundedCents > 0) return "partially_refunded";
  if (owed <= 0) return "covered_by_credit";
  if (net >= owed) return "paid";
  if (m.processingCents > 0 && net + m.processingCents >= owed) return "processing";
  if (net > 0 || m.processingCents > 0) return "partially_paid";
  return "unpaid";
}

export function isOverdue(m: InvoiceMoney, today: string): boolean {
  return m.status === "issued" && !!m.dueDate && m.dueDate < today && balanceDue(m) - m.processingCents > 0;
}

/** Whether a family can start an online payment now. */
export function canPayOnline(m: InvoiceMoney): boolean {
  return m.status === "issued" && balanceDue(m) - m.processingCents > 0;
}

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  partially_paid: "Partially paid",
  processing: "Payment processing",
  paid: "Paid",
  covered_by_credit: "Covered by prepaid credit",
  refunded: "Refunded",
  partially_refunded: "Partially refunded",
  none: "",
};

/** One plain label for a list: "Draft", "Void", "Overdue", or the payment status. */
export function invoiceLabel(m: InvoiceMoney, today: string): string {
  if (m.status === "draft") return "Draft";
  if (m.status === "void") return "Void";
  const p = paymentStatus(m);
  if (isOverdue(m, today) && (p === "unpaid" || p === "partially_paid")) return p === "unpaid" ? "Overdue" : "Partially paid, overdue";
  return PAYMENT_STATUS_LABEL[p] || "Sent";
}
