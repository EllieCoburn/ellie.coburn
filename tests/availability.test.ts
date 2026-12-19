import { describe, expect, it } from "vitest";
import { getActiveAnnouncement, todayInLosAngeles } from "@/lib/availability";
import type { Announcement } from "@/content/availability";

const base: Announcement = {
  id: "a",
  enabled: true,
  message: "Currently welcoming new families for January and February 2027.",
  startDate: "2026-12-01",
  endDate: "2027-02-28",
  cta: { label: "Inquire", href: "/inquire" },
};

describe("availability", () => {
  it("uses the Los Angeles calendar date", () => {
    // 07:30 UTC on March 1 is still February 28 in San Diego.
    expect(todayInLosAngeles(new Date("2027-03-01T07:30:00Z"))).toBe("2027-02-28");
  });

  it("is active inside the window, inclusive of the end date", () => {
    expect(getActiveAnnouncement({ list: [base], now: new Date("2027-03-01T07:30:00Z") })?.id).toBe("a");
  });

  it("disappears after the end date and before the start date", () => {
    expect(getActiveAnnouncement({ list: [base], now: new Date("2027-03-01T09:00:00Z") })).toBeNull();
    expect(getActiveAnnouncement({ list: [base], now: new Date("2026-11-30T12:00:00Z") })).toBeNull();
  });

  it("respects enabled and empty messages", () => {
    const now = new Date("2027-01-10T12:00:00Z");
    expect(getActiveAnnouncement({ list: [{ ...base, enabled: false }], now })).toBeNull();
    expect(getActiveAnnouncement({ list: [{ ...base, message: " " }], now })).toBeNull();
  });

  it("prefers a service-specific notice on that service's page", () => {
    const now = new Date("2027-01-10T12:00:00Z");
    const specific: Announcement = { ...base, id: "pp", services: ["postpartum"] };
    expect(getActiveAnnouncement({ list: [base, specific], now, service: "postpartum" })?.id).toBe("pp");
    expect(getActiveAnnouncement({ list: [base, specific], now, service: "housekeeping" })?.id).toBe("a");
    expect(getActiveAnnouncement({ list: [specific], now })).toBeNull();
  });
});
