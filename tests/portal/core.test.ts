import { describe, expect, it } from "vitest";
import { divRound, formatUsd, hourlyAmount, parseQuantity, parseUsd, quantityAmount, formatQuantity } from "@/server/core/money";
import { addDays, formatPeriod, fromLocal, minutesBetween, toLocal } from "@/server/core/time";
import {
  balanceDue,
  canPayOnline,
  computeSegment,
  creditToApply,
  invoiceLabel,
  invoiceTotals,
  isOverdue,
  lineAmount,
  paymentStatus,
  resolveRate,
  validateSegments,
  type InvoiceMoney,
} from "@/server/core/billing";
import { describeRule, expandSeries, occurrenceDates, validateRule } from "@/server/core/recurrence";

const LA = "America/Los_Angeles";

describe("money", () => {
  it("rounds half up in integer cents", () => {
    expect(divRound(5, 2)).toBe(3);
    expect(divRound(4, 3)).toBe(1);
    expect(divRound(-5, 2)).toBe(-3);
    expect(hourlyAmount(4800, 180)).toBe(14400);
    expect(hourlyAmount(3333, 10)).toBe(556); // 555.5 → 556
    expect(quantityAmount(3200, 5000)).toBe(16000);
    expect(quantityAmount(4750, 1250)).toBe(5938); // 5937.5 → 5938
  });
  it("parses and formats without floating point", () => {
    expect(parseUsd("$1,234.5")).toBe(123450);
    expect(parseUsd("48")).toBe(4800);
    expect(parseUsd("0.1")).toBe(10);
    expect(parseUsd("12.345")).toBeNull();
    expect(parseQuantity("5.25")).toBe(5250);
    expect(formatQuantity(5500)).toBe("5.5");
    expect(formatUsd(-50000)).toBe("−$500.00");
    expect(formatUsd(1500000)).toBe("$15,000.00");
  });
});

describe("time zones and daylight saving (test 6)", () => {
  it("converts local San Diego time to UTC in winter and summer", () => {
    expect(fromLocal("2027-01-11", "09:00", LA).toISOString()).toBe("2027-01-11T17:00:00.000Z");
    expect(fromLocal("2027-07-12", "09:00", LA).toISOString()).toBe("2027-07-12T16:00:00.000Z");
  });
  it("handles the spring-forward gap and the fall-back overlap", () => {
    // 2027-03-14: 2:00 AM does not exist in Los Angeles.
    const gap = fromLocal("2027-03-14", "02:30", LA);
    expect(toLocal(gap, LA).time).toBe("03:30");
    // 2027-11-07: 1:30 AM happens twice; the earlier (PDT) instant is chosen.
    expect(fromLocal("2027-11-07", "01:30", LA).toISOString()).toBe("2027-11-07T08:30:00.000Z");
  });
  it("gives overnight blocks their real length across DST changes", () => {
    const [spring] = expandSeries({ interval: 1, weekdays: [6], until: "2027-03-13" }, "2027-03-13", "19:00", 720, LA);
    expect(toLocal(spring.endsAt, LA)).toMatchObject({ date: "2027-03-14", time: "07:00" });
    expect(minutesBetween(spring.startsAt, spring.endsAt)).toBe(660);
    const [fall] = expandSeries({ interval: 1, weekdays: [6], until: "2027-11-06" }, "2027-11-06", "19:00", 720, LA);
    expect(minutesBetween(fall.startsAt, fall.endsAt)).toBe(780);
  });
  it("keeps a weekly 9 AM appointment at 9 AM on both sides of a DST change", () => {
    const occ = expandSeries({ interval: 1, weekdays: [1], until: "2027-03-22" }, "2027-03-01", "09:00", 300, LA);
    expect(occ.map((o) => toLocal(o.startsAt, LA).time)).toEqual(["09:00", "09:00", "09:00", "09:00"]);
    expect(occ.map((o) => o.startsAt.getUTCHours())).toEqual([17, 17, 16, 16]);
  });
});

describe("overnight support and multiple rates in one block (tests 5 and 7)", () => {
  const at = (d: string, t: string) => fromLocal(d, t, LA);
  const window = { start: at("2027-01-08", "19:00"), end: at("2027-01-09", "03:00") };
  const segments = [
    { kind: "active", description: "Active newborn support", startsAt: at("2027-01-08", "19:00"), endsAt: at("2027-01-08", "22:00"), rateCents: 4800, billable: true },
    { kind: "rest", description: "Rest period", startsAt: at("2027-01-08", "22:00"), endsAt: at("2027-01-09", "01:00"), rateCents: 3200, billable: true },
    { kind: "active", description: "Active newborn support", startsAt: at("2027-01-09", "01:00"), endsAt: at("2027-01-09", "03:00"), rateCents: 4800, billable: true },
  ];
  it("calculates each segment across midnight", () => {
    const c = segments.map(computeSegment);
    expect(c.map((s) => s.minutes)).toEqual([180, 180, 120]);
    expect(c.map((s) => s.amountCents)).toEqual([14400, 9600, 9600]);
    expect(validateSegments(segments, window)).toEqual([]);
  });
  it("rejects overlapping segments so time isn't billed twice", () => {
    const bad = [...segments, { ...segments[0], startsAt: at("2027-01-08", "21:00"), endsAt: at("2027-01-08", "23:00") }];
    expect(validateSegments(bad, window).some((p) => /overlaps/.test(p.message))).toBe(true);
  });
  it("rejects time outside the block and treats breaks as unpaid", () => {
    expect(validateSegments([{ ...segments[0], endsAt: at("2027-01-09", "04:00") }], window)[0].message).toMatch(/outside/);
    expect(computeSegment({ kind: "break", description: "Break", startsAt: window.start, endsAt: at("2027-01-08", "19:30"), rateCents: 4800, billable: true }).amountCents).toBe(0);
    expect(computeSegment({ kind: "discount", description: "Courtesy", amountCents: 2000, billable: true }).amountCents).toBe(-2000);
  });
});

