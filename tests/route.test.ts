import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/inquiry/route";
import { resetLimits } from "@/lib/rate-limit";
import { setPostmarkClientFactory } from "@/lib/postmark";

const ENV = ["POSTMARK_SERVER_TOKEN", "POSTMARK_FROM_EMAIL", "POSTMARK_FROM_NAME", "POSTMARK_REPLY_TO", "CONTACT_FORM_TO_EMAIL", "INQUIRY_SEND_ACKNOWLEDGMENT"] as const;
function configure() {
  process.env.POSTMARK_SERVER_TOKEN = "test";
  process.env.POSTMARK_FROM_EMAIL = "site@example.com";
  process.env.POSTMARK_REPLY_TO = "ellie@example.com";
  process.env.CONTACT_FORM_TO_EMAIL = "inbox@example.com";
}
let sent: Record<string, unknown>[] = [];
let fail = false;
let ip = 0;

function request(body: unknown, headers: Record<string, string> = {}) {
  ip += 1;
  return new Request("http://localhost:3000/api/inquiry", {
    method: "POST",
    headers: { "content-type": "application/json", host: "localhost:3000", origin: "http://localhost:3000", "x-forwarded-for": `10.0.0.${ip}`, ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}
const valid = (extra: Record<string, unknown> = {}) => ({
  services: ["housekeeping"],
  firstName: "Sam",
  email: "sam@example.com",
  startedAt: Date.now() - 60_000,
  website: "",
  ...extra,
});

beforeEach(() => {
  sent = [];
  fail = false;
  setPostmarkClientFactory(() => ({
    sendEmail: async (m: Record<string, unknown>) => {
      if (fail) throw Object.assign(new Error("down"), { code: 500 });
      sent.push(m);
      return { ErrorCode: 0, MessageID: `m${sent.length}` };
    },
  }) as never);
  resetLimits();
  for (const k of ENV) delete process.env[k];
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  setPostmarkClientFactory(null);
});

describe("POST /api/inquiry", () => {
  it("reports honestly when email isn't configured, and sends nothing", async () => {
    const res = await POST(request(valid()));
    expect(res.status).toBe(503);
    expect((await res.json()).code).toBe("unconfigured");
    expect(sent).toHaveLength(0);
  });

  it("returns validation errors", async () => {
    const res = await POST(request(valid({ email: "nope" })));
    expect(res.status).toBe(400);
    expect((await res.json()).errors.email).toBeDefined();
  });

  it("rejects submissions that arrive too quickly", async () => {
    const res = await POST(request(valid({ startedAt: Date.now() })));
    expect((await res.json()).code).toBe("too_fast");
  });

  it("quietly drops honeypot submissions without sending", async () => {
    configure();
    const res = await POST(request(valid({ website: "http://spam" })));
    expect(res.status).toBe(200);
    expect(sent).toHaveLength(0);
  });

  it("rejects cross-origin posts and malformed JSON", async () => {
    expect((await POST(request(valid(), { origin: "https://elsewhere.example" }))).status).toBe(403);
    expect((await POST(request("{not json"))).status).toBe(400);
  });

  it("emails Ellie (Reply-To the visitor) and confirms to the visitor (Reply-To Ellie), once", async () => {
    configure();
    const res = await POST(request(valid({ lastName: "Lee", message: "Weekly, please." })));
    expect(res.status).toBe(200);
    expect(sent).toHaveLength(2);
    expect(sent[0]).toMatchObject({ To: "inbox@example.com", ReplyTo: "sam@example.com", MessageStream: "outbound", Subject: "New website inquiry from Sam" });
    expect(String(sent[0].TextBody)).toContain("Weekly, please.");
    expect(String(sent[0].TextBody)).toContain("Housekeeping");
    expect(sent[1]).toMatchObject({ To: "sam@example.com", ReplyTo: "ellie@example.com", Subject: "Your inquiry with Ellie Coburn" });
    expect(String(sent[1].TextBody)).not.toContain("Weekly, please.");
    const dup = await POST(request(valid({ lastName: "Lee", message: "Weekly, please." })));
    expect((await dup.json()).duplicate).toBe(true);
    expect(sent).toHaveLength(2);
  });

  it("sends the same inquiry once when it arrives twice at the same moment", async () => {
    configure();
    const [a, b] = await Promise.all([POST(request(valid())), POST(request(valid()))]);
    expect([a.status, b.status].sort()).toEqual([200, 429]);
    expect(sent.filter((m) => m.To === "inbox@example.com")).toHaveLength(1);
  });

  it("can turn the visitor confirmation off", async () => {
    configure();
    process.env.INQUIRY_SEND_ACKNOWLEDGMENT = "false";
    expect((await POST(request(valid()))).status).toBe(200);
    expect(sent).toHaveLength(1);
  });

  it("limits confirmations to one address, whatever the sender's network", async () => {
    configure();
    for (let i = 0; i < 3; i++) expect((await POST(request(valid({ message: `Note ${i}` })))).status).toBe(200);
    const res = await POST(request(valid({ message: "Note 4" })));
    expect(res.status).toBe(429);
    expect(sent).toHaveLength(6);
  });

  it("reports a delivery failure instead of success", async () => {
    configure();
    fail = true;
    const res = await POST(request(valid({ firstName: "Alex" })));
    expect(res.status).toBe(502);
    expect((await res.json()).ok).toBe(false);
    // A failed attempt doesn't block a retry once Postmark is back.
    fail = false;
    expect((await POST(request(valid({ firstName: "Alex" })))).status).toBe(200);
  });

  it("rate limits repeated submissions from one address", async () => {
    const headers = { "x-forwarded-for": "10.9.9.9" };
    let last: Response | undefined;
    for (let i = 0; i < 6; i++) last = await POST(request(valid({ email: "nope" }), headers));
    expect(last!.status).toBe(429);
  });
});
