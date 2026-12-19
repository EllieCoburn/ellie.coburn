import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/inquiry/route";
import { resetLimits } from "@/lib/rate-limit";

const ENV = ["RESEND_API_KEY", "INQUIRY_TO_EMAIL", "INQUIRY_FROM_EMAIL", "INQUIRY_SEND_ACKNOWLEDGMENT"] as const;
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
  resetLimits();
  for (const k of ENV) delete process.env[k];
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("POST /api/inquiry", () => {
  it("reports honestly when email isn't configured, and sends nothing", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const res = await POST(request(valid()));
    expect(res.status).toBe(503);
    expect((await res.json()).code).toBe("unconfigured");
    expect(fetchSpy).not.toHaveBeenCalled();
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
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    process.env.RESEND_API_KEY = "test";
    process.env.INQUIRY_TO_EMAIL = "ellie@example.com";
    process.env.INQUIRY_FROM_EMAIL = "site@example.com";
    const res = await POST(request(valid({ website: "http://spam" })));
    expect(res.status).toBe(200);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("rejects cross-origin posts and malformed JSON", async () => {
    expect((await POST(request(valid(), { origin: "https://elsewhere.example" }))).status).toBe(403);
    expect((await POST(request("{not json"))).status).toBe(400);
  });

  it("succeeds only after the provider accepts, and recognizes a duplicate", async () => {
    process.env.RESEND_API_KEY = "test";
    process.env.INQUIRY_TO_EMAIL = "ellie@example.com";
    process.env.INQUIRY_FROM_EMAIL = "site@example.com";
    const fetchSpy = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchSpy);
    const res = await POST(request(valid()));
    expect(res.status).toBe(200);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const dup = await POST(request(valid()));
    expect((await dup.json()).duplicate).toBe(true);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("reports a delivery failure instead of success", async () => {
    process.env.RESEND_API_KEY = "test";
    process.env.INQUIRY_TO_EMAIL = "ellie@example.com";
    process.env.INQUIRY_FROM_EMAIL = "site@example.com";
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 500 })));
    const res = await POST(request(valid({ firstName: "Alex" })));
    expect(res.status).toBe(502);
    expect((await res.json()).ok).toBe(false);
  });

  it("rate limits repeated submissions from one address", async () => {
    const headers = { "x-forwarded-for": "10.9.9.9" };
    let last: Response | undefined;
    for (let i = 0; i < 6; i++) last = await POST(request(valid({ email: "nope" }), headers));
    expect(last!.status).toBe(429);
  });
});
