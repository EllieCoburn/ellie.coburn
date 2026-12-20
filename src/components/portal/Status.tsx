import type { PaymentStatus } from "@/server/core/billing";

type Tone = "done" | "due" | "alert" | "quiet" | "plain";

/** A status as words, with a small mark that never carries the meaning alone. */
export function Status({ tone = "plain", children }: { tone?: Tone; children: React.ReactNode }) {
  return <span className={`status${tone === "plain" ? "" : ` status--${tone}`}`}>{children}</span>;
}

const PAY: Record<PaymentStatus, { label: string; tone: Tone }> = {
  unpaid: { label: "Unpaid", tone: "due" },
  partially_paid: { label: "Partially paid", tone: "due" },
  processing: { label: "Payment processing", tone: "quiet" },
  paid: { label: "Paid", tone: "done" },
  covered_by_credit: { label: "Covered by prepaid credit", tone: "done" },
  refunded: { label: "Refunded", tone: "quiet" },
  partially_refunded: { label: "Partially refunded", tone: "quiet" },
  none: { label: "", tone: "plain" },
};

/** Document, payment and overdue states, kept distinct (a void invoice is never "unpaid"). */
export function InvoiceStatus({ status, payment, overdue }: { status: "draft" | "issued" | "void"; payment: PaymentStatus; overdue: boolean }) {
  if (status === "draft") return <Status tone="quiet">Draft</Status>;
  if (status === "void") return <Status tone="quiet">Void</Status>;
  if (overdue) return <Status tone="alert">Overdue</Status>;
  const p = PAY[payment];
  return <Status tone={p.tone}>{p.label || "Sent"}</Status>;
}

export function ScheduleStatus({ status }: { status: "tentative" | "confirmed" | "completed" | "cancelled" }) {
  const map = { tentative: ["Tentative", "quiet"], confirmed: ["Confirmed", "due"], completed: ["Completed", "done"], cancelled: ["Cancelled", "quiet"] } as const;
  const [label, tone] = map[status];
  return <Status tone={tone}>{label}</Status>;
}
