/** Dates and times in San Diego time, written the way the site writes them. */
const TZ = "America/Los_Angeles";

export function formatDate(d: Date | string | null | undefined) {
  if (!d) return "";
  const date = typeof d === "string" ? new Date(`${d}T12:00:00Z`) : d;
  return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: typeof d === "string" ? "UTC" : TZ });
}

export function formatDateTime(d: Date) {
  const day = d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: TZ });
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: TZ });
  return `${day}, ${time}`;
}

/** "2027-01-15" + "09:30" in San Diego time → Date. Null if invalid. */
export function parseLocalDateTime(date: string, time: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const guess = new Date(`${date}T${time}:00Z`);
  if (Number.isNaN(guess.getTime())) return null;
  // Find San Diego's offset at that moment and correct for it.
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
    .formatToParts(guess)
    .reduce<Record<string, string>>((acc, p) => ((acc[p.type] = p.value), acc), {});
  const asLocal = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour % 24, +parts.minute);
  return new Date(guess.getTime() - (asLocal - guess.getTime()));
}

export const INVOICE_STATUS: Record<string, string> = { draft: "Draft", open: "Due", paid: "Paid", void: "Void" };
export const PAYMENT_STATUS: Record<string, string> = {
  pending: "Started",
  processing: "Processing",
  succeeded: "Received",
  failed: "Unsuccessful",
  canceled: "Not completed",
};
export const PAYMENT_METHOD: Record<string, string> = {
  card: "Card",
  us_bank_account: "Bank account (ACH)",
  check: "Check",
  bank_transfer: "Bank transfer",
  cash: "Cash",
  other: "Other",
};
export const INVOICE_KIND: Record<string, string> = { services: "Services", arrangement: "Prepaid arrangement", advance: "Advance payment" };
