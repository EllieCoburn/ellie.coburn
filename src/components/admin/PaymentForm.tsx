import { recordPayment } from "@/app/admin/actions";
import { todayLocal } from "@/server/core/time";
import { Area, Check, Select, Text } from "./fields";

const METHODS = [
  { value: "zelle", label: "Zelle" },
  { value: "check", label: "Check" },
  { value: "cash", label: "Cash" },
  { value: "bank_transfer", label: "Bank transfer" },
  { value: "other", label: "Other" },
];

/**
 * Records a payment received outside the portal. With no invoice chosen, the money
 * becomes prepaid credit. Online card payments are never entered here: they are
 * recorded only by Stripe's webhook.
 */
export function PaymentForm({
  familyId,
  families,
  invoices,
  invoiceId,
  back,
}: {
  familyId?: string;
  families?: { id: string; name: string }[];
  invoices: { id: string; label: string }[];
  invoiceId?: string;
  back: string;
}) {
  return (
    <form action={recordPayment} className="form">
      <input type="hidden" name="back" value={back} />
      {familyId ? (
        <input type="hidden" name="familyId" value={familyId} />
      ) : (
        <Select label="Family" name="familyId" required options={[{ value: "", label: "Choose a family" }, ...(families ?? []).map((f) => ({ value: f.id, label: f.name }))]} />
      )}
      <div className="form-grid form-grid--4">
        <Select label="Method" name="method" required options={METHODS} />
        <Text label="Amount ($)" name="amount" inputMode="decimal" required autoComplete="off" />
        <Text label="Date received" name="receivedOn" type="date" defaultValue={todayLocal()} required />
        <Text label="Reference" name="reference" hint="Check number or confirmation" autoComplete="off" />
      </div>
      {invoiceId ? (
        <input type="hidden" name="invoiceId" value={invoiceId} />
      ) : (
        <Select
          label="Apply to"
          name="invoiceId"
          hint="With no invoice, the payment is kept as prepaid credit."
          options={[{ value: "", label: "No invoice: prepaid credit" }, ...invoices.map((i) => ({ value: i.id, label: i.label }))]}
        />
      )}
      <Area label="Private note" name="privateNotes" rows={2} hint="Only you see this." />
      <Check label="Email a receipt to the family" name="sendReceipt" defaultChecked />
      <div className="form-actions">
        <button type="submit" className="btn btn--primary">
          Record Payment
        </button>
      </div>
    </form>
  );
}
