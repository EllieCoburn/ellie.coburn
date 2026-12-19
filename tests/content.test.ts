import { describe, expect, it } from "vitest";
import { publishedServices, services } from "@/content/services";
import { faqGroups, publishedFaqGroups } from "@/content/faq";
import {
  prepaidProposal,
  publicBlocks,
  supportBlocks,
  blocksForService,
  formatMinimum,
  investmentCopy,
  investmentSummary,
  investmentLead,
} from "@/content/pricing";
import { photos, getPhoto } from "@/content/photography";
import { testimonials, hasKindWords } from "@/content/testimonials";
import { contact, publicContact } from "@/content/contact";

describe("content guardrails", () => {
  it("publishes the six services in order and keeps birth support unpublished", () => {
    expect(publishedServices.map((s) => s.number)).toEqual(["01", "02", "03", "04", "05", "06"]);
    expect(services.find((s) => s.slug === "birth-support")?.published).toBe(false);
  });

  it("gives every published service a summary, highlights, an introduction and content", () => {
    for (const s of publishedServices) {
      expect(s.summary.trim()).toBeTruthy();
      expect(s.highlights.length).toBeGreaterThanOrEqual(3);
      expect(s.intro.length).toBeGreaterThan(0);
      expect(s.sections.length).toBeGreaterThan(0);
    }
  });

  it("keeps headings plain: no italic markers or chapter numbers in service copy", () => {
    for (const s of publishedServices) {
      const text = JSON.stringify([s.name, s.summary, s.intro, s.sections, s.notes]);
      expect(text).not.toMatch(/\*[^*]+\*/);
    }
  });

  it("never describes deep cleaning as done with partners", () => {
    const housekeeping = publishedServices.find((s) => s.slug === "housekeeping");
    expect(JSON.stringify(housekeeping)).not.toMatch(/partner/i);
    const deep = housekeeping?.sections.find((sec) => sec.id === "deep-cleaning");
    expect(deep && deep.type === "feature" && deep.heading).toBe("Deep Cleaning");
  });

  it("never publishes an FAQ without an answer", () => {
    for (const g of publishedFaqGroups) for (const i of g.items) expect(i.answer).toBeTruthy();
    const unanswered = faqGroups.flatMap((g) => g.items).filter((i) => !i.answer);
    for (const i of unanswered) expect(i.published).toBe(false);
  });

  it("publishes only confirmed support blocks, with their minimums", () => {
    for (const b of supportBlocks) if (!b.published) expect(publicBlocks().some((p) => p.id === b.id)).toBe(false);
    expect(publicBlocks().map((b) => [b.rate, b.minimum])).toEqual([
      ["$55 per hour", "90-minute minimum"],
      ["$62 per hour", "4-hour minimum"],
    ]);
    expect(formatMinimum(240)).toBe("4-hour minimum");
  });

  it("keeps the private prepaid figures for proposals", () => {
    const rows = prepaidProposal();
    expect(rows.map((r) => [r.hours, r.discount])).toEqual([
      [20, "5% off"],
      [40, "10% off"],
      [65, "15% off"],
    ]);
    expect(rows.map((r) => r.cells.map((c) => [c.total, c.hourly]))).toEqual([
      [["$1,045", "$52.25 per hour"], ["$1,178", "$58.90 per hour"]],
      [["$1,980", "$49.50 per hour"], ["$2,232", "$55.80 per hour"]],
      [["$3,038.75", "$46.75 per hour"], ["$3,425.50", "$52.70 per hour"]],
    ]);
  });

  it("shows overnight rates only on services that offer overnight care", () => {
    expect(blocksForService("postpartum").map((b) => b.id)).toEqual(["daytime", "overnight"]);
    expect(blocksForService("housekeeping").map((b) => b.id)).toEqual(["daytime"]);
    expect(blocksForService("postpartum").map((b) => b.name)).toEqual([
      "Daytime Postpartum Care",
      "Overnight Postpartum Care",
    ]);
  });

  it("publishes no discount, package total or saving (EDITORIAL_GUIDELINES.md §13)", () => {
    const faqText = faqGroups.flatMap((g) => g.items).filter((i) => i.published).map((i) => `${i.question} ${i.answer ?? ""}`);
    const publicText = [JSON.stringify(investmentCopy), JSON.stringify(investmentSummary), investmentLead(), ...faqText].join(" ");
    expect(publicText).not.toMatch(/%|\bsave|saving|discount|\boff\b/i);
    expect(investmentLead()).toBe("Daytime support is offered at $55 per hour, with overnight care offered at $62 per hour.");
    // Only the two standard rates may appear as dollar figures.
    for (const m of publicText.match(/\$[\d,.]+/g) ?? []) expect(["$55", "$62"]).toContain(m);
  });

  it("shows no photograph without approval and alt text", () => {
    for (const p of photos) if (p.permission !== "approved" || !p.src || !p.alt) expect(getPhoto(p.id)).toBeNull();
  });

  it("hides Kind Words with no approved testimonials", () => {
    expect(hasKindWords).toBe(testimonials.some((t) => t.approved && t.quote.trim()));
  });

  it("exposes no unpublished contact detail", () => {
    const c = publicContact();
    if (!contact.email.published) expect(c.email).toBeNull();
    if (!contact.phone.published) expect(c.smsHref).toBeNull();
  });
});
