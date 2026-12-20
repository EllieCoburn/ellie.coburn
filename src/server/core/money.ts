/**
 * Money is integer cents. Every amount that depends on time or quantity is computed
 * once, here, with round-half-up to the nearest cent (the convention on US invoices).
 * No floating-point value is ever stored or summed.
 */

/** Round a non-negative rational n/d to the nearest integer, halves up (negative halves away from zero). */
export function divRound(n: number, d: number): number {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d) || d <= 0) throw new Error("divRound needs safe integers and a positive divisor");
  const sign = n < 0 ? -1 : 1;
  const a = Math.abs(n);
  const q = Math.floor(a / d);
  const r = a - q * d;
  return sign * (r * 2 >= d ? q + 1 : q);
}

/** Charge for `minutes` at an hourly rate. */
export function hourlyAmount(rateCents: number, minutes: number): number {
  return divRound(rateCents * minutes, 60);
}

/** Charge for a quantity in thousandths (5.5 units = 5500). */
export function quantityAmount(rateCents: number, quantityMilli: number): number {
  return divRound(rateCents * quantityMilli, 1000);
}

export function sumCents(values: readonly number[]): number {
  let total = 0;
  for (const v of values) {
    if (!Number.isSafeInteger(v)) throw new Error("Non-integer cents");
    total += v;
  }
  return total;
}

/** "$1,234.50"; negative amounts as "−$500.00". */
export function formatUsd(cents: number, { sign = false }: { sign?: boolean } = {}): string {
  const neg = cents < 0;
  const abs = Math.abs(cents);
  const dollars = Math.floor(abs / 100).toLocaleString("en-US");
  const out = `$${dollars}.${String(abs % 100).padStart(2, "0")}`;
  if (neg) return `−${out}`;
  return sign && cents > 0 ? `+${out}` : out;
}

/** Parse "1,234.5" / "$48" / "48.00" into cents; null when invalid. Never uses float math on the result. */
export function parseUsd(input: string | null | undefined): number | null {
  if (input == null) return null;
  const s = String(input).trim().replace(/[$,\s]/g, "");
  if (!s) return null;
  const m = /^(-)?(\d{1,9})(?:\.(\d{0,2}))?$/.exec(s);
  if (!m) return null;
  const cents = Number(m[2]) * 100 + Number((m[3] ?? "").padEnd(2, "0"));
  return m[1] ? -cents : cents;
}

/** Parse a decimal quantity ("5", "5.5", "0.25") into thousandths. */
export function parseQuantity(input: string | null | undefined): number | null {
  if (input == null) return null;
  const s = String(input).trim();
  const m = /^(\d{1,6})(?:\.(\d{0,3}))?$/.exec(s);
  if (!m) return null;
  return Number(m[1]) * 1000 + Number((m[2] ?? "").padEnd(3, "0"));
}

/** 5500 → "5.5"; 5000 → "5"; 250 → "0.25". */
export function formatQuantity(milli: number): string {
  const whole = Math.trunc(milli / 1000);
  const frac = Math.abs(milli % 1000);
  if (!frac) return String(whole);
  return `${whole}.${String(frac).padStart(3, "0").replace(/0+$/, "")}`;
}

/** Minutes as hours in thousandths (rounded to the nearest thousandth of an hour). */
export function minutesToHoursMilli(minutes: number): number {
  return divRound(minutes * 1000, 60);
}
