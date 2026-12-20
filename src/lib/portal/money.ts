/**
 * Money and hours. Amounts are whole cents, hours are hundredths of an hour and
 * discounts are basis points, all integers (see db/migrations/0001_portal.sql).
 */

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatCents(cents: number) {
  return usd.format(cents / 100);
}

export function formatHours(x100: number) {
  const n = x100 / 100;
  const text = Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0$/, "");
  return `${text} ${n === 1 ? "hour" : "hours"}`;
}

export function formatPercent(bps: number) {
  const n = bps / 100;
  return `${Number.isInteger(n) ? n : n.toFixed(2).replace(/0$/, "")}%`;
}

/** "1,045.50", "$1045.5" or "1045" → cents. Null when not a valid amount. */
export function parseDollars(input: string, max = 100_000_00): number | null {
  const s = input.trim().replace(/^\$/, "").replace(/,/g, "");
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(s)) return null;
  const [whole, frac = ""] = s.split(".");
  const cents = Number(whole) * 100 + Number(frac.padEnd(2, "0"));
  return cents <= max ? cents : null;
}

/** "1.5" → 150. Quarter-hour precision is enough for every service. */
export function parseHours(input: string, max = 1000_00): number | null {
  const s = input.trim();
  if (!/^\d{1,4}(\.\d{1,2})?$/.test(s)) return null;
  const [whole, frac = ""] = s.split(".");
  const x100 = Number(whole) * 100 + Number(frac.padEnd(2, "0"));
  return x100 > 0 && x100 <= max ? x100 : null;
}

/** Percent ("5", "7.5") → basis points. */
export function parsePercent(input: string): number | null {
  const s = input.trim().replace(/%$/, "");
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(s)) return null;
  const [whole, frac = ""] = s.split(".");
  const bps = Number(whole) * 100 + Number(frac.padEnd(2, "0"));
  return bps <= 10000 ? bps : null;
}

/** Line amount: quantity (hundredths) × unit price, rounded half up to the cent. */
export function lineAmount(quantityX100: number, unitCents: number) {
  return Math.round((quantityX100 * unitCents) / 100);
}

/** The family's hourly rate after a discount. */
export function discountedRate(standardCents: number, discountBps: number) {
  return Math.round((standardCents * (10000 - discountBps)) / 10000);
}

/** Hours a credit balance covers at a rate, in hundredths, rounded down. */
export function hoursCovered(balanceCents: number, rateCents: number) {
  if (rateCents <= 0 || balanceCents <= 0) return 0;
  return Math.floor((balanceCents * 100) / rateCents);
}
