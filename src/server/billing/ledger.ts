import "server-only";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import type { DbOrTx, Tx } from "../db";
import { creditLedger, families, type LedgerType } from "../db/schema";
import { audit } from "../audit";

/**
 * Prepaid credit is an append-only ledger. The balance is the sum of a family's
 * entries; entries are never edited or deleted, and mistakes are corrected with a
 * reversing entry. Every write that could reduce the balance first locks the family
 * row, so two invoices issued at the same moment can't spend the same credit, and the
 * balance can never go below zero.
 */

export class CreditError extends Error {}

export async function lockFamily(tx: Tx, familyId: string) {
  const [f] = await tx.select({ id: families.id }).from(families).where(eq(families.id, familyId)).for("update");
  if (!f) throw new CreditError("Family not found.");
}

export async function creditBalance(db: DbOrTx, familyId: string): Promise<number> {
  const [r] = await db
    .select({ total: sql<string>`coalesce(sum(${creditLedger.amountCents}), 0)` })
    .from(creditLedger)
    .where(eq(creditLedger.familyId, familyId));
  return Number(r.total);
}

export async function creditBalances(db: DbOrTx, familyIds: string[]): Promise<Map<string, number>> {
  if (!familyIds.length) return new Map();
  const rows = await db
    .select({ familyId: creditLedger.familyId, total: sql<string>`sum(${creditLedger.amountCents})` })
    .from(creditLedger)
    .where(inArray(creditLedger.familyId, familyIds))
    .groupBy(creditLedger.familyId);
  return new Map(rows.map((r) => [r.familyId, Number(r.total)]));
}

export interface LedgerEntryInput {
  familyId: string;
  entryType: LedgerType;
  amountCents: number;
  effectiveDate: string;
  description: string;
  invoiceId?: string | null;
  paymentId?: string | null;
  reversesEntryId?: string | null;
  actor?: string | null;
}

/** Appends an entry inside a transaction that already holds the family lock. */
export async function appendEntry(tx: Tx, e: LedgerEntryInput) {
  if (!Number.isSafeInteger(e.amountCents) || e.amountCents === 0) throw new CreditError("Enter an amount.");
  if (e.amountCents < 0) {
    const balance = await creditBalance(tx, e.familyId);
    if (balance + e.amountCents < 0) throw new CreditError("That's more than the available prepaid balance.");
  }
  const [row] = await tx
    .insert(creditLedger)
    .values({
      familyId: e.familyId,
      entryType: e.entryType,
      amountCents: e.amountCents,
      effectiveDate: e.effectiveDate,
      description: e.description.slice(0, 300),
      invoiceId: e.invoiceId ?? null,
      paymentId: e.paymentId ?? null,
      reversesEntryId: e.reversesEntryId ?? null,
      createdBy: e.actor ?? null,
    })
    .returning();
  await audit(tx, {
    actor: e.actor,
    action: `credit_${e.entryType}`,
    entity: "credit_ledger",
    entityId: row.id,
    familyId: e.familyId,
    details: { amountCents: e.amountCents, invoiceId: e.invoiceId ?? null, paymentId: e.paymentId ?? null },
  });
  return row;
}

/** Locks the family and appends one entry. */
export async function addCreditEntry(db: DbOrTx, e: LedgerEntryInput) {
  const run = async (tx: Tx) => {
    await lockFamily(tx, e.familyId);
    return appendEntry(tx, e);
  };
  return db.transaction(run);
}

const REVERSAL_TYPE: Partial<Record<LedgerType, LedgerType>> = { applied: "application_reversal" };

/** Reverses one entry exactly once (a unique index on reverses_entry_id enforces it). */
export async function reverseEntry(tx: Tx, entryId: string, reason: string, actor: string | null, today: string) {
  const [orig] = await tx.select().from(creditLedger).where(eq(creditLedger.id, entryId));
  if (!orig) throw new CreditError("Entry not found.");
  if (orig.reversesEntryId) throw new CreditError("A reversal can't be reversed; add an adjustment instead.");
  if (!reason.trim()) throw new CreditError("Explain the reversal.");
  await lockFamily(tx, orig.familyId);
  const [already] = await tx.select({ id: creditLedger.id }).from(creditLedger).where(eq(creditLedger.reversesEntryId, entryId));
  if (already) throw new CreditError("This entry has already been reversed.");
  return appendEntry(tx, {
    familyId: orig.familyId,
    entryType: REVERSAL_TYPE[orig.entryType] ?? "reversal",
    amountCents: -orig.amountCents,
    effectiveDate: today,
    description: `Reversal: ${reason.trim()}`,
    invoiceId: orig.invoiceId,
    paymentId: orig.paymentId,
    reversesEntryId: orig.id,
    actor,
  });
}

/** Chronological history with running balance (for the portal and the family profile). */
export async function ledgerHistory(db: DbOrTx, familyId: string) {
  const rows = await db
    .select()
    .from(creditLedger)
    .where(eq(creditLedger.familyId, familyId))
    .orderBy(asc(creditLedger.createdAt), asc(creditLedger.id));
  let running = 0;
  return rows.map((r) => {
    running += r.amountCents;
    return { ...r, runningCents: running };
  });
}

/** Net credit applied to each invoice (applications less their reversals). */
export async function creditAppliedByInvoice(db: DbOrTx, invoiceIds: string[]): Promise<Map<string, number>> {
  if (!invoiceIds.length) return new Map();
  const rows = await db
    .select({ invoiceId: creditLedger.invoiceId, total: sql<string>`sum(${creditLedger.amountCents})` })
    .from(creditLedger)
    .where(and(inArray(creditLedger.invoiceId, invoiceIds), inArray(creditLedger.entryType, ["applied", "application_reversal"])))
    .groupBy(creditLedger.invoiceId);
  return new Map(rows.map((r) => [r.invoiceId!, -Number(r.total)]));
}
