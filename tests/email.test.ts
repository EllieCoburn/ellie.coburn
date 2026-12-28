import { afterEach, describe, expect, it } from "vitest";
import { acknowledgmentEmail, getEmailConfig, notificationEmail, sendEmail, DeliveryError } from "@/lib/email";
import { postmarkSender, setPostmarkClientFactory, SANDBOX_TOKEN } from "@/lib/postmark";
import { normalizeInquiry } from "@/lib/inquiry";

describe("email templates", () => {
  const input = normalizeInquiry({
    services: ["postpartum", "housekeeping"],
    firstName: "Sam<script>",
    email: "sam@example.com",
    ppDueOrAge: "Due in March",
    message: "Overnights, please.",
  });

  it("names only the person in the subject, never the services", () => {
    const { subject, text } = notificationEmail(input);
    expect(subject).toBe("New website inquiry from Sam<script>");
    expect(subject).not.toContain("Postpartum");
    expect(text).toContain("Postpartum, Housekeeping");
  });

  it("keeps an end-of-life inquiry out of the subject and includes its details in the body", () => {
    const eol = normalizeInquiry({
      services: ["end-of-life-bereavement", "consultation"],
      firstName: "Alex",
      email: "alex@example.com",
      elTopic: "legacy",
      elTiming: "The next few weeks",
      csTopic: "placement",
      csFormat: "virtual",
    });
    const { subject, text } = notificationEmail(eol);
    expect(subject).not.toMatch(/end|life|bereave|consult/i);
    expect(text).toContain("Legacy preservation");
    expect(text).toContain("The next few weeks");
    expect(text).toContain("Nanny, childcare, and school placement");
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
    expect(ack.subject).toBe("Your inquiry with Ellie Coburn");
    expect(ack.text).toContain("Hi Sam,");
    expect(ack.text).toContain("I've received your inquiry and will be in touch to discuss the type of assistance you're seeking.");
    expect(ack.text).not.toContain("Overnights");
    expect(ack.text).toContain("Warmly,");
  });

  it("header-injection characters are removed from subjects", () => {
    expect(acknowledgmentEmail("Sam\r\nBcc: x@y.z").subject).not.toMatch(/[\r\n]/);
  });
});

const ENV = {
  POSTMARK_SERVER_TOKEN: "server-token",
  POSTMARK_FROM_EMAIL: "hello@example.com",
  POSTMARK_FROM_NAME: "Ellie Coburn",
  POSTMARK_REPLY_TO: "ellie@example.com",
  CONTACT_FORM_TO_EMAIL: "inbox@example.com",
} as unknown as NodeJS.ProcessEnv;

describe("configuration and delivery", () => {
  afterEach(() => setPostmarkClientFactory(null));

  it("is unconfigured unless the token, sender and inbox are set", () => {
    expect(getEmailConfig({ ...ENV, POSTMARK_SERVER_TOKEN: "" })).toBeNull();
    expect(getEmailConfig({ ...ENV, POSTMARK_FROM_EMAIL: "" })).toBeNull();
    expect(getEmailConfig({ ...ENV, CONTACT_FORM_TO_EMAIL: "" })).toBeNull();
    const c = getEmailConfig(ENV)!;
    expect(c).toMatchObject({ to: "inbox@example.com", replyTo: "ellie@example.com", sendAcknowledgment: true });
    expect(c.sender.from).toBe("Ellie Coburn <hello@example.com>");
    expect(getEmailConfig({ ...ENV, INQUIRY_SEND_ACKNOWLEDGMENT: "false" })!.sendAcknowledgment).toBe(false);
  });

  it("uses Postmark's sandbox token outside production and the real one in production", () => {
    expect(postmarkSender({ ...ENV, NODE_ENV: "development" })!.token).toBe(SANDBOX_TOKEN);
    expect(postmarkSender({ ...ENV, NODE_ENV: "test" })!.token).toBe(SANDBOX_TOKEN);
    expect(postmarkSender({ ...ENV, NODE_ENV: "production" })!.token).toBe("server-token");
  });

  it("quotes a sender name with punctuation and strips header characters", () => {
    expect(postmarkSender({ ...ENV, POSTMARK_FROM_NAME: "Ellie Coburn, M.Ed.\r\nBcc: x@y.z" })!.from).toMatch(/^"Ellie Coburn, M\.Ed\. Bcc: x@y\.z" <hello@example\.com>$/);
  });

  it("sends on the default transactional stream with the given Reply-To", async () => {
    const calls: Record<string, unknown>[] = [];
    setPostmarkClientFactory(() => ({ sendEmail: async (m: Record<string, unknown>) => (calls.push(m), { ErrorCode: 0, MessageID: "id-1" }) }) as never);
    const id = await sendEmail(getEmailConfig(ENV)!, { to: "a@b.co", replyTo: "visitor@b.co", subject: "s", text: "t", html: "h" });
    expect(id).toBe("id-1");
    expect(calls[0]).toMatchObject({ To: "a@b.co", ReplyTo: "visitor@b.co", MessageStream: "outbound", From: "Ellie Coburn <hello@example.com>", TextBody: "t", HtmlBody: "h" });
  });

  it("throws when Postmark rejects the message", async () => {
    setPostmarkClientFactory(() => ({ sendEmail: async () => { throw Object.assign(new Error("Invalid"), { code: 300 }); } }) as never);
    await expect(sendEmail(getEmailConfig(ENV)!, { to: "a@b.co", subject: "s", text: "t", html: "h" })).rejects.toBeInstanceOf(DeliveryError);
  });
});
