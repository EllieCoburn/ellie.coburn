import { describe, expect, it } from "vitest";
import { publishedServices, services } from "@/content/services";
import { faqGroup, faqGroups, publishedFaqGroups } from "@/content/faq";
import {
  prepaidProposal,
  publishedRates,
  supportBlocks,
  ratesForService,
  formatMinimum,
  investmentCopy,
  investmentSummary,
  publicInvestmentCards,
} from "@/content/pricing";
import { photos, getPhoto } from "@/content/photography";
import { testimonials, hasKindWords } from "@/content/testimonials";
import { contact, publicContact } from "@/content/contact";

describe("content guardrails", () => {
  it("publishes the seven services in order and keeps birth support and childcare unpublished", () => {
    expect(publishedServices.map((s) => s.number)).toEqual(["01", "03", "04", "05", "06", "07", "08"]);
    expect(publishedServices.slice(5).map((s) => s.slug)).toEqual(["consultation", "end-of-life-bereavement"]);
    expect(services.find((s) => s.slug === "birth-support")?.published).toBe(false);
    expect(services.find((s) => s.slug === "infancy-childhood")?.published).toBe(false);
  });

  it("uses Ellie's titles, calls to action and scope statements for the two new services", () => {
    const c = publishedServices.find((s) => s.slug === "consultation")!;
    const e = publishedServices.find((s) => s.slug === "end-of-life-bereavement")!;
    expect([c.name, c.title, c.ctaLabel]).toEqual(["Consultation", "Private Family Consultation & Parent Education", "Inquire About a Consultation"]);
    expect([e.navName, e.name, e.ctaLabel]).toEqual(["End of Life", "End-of-Life & Bereavement Support", "Inquire About Support"]);
    // Ellie's two scope statements now answer a question on each service page.
    const answers = (g: string) => (faqGroup(g)?.items ?? []).map((i) => i.answer).join(" ");
    expect(answers(c.faqGroup!)).toMatch(/My consultations are educational and informational in nature\./);
    expect(answers(e.faqGroup!)).toMatch(/My services are practical, educational, and nonmedical\./);
    // Consultation has a per-session starting rate (Ellie, 2026-12-20); end-of-life
    // support is estimated individually.
    expect(ratesForService("consultation").map((r) => [r.rate, r.minimum])).toEqual([["Starting at $125 per session", null]]);
    expect(ratesForService("end-of-life-bereavement")).toEqual([]);
  });

  it("publishes no withheld or excluded role or service (PROFESSIONAL_SCOPE_OF_PRACTICE.md)", () => {
    const publicText = JSON.stringify([
      publishedServices,
      publishedFaqGroups,
    ]);
    for (const banned of [
      /end-of-life doula/i,
      /death doula/i,
      /death midwife/i,
      /grief counselor/i,
      /sleep consultant/i,
      /\bvigil/i,
      /\brespite/i,
      /legacy photography/i,
      /companionship/i,
      /advance directive/i,
      /palliative/i,
      /certified/i,
      /\bCPR\b/,
      /adoptive mother/i,
    ])
      expect(publicText).not.toMatch(banned);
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
      const text = JSON.stringify([s.name, s.summary, s.intro, s.sections]);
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

  it("publishes Ellie's approved starting rates, with their minimums", () => {
    expect(publishedRates().map((r) => [r.id, r.amount, r.unit])).toEqual([
      ["postpartum", 55, "hour"],
      ["overnight", 62, "hour"],
      ["housekeeping", 50, "hour"],
      ["organization", 65, "hour"],
      ["kitchen-pantry", 50, "hour"],
      ["family-concierge", 50, "hour"],
      ["consultation", 125, "session"],
    ]);
    expect(ratesForService("postpartum").map((r) => [r.rate, r.minimum])).toEqual([
      ["Starting at $55 per hour", "90-minute minimum"],
      ["Starting at $62 per hour", "4-hour minimum"],
    ]);
    for (const b of supportBlocks) expect(b.published).toBe(true);
    expect(formatMinimum(240)).toBe("4-hour minimum");
  });

  it("keeps the private prepaid figures for proposals", () => {
    const rows = prepaidProposal();
    expect(rows.map((r) => [r.hours, r.discount])).toEqual([
      [20, "5% off"],
      [40, "10% off"],
      [65, "15% off"],
    ]);
    expect(rows.map((r) => r.cells.slice(0, 2).map((c) => [c.total, c.hourly]))).toEqual([
      [["$1,045", "$52.25 per hour"], ["$1,178", "$58.90 per hour"]],
      [["$1,980", "$49.50 per hour"], ["$2,232", "$55.80 per hour"]],
      [["$3,038.75", "$46.75 per hour"], ["$3,425.50", "$52.70 per hour"]],
    ]);
  });

  it("shows overnight rates only on services that offer overnight care", () => {
    expect(ratesForService("postpartum").map((r) => r.id)).toEqual(["postpartum", "overnight"]);
    expect(ratesForService("housekeeping").map((r) => r.id)).toEqual(["housekeeping"]);
    expect(ratesForService("postpartum").map((r) => r.name)).toEqual(["Daytime Postpartum Care", "Overnight Newborn Care"]);
  });

  it("publishes no discount, package total or saving (EDITORIAL_GUIDELINES.md §13)", () => {
    const estimated = publishedServices.map((s) => s.investmentText ?? "");
    const faqText = faqGroups.flatMap((g) => g.items).filter((i) => i.published).map((i) => `${i.question} ${i.answer ?? ""}`);
    const publicText = [JSON.stringify(investmentCopy), JSON.stringify(investmentSummary), JSON.stringify(publicInvestmentCards()), ...estimated, ...faqText].join(" ");
    expect(publicText).not.toMatch(/%|\bsave|saving|discount|\boff\b/i);
    // Only the approved starting rates may appear as dollar figures.
    for (const m of publicText.match(/\$[\d,.]+/g) ?? []) expect(["$50", "$55", "$62", "$65", "$125"]).toContain(m);
  });

  it("shows one card per approved rate, and never the withheld photography offering", () => {
    const cards = publicInvestmentCards();
    expect(cards.map((c) => (c.price ? `${c.title} ${c.price.amount}/${c.price.unit}` : `${c.title} ${c.priceText}`))).toEqual([
      "Postpartum Doula Care $55/hour",
      "Overnight Newborn Care $62/hour",
      "Housekeeping $50/hour",
      "Home Organization $65/hour",
      "Kitchen & Pantry $50/hour",
      "Family Concierge $50/hour",
      "Parent Consultation $125/session",
      "End-of-Life & Bereavement Support Arranged individually",
    ]);
    expect(JSON.stringify(cards)).not.toMatch(/photograph|\$650/i);
  });

  it("gives every published service page its own note from Ellie, and no Scope of Service", async () => {
    const { serviceNote, unpublishedNotes } = await import("@/content/notes");
    const headings = new Set<string>();
    for (const s of publishedServices) {
      const n = serviceNote(s.slug);
      expect(n, s.slug).not.toBeNull();
      expect(n!.paragraphs.length).toBeGreaterThanOrEqual(2);
      headings.add(n!.heading);
      expect(JSON.stringify(n)).not.toMatch(/holding space|your village|little ones|mama|journey/i);
    }
    expect(headings.size).toBe(publishedServices.length);
    for (const n of Object.values(unpublishedNotes)) expect(n.published).toBe(false);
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
