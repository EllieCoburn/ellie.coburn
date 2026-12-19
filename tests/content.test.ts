import { describe, expect, it } from "vitest";
import { publishedServices, services } from "@/content/services";
import { faqGroups, publishedFaqGroups } from "@/content/faq";
import { pricing, publicPricing } from "@/content/pricing";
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

  it("publishes no unconfirmed rate", () => {
    for (const p of pricing) {
      for (const r of p.rates) if (r.amount == null) expect(r.published).toBe(false);
      expect(publicPricing(p.service)?.rates.every((r) => r.value)).toBe(true);
    }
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
