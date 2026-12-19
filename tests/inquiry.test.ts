import { describe, expect, it } from "vitest";
import { inquiryFingerprint, normalizeInquiry, validateInquiry } from "@/lib/inquiry";

const opts = {
  allowedServices: ["postpartum", "infancy-childhood", "housekeeping", "organization", "kitchen-pantry", "family-concierge", "consultation", "end-of-life-bereavement"],
  allowedOfferings: ["sunday-reset"],
};

describe("normalizeInquiry", () => {
  it("drops unknown keys, unknown services and conditional fields for unselected services", () => {
    const input = normalizeInquiry({
      services: ["housekeeping", "housekeeping", "not-a-service"],
      firstName: "  Sam ",
      email: "sam@example.com",
      ppDueOrAge: "6 weeks",
      hkBedrooms: "3",
      evil: "<script>",
    });
    expect(input.services).toEqual(["housekeeping"]);
    expect(input.text.firstName).toBe("Sam");
    expect(input.text.ppDueOrAge).toBeUndefined();
    expect(input.text.hkBedrooms).toBe("3");
    expect(input).not.toHaveProperty("evil");
  });

  it("keeps consultation and end-of-life answers only when those services are chosen", () => {
    const raw = { services: ["consultation"], csTopic: "sleep", csFormat: "virtual", csMessage: "Naps", elTopic: "legacy", elMessage: "x" };
    const input = normalizeInquiry(raw);
    expect([input.csTopic, input.csFormat, input.text.csMessage]).toEqual(["sleep", "virtual", "Naps"]);
    expect(input.elTopic).toBeUndefined();
    expect(input.text.elMessage).toBeUndefined();
    expect(normalizeInquiry({ ...raw, services: ["end-of-life-bereavement"] }).elTopic).toBe("legacy");
    expect(normalizeInquiry({ ...raw, csTopic: "diagnosis" }).csTopic).toBeUndefined();
  });

  it("strips control characters", () => {
    expect(normalizeInquiry({ firstName: "Sa\u0007m" }).text.firstName).toBe("Sam");
  });

  it("ignores the offering unless a signature offering was chosen", () => {
    expect(normalizeInquiry({ services: ["housekeeping"], signatureOffering: "sunday-reset" }).signatureOffering).toBeUndefined();
    expect(normalizeInquiry({ services: ["signature"], signatureOffering: "sunday-reset" }).signatureOffering).toBe("sunday-reset");
  });
});

describe("validateInquiry", () => {
  const ok = { services: ["postpartum"], firstName: "Sam", email: "sam@example.com" };

  it("accepts a minimal inquiry", () => {
    expect(validateInquiry(normalizeInquiry(ok), opts)).toEqual({});
  });

  it("requires a service, a first name and a valid email", () => {
    const e = validateInquiry(normalizeInquiry({ email: "nope" }), opts);
    expect(Object.keys(e).sort()).toEqual(["email", "firstName", "services"]);
  });

  it("rejects an unpublished service", () => {
    const e = validateInquiry(normalizeInquiry({ ...ok, services: ["postpartum"] }), { ...opts, allowedServices: ["housekeeping"] });
    expect(e.services).toBeDefined();
  });

  it("asks for a phone number when text or phone is preferred", () => {
    expect(validateInquiry(normalizeInquiry({ ...ok, contactMethod: "text" }), opts).phone).toBeDefined();
  });

  it("enforces length limits and numeric fields", () => {
    const e = validateInquiry(
      normalizeInquiry({ ...ok, services: ["housekeeping"], message: "x".repeat(4001), hkBedrooms: "three" }),
      opts,
    );
    expect(e.message).toMatch(/4,000/);
    expect(e.hkBedrooms).toBeDefined();
  });

  it("rejects an unknown signature offering", () => {
    const e = validateInquiry(normalizeInquiry({ ...ok, services: ["signature"], signatureOffering: "made-up" }), opts);
    expect(e.signatureOffering).toBeDefined();
  });
});

describe("inquiryFingerprint", () => {
  it("is stable regardless of service order and email case", () => {
    const a = normalizeInquiry({ services: ["housekeeping", "postpartum"], firstName: "Sam", email: "SAM@example.com" });
    const b = normalizeInquiry({ services: ["postpartum", "housekeeping"], firstName: "Sam", email: "sam@example.com" });
    expect(inquiryFingerprint(a)).toBe(inquiryFingerprint(b));
  });
});