describe("rate hierarchy", () => {
  it("prefers invoice, then appointment, then family, then service", () => {
    expect(resolveRate({ serviceDefaultCents: 5500 })).toEqual({ rateCents: 5500, source: "service" });
    expect(resolveRate({ serviceDefaultCents: 5500, familyRateCents: 5000 }).source).toBe("family");
    expect(resolveRate({ serviceDefaultCents: 5500, familyRateCents: 5000, appointmentRateCents: 4800 }).rateCents).toBe(4800);
    expect(resolveRate({ serviceDefaultCents: 5500, familyRateCents: 5000, appointmentRateCents: 4800, invoiceRateCents: 0 }).source).toBe("invoice");
  });
});

describe("invoice totals and statuses", () => {
  it("totals lines with discounts", () => {
    const lines = [
      { kind: "service" as const, quantityMilli: 5000, rateCents: 3200 },
      { kind: "service" as const, quantityMilli: 6000, rateCents: 3200 },
      { kind: "service" as const, quantityMilli: 8000, rateCents: 4800 },
      { kind: "discount" as const, amountCents: 3600 },
    ].map((l) => ({ kind: l.kind, amountCents: lineAmount(l) }));
    expect(invoiceTotals(lines)).toEqual({ subtotalCents: 73600, discountCents: 3600, totalCents: 70000 });
  });
  it("never applies more credit than available or owed", () => {
    expect(creditToApply({ requestedCents: 100000, availableCents: 50000, totalCents: 73600 })).toBe(50000);
    expect(creditToApply({ requestedCents: 100000, availableCents: 1500000, totalCents: 73600 })).toBe(73600);
    expect(creditToApply({ requestedCents: 0, availableCents: 1500000, totalCents: 73600 })).toBe(0);
  });
  const base: InvoiceMoney = { status: "issued", totalCents: 73600, creditAppliedCents: 50000, paidCents: 0, refundedCents: 0, processingCents: 0, dueDate: "2027-01-17" };
  it("keeps document, payment and overdue status separate", () => {
    expect(balanceDue(base)).toBe(23600);
    expect(paymentStatus(base)).toBe("unpaid");
    expect(isOverdue(base, "2027-01-18")).toBe(true);
    expect(invoiceLabel(base, "2027-01-18")).toBe("Overdue");
    expect(paymentStatus({ ...base, processingCents: 23600 })).toBe("processing");
    expect(canPayOnline({ ...base, processingCents: 23600 })).toBe(false);
    expect(isOverdue({ ...base, processingCents: 23600 }, "2027-01-18")).toBe(false);
    expect(paymentStatus({ ...base, paidCents: 23600 })).toBe("paid");
    expect(canPayOnline({ ...base, paidCents: 23600 })).toBe(false);
    expect(paymentStatus({ ...base, creditAppliedCents: 73600 })).toBe("covered_by_credit");
    expect(canPayOnline({ ...base, creditAppliedCents: 73600 })).toBe(false);
    expect(paymentStatus({ ...base, paidCents: 23600, refundedCents: 23600 })).toBe("refunded");
    expect(paymentStatus({ ...base, paidCents: 23600, refundedCents: 5000 })).toBe("partially_refunded");
    expect(canPayOnline({ ...base, status: "void" })).toBe(false);
    expect(invoiceLabel({ ...base, status: "draft" }, "2027-01-01")).toBe("Draft");
  });
});

describe("recurrence", () => {
  it("expands every Monday, Wednesday and Friday", () => {
    const d = occurrenceDates({ interval: 1, weekdays: [1, 3, 5], until: "2027-01-15" }, "2027-01-04");
    expect(d).toEqual(["2027-01-04", "2027-01-06", "2027-01-08", "2027-01-11", "2027-01-13", "2027-01-15"]);
  });
  it("expands every other week", () => {
    expect(occurrenceDates({ interval: 2, weekdays: [1], until: "2027-02-01" }, "2027-01-04")).toEqual(["2027-01-04", "2027-01-18", "2027-02-01"]);
  });
  it("validates and describes rules", () => {
    expect(validateRule({ interval: 1, weekdays: [], until: "2027-02-01" }, "2027-01-04")).toMatch(/day/);
    expect(describeRule({ interval: 1, weekdays: [5, 1, 3], until: "2027-03-31" })).toBe("Every Monday, Wednesday and Friday until March 31, 2027");
  });
  it("formats billing periods", () => {
    expect(formatPeriod("2027-01-04", "2027-01-10")).toBe("January 4–10, 2027");
    expect(formatPeriod("2027-01-28", "2027-02-03")).toBe("January 28 – February 3, 2027");
    expect(addDays("2027-02-28", 1)).toBe("2027-03-01");
  });
});
