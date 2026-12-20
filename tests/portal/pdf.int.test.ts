import { describe, it, expect } from "vitest";
import { writeFileSync, mkdirSync } from "node:fs";
import { freshDb, seedBasics, TODAY } from "./harness";
import { createDraft, issueInvoice } from "@/server/billing/invoices";
import { originalInvoicePdf, receiptPdf, statementData, statementPdf } from "@/server/billing/documents";
import { addCreditEntry, creditBalance } from "@/server/billing/ledger";
import { invoiceMoney } from "@/server/billing/invoices";
import { balanceDue } from "@/server/core/billing";
import { recordExternalPayment } from "@/server/billing/payments";

describe("PDF documents", () => {
  it("renders the original invoice once, a receipt and a statement", async () => {
    const db = await freshDb();
    const b = await seedBasics(db);
    const lines = Array.from({ length: 40 }, (_, i) => ({ kind: "service" as const, serviceDate: `2027-01-${String((i % 28) + 1).padStart(2, "0")}`, description: "Daytime Postpartum Care", detail: "9:00 AM – 1:00 PM", quantityMilli: 4000, unitLabel: "hour", rateCents: 5500, amountCents: null }));
    const d = await createDraft(db, b.family.id, "services", { periodStart: "2027-01-01", periodEnd: "2027-01-28", message: "Thank you for having me this month." }, lines, null);
    const inv = await issueInvoice(db, d.id, null, TODAY);
    const pdf = await originalInvoicePdf(db, inv.id);
    expect(pdf!.filename).toBe("Ellie-Coburn-Invoice-EC-2027-0001.pdf");
    expect(pdf!.bytes.subarray(0, 5).toString()).toBe("%PDF-");
    const again = await originalInvoicePdf(db, inv.id);
    expect(Buffer.compare(again!.bytes, pdf!.bytes)).toBe(0);
    const p = await recordExternalPayment(db, { familyId: b.family.id, method: "zelle", amountCents: 50000, receivedOn: TODAY, invoiceId: inv.id }, null, TODAY);
    const r = await receiptPdf(db, p.payment.id);
    expect(r!.filename).toBe("Ellie-Coburn-Receipt-R-2027-0001.pdf");
    const st = await statementPdf(db, b.family.id, "2027-01-01", "2027-12-31", "annual");
    expect(st!.filename).toBe("Ellie-Coburn-Payment-Summary-2027.pdf");
    if (process.env.PDF_OUT) {
      mkdirSync(process.env.PDF_OUT, { recursive: true });
      writeFileSync(`${process.env.PDF_OUT}/${pdf!.filename}`, pdf!.bytes);
      writeFileSync(`${process.env.PDF_OUT}/${r!.filename}`, r!.bytes);
      writeFileSync(`${process.env.PDF_OUT}/${st!.filename}`, st!.bytes);
    }
  }, 30000);

  it("counts prepaid credit once in a statement: payments and hand-added credit, never subtracted from charges too", async () => {
    const db = await freshDb();
    const b = await seedBasics(db);
    await recordExternalPayment(db, { familyId: b.family.id, method: "check", amountCents: 20000, receivedOn: TODAY, invoiceId: null }, null, TODAY);
    await addCreditEntry(db, { familyId: b.family.id, entryType: "opening", amountCents: 5000, effectiveDate: TODAY, description: "Balance carried over", actor: null });
    const line = { kind: "service" as const, serviceDate: TODAY, description: "Housekeeping", detail: null, quantityMilli: 6000, unitLabel: "hour", rateCents: 5000, amountCents: null };
    const inv = await issueInvoice(db, (await createDraft(db, b.family.id, "services", {}, [line], null)).id, null, TODAY);
    expect(inv.creditAppliedCents).toBe(25000);
    const adv = await createDraft(db, b.family.id, "advance", {}, [{ kind: "advance", serviceDate: null, description: "Advance payment", detail: null, quantityMilli: null, unitLabel: null, rateCents: null, amountCents: 40000 }], null);
    await issueInvoice(db, adv.id, null, TODAY);
    const { rows, summary } = await statementData(db, b.family.id, "2027-01-01", "2027-12-31");
    const total = (label: string) => summary.find((x) => x.label === label)?.cents;
    expect(total("Invoiced for services")).toBe(30000);
    expect(total("Payments received, less refunds")).toBe(20000);
    expect(total("Prepaid credit adjustments")).toBe(5000);
    // What the statement implies is owed matches the invoice's real balance.
    const owed = balanceDue((await invoiceMoney(db, [inv.id])).get(inv.id)!);
    expect(total("Invoiced for services")! - total("Payments received, less refunds")! - total("Prepaid credit adjustments")!).toBe(owed);
    expect(await creditBalance(db, b.family.id)).toBe(0);
    expect(rows.find((r) => r.description.startsWith("Advance payment request"))?.chargeCents).toBeNull();
  });
});
