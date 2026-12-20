import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/lib/db";
import { requireFamily } from "@/lib/auth/next";
import { isUuid, type Payment } from "@/lib/portal/billing";
import { formatCents } from "@/lib/portal/money";

export const metadata: Metadata = { title: "Payment | Ellie Coburn" };

/**
 * Where Stripe returns the family after Checkout. It reports what the practice's own
 * records say (updated by the webhook), never success merely because the family came
 * back from Stripe.
 */
export default async function PaymentReturn({ searchParams }: { searchParams: Promise<{ payment?: string }> }) {
  const family = await requireFamily();
  const { payment: id } = await searchParams;
  const [payment] =
    id && isUuid(id)
      ? await (await getDb()).query<Payment>("SELECT * FROM payments WHERE id = $1 AND family_id = $2", [id, family.familyId])
      : [];

  const message = !payment
    ? { title: "Payment", body: "I couldn't find this payment. Your invoices show the current status." }
    : payment.status === "succeeded"
      ? { title: "Thank you.", body: `Your payment of ${formatCents(payment.amount_cents)} has been received.` }
      : payment.status === "processing"
        ? { title: "Thank you.", body: `Your bank payment of ${formatCents(payment.amount_cents)} is processing. Bank payments usually take three to five business days to clear; the invoice will show as paid once it does.` }
        : payment.status === "failed"
          ? { title: "The payment didn't go through.", body: "Nothing was charged. You can try again from the invoice." }
          : { title: "Confirming your payment.", body: "Stripe is confirming your payment. This usually takes a moment; refresh this page, or check the invoice shortly." };

  return (
    <section className="wrap simple-page">
      <div className="simple-page__text" role="status">
        <h1 className="t-page">{message.title}</h1>
        <p className="t-lead">{message.body}</p>
        <Link href={payment ? `/portal/invoices/${payment.invoice_id}` : "/portal/invoices"} className="btn btn--secondary">
          View Invoice
        </Link>
      </div>
    </section>
  );
}
