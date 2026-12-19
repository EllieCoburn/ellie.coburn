import { describe, expect, it, vi } from "vitest";
import { acknowledgmentEmail, getEmailConfig, notificationEmail, sendEmail, DeliveryError } from "@/lib/email";
import { normalizeInquiry } from "@/lib/inquiry";

describe("email templates", () => {
  const input = normalizeInquiry({
    services: ["postpartum", "housekeeping"],
    firstName: "Sam<script>",
    email: "sam@example.com",
    ppDueOrAge: "Due in March",
    message: "Overnights, please.",
  });

  it("builds the subject from first name and services", () => {
    const { subject } = notificationEmail(input);
    expect(subject).toContain("New inquiry");
    expect(subject).toContain("Postpartum, Housekeeping");
  });

  it("escapes submitted text in HTML", () => {
    const { html } = notificationEmail(input);
    expect(html).not.toContain("<script>");
    expect(html).toContain("Sam&lt;script&gt;");
  });

  it("groups details under the agreed headings", () => {
    const { text } = notificationEmail(input);
    for (const h of ["CONTACT INFORMATION", "REQUESTED SERVICES", "ADDITIONAL INFORMATION"]) expect(text).toContain(h);
    expect(text).toContain("Due in March");
  });

  it("acknowledgment never repeats submitted details", () => {
    const ack = acknowledgmentEmail("Sam");
    expect(ack.subject).toBe("Thank you for your inquiry");
    expect(ack.text).toContain("Hi Sam,");
    expect(ack.text).not.toContain("Overnights");
    expect(ack.text).toContain("Warmly,");
  });

  it("header-injection characters are removed from subjects", () => {
    expect(acknowledgmentEmail("Sam\r\nBcc: x@y.z").subject).not.toMatch(/[\r\n]/);
  });
});

describe("configuration and delivery", () => {
  it("is unconfigured unless all three variables are set", () => {
    expect(getEmailConfig({ RESEND_API_KEY: "k", INQUIRY_TO_EMAIL: "a@b.co" } as unknown as NodeJS.ProcessEnv)).toBeNull();
    expect(
      getEmailConfig({ RESEND_API_KEY: "k", INQUIRY_TO_EMAIL: "a@b.co", INQUIRY_FROM_EMAIL: "c@d.co" } as unknown as NodeJS.ProcessEnv),
    ).toMatchObject({ sendAcknowledgment: false });
  });

  it("throws when the provider rejects the message", async () => {
    const fetchImpl = vi.fn(async () => new Response("{}", { status: 500 }));
    await expect(
      sendEmail({ apiKey: "k", to: "a@b.co", from: "c@d.co", sendAcknowledgment: false }, { to: "a@b.co", subject: "s", text: "t", html: "h" }, fetchImpl as unknown as typeof fetch),
    ).rejects.toBeInstanceOf(DeliveryError);
  });
});
