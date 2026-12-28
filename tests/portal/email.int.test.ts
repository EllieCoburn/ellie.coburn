import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { eq } from "drizzle-orm";
import * as s from "@/server/db/schema";
import type { Db } from "@/server/db";
import { freshDb } from "./harness";
import { sendEmail, type OutgoingEmail } from "@/server/email/deliver";
import { setPostmarkClientFactory, SANDBOX_TOKEN } from "@/lib/postmark";

let db: Db;
const msg: OutgoingEmail = { dedupeKey: "invoice:test:a@example.test", template: "invoice", to: "a@example.test", subject: "Invoice", html: "<p>Hi</p>", text: "Hi" };
const LOG = { NODE_ENV: "test", EMAIL_DELIVERY: "log" } as NodeJS.ProcessEnv;
const LIVE = { NODE_ENV: "test", EMAIL_DELIVERY: "live", POSTMARK_SERVER_TOKEN: "real-token", PORTAL_FROM_EMAIL: "portal@example.test" } as NodeJS.ProcessEnv;

beforeEach(async () => {
  db = await freshDb();
});
let sent: { token: string; msg: Record<string, unknown> }[] = [];
beforeEach(() => {
  sent = [];
  setPostmarkClientFactory((token) => ({
    sendEmail: async (m: Record<string, unknown>) => {
      sent.push({ token, msg: m });
      return { ErrorCode: 0, MessageID: "pm_1", Message: "OK", SubmittedAt: "", To: String(m.To) };
    },
  }) as never);
});
afterEach(() => {
  vi.unstubAllGlobals();
  setPostmarkClientFactory(null);
});

describe("email delivery modes", () => {
  it("records a log-mode message without sending, and never as sent", async () => {
    vi.spyOn(console, "info").mockImplementation(() => undefined);
    expect((await sendEmail(db, msg, LOG)).status).toBe("suppressed");
    expect((await sendEmail(db, msg, LOG)).status).toBe("duplicate");
    expect(sent).toHaveLength(0);
    const [row] = await db.select().from(s.emailDeliveries).where(eq(s.emailDeliveries.dedupeKey, msg.dedupeKey));
    expect(row.status).toBe("suppressed");
    expect(row.sentAt).toBeNull();
  });

  it("sends a message once email is live, even if it was recorded in log mode, and only once", async () => {
    vi.spyOn(console, "info").mockImplementation(() => undefined);
    await sendEmail(db, msg, LOG);
    expect((await sendEmail(db, msg, LIVE)).status).toBe("sent");
    expect((await sendEmail(db, msg, LIVE)).status).toBe("duplicate");
    expect(sent).toHaveLength(1);
    // Outside a production build, Postmark's sandbox token is used: nothing is delivered.
    expect(sent[0].token).toBe(SANDBOX_TOKEN);
    expect(sent[0].msg.MessageStream).toBe("outbound");
    const [row] = await db.select().from(s.emailDeliveries).where(eq(s.emailDeliveries.dedupeKey, msg.dedupeKey));
    expect(row.providerId).toBe("pm_1");
  });
});
