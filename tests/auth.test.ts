import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { randomBytes } from "node:crypto";
import type { Db } from "@/lib/db";
import { freshDb } from "./helpers/db";
import { addMember, createFamily, revokeMember } from "@/lib/portal/records";
import {
  beginMfaEnrollment,
  completeAdminLink,
  completeFamilyLink,
  issueInvitation,
  readAdminSession,
  readFamilySession,
  replaceRecoveryCodes,
  requestAdminLink,
  requestFamilyLink,
  revokeSession,
  verifyAdminCode,
} from "@/lib/auth/service";
import { base32Decode, base32Encode, hotp, stepAt, verifyTotp } from "@/lib/auth/totp";
import { decryptSecret, encryptSecret, hashToken } from "@/lib/auth/crypto";

beforeAll(() => {
  process.env.PORTAL_SESSION_SECRET = "test-secret-test-secret-test-secret-0123";
  process.env.MFA_ENCRYPTION_KEY = randomBytes(32).toString("base64");
  process.env.ADMIN_EMAILS = "ellie@example.com";
});

let db: Db;
beforeEach(async () => {
  db = await freshDb();
});

async function member(email = "sam@example.com") {
  const f = await db.tx((q) => createFamily(q, "Rivera"));
  const m = await db.tx((q) => addMember(q, f.id, "Sam Rivera", email));
  return { f, m };
}

describe("TOTP", () => {
  it("matches the RFC 6238 test vector", () => {
    const secret = Buffer.from("12345678901234567890");
    expect(hotp(secret, stepAt(59_000), 8)).toBe("94287082");
    expect(hotp(secret, stepAt(1_111_111_109_000), 8)).toBe("07081804");
    expect(base32Decode(base32Encode(secret)).equals(secret)).toBe(true);
  });

  it("accepts one step of drift and never the same step twice", () => {
    const b32 = base32Encode(Buffer.from("12345678901234567890"));
    const now = 1_700_000_000_000;
    const code = hotp(base32Decode(b32), stepAt(now));
    const step = verifyTotp(b32, code, now);
    expect(step).toBe(stepAt(now));
    expect(verifyTotp(b32, code, now + 30_000)).toBe(step);
    expect(verifyTotp(b32, code, now, step)).toBeNull();
    expect(verifyTotp(b32, code, now + 120_000)).toBeNull();
  });

  it("encrypts secrets so they can't be read or altered", () => {
    const sealed = encryptSecret("JBSWY3DPEHPK3PXP");
    expect(sealed).not.toContain("JBSWY3DPEHPK3PXP");
    expect(decryptSecret(sealed)).toBe("JBSWY3DPEHPK3PXP");
    const [iv, tag, data] = sealed.split(".");
    expect(() => decryptSecret([iv, tag, data.slice(0, -2) + "AA"].join("."))).toThrow();
  });
});

describe("family sign-in", () => {
  it("is invitation-only: unknown and revoked addresses get no link", async () => {
    expect(await db.tx((q) => requestFamilyLink(q, "stranger@example.com"))).toBeNull();
    const { f, m } = await member();
    expect(await db.tx((q) => requestFamilyLink(q, "SAM@example.com "))).not.toBeNull();
    await db.tx((q) => revokeMember(q, f.id, m.id));
    expect(await db.tx((q) => requestFamilyLink(q, "sam@example.com"))).toBeNull();
  });

  it("exchanges a link once for a session scoped to the member's family", async () => {
    const { f } = await member();
    const link = (await db.tx((q) => requestFamilyLink(q, "sam@example.com")))!;
    const session = await db.tx((q) => completeFamilyLink(q, link.token));
    expect(session).toBeTruthy();
    expect(await db.tx((q) => completeFamilyLink(q, link.token))).toBeNull();
    const s = await readFamilySession(db, session!);
    expect(s?.familyId).toBe(f.id);
    // Only hashes are stored.
    const stored = await db.query<{ token_hash: string }>("SELECT token_hash FROM user_sessions");
    expect(stored[0].token_hash).toBe(hashToken(session!, "session"));
    expect(stored[0].token_hash).not.toBe(session);
  });

  it("activates an invited member from the invitation link", async () => {
    const { m } = await member();
    const token = await db.tx((q) => issueInvitation(q, m.id));
    expect(await db.tx((q) => completeFamilyLink(q, token))).toBeTruthy();
    const [row] = await db.query<{ status: string }>("SELECT status FROM family_members WHERE id = $1", [m.id]);
    expect(row.status).toBe("active");
  });

  it("rejects expired links", async () => {
    await member();
    const link = (await db.tx((q) => requestFamilyLink(q, "sam@example.com")))!;
    await db.query("UPDATE auth_tokens SET expires_at = now() - interval '1 second'");
    expect(await db.tx((q) => completeFamilyLink(q, link.token))).toBeNull();
  });

  it("ends sessions on sign-out and when a member is revoked", async () => {
    const { f, m } = await member();
    const link = (await db.tx((q) => requestFamilyLink(q, "sam@example.com")))!;
    const s1 = (await db.tx((q) => completeFamilyLink(q, link.token)))!;
    await revokeSession(db, s1);
    expect(await readFamilySession(db, s1)).toBeNull();
    const link2 = (await db.tx((q) => requestFamilyLink(q, "sam@example.com")))!;
    const s2 = (await db.tx((q) => completeFamilyLink(q, link2.token)))!;
    await db.tx((q) => revokeMember(q, f.id, m.id));
    expect(await readFamilySession(db, s2)).toBeNull();
  });
});

describe("admin sign-in", () => {
  async function signedIn() {
    const token = (await db.tx((q) => requestAdminLink(q, "ellie@example.com")))!;
    const session = (await db.tx((q) => completeAdminLink(q, token)))!;
    const s = (await readAdminSession(db, session))!;
    return { session, s };
  }

  it("only issues links to ADMIN_EMAILS", async () => {
    expect(await db.tx((q) => requestAdminLink(q, "someone@example.com"))).toBeNull();
    expect(await db.tx((q) => requestAdminLink(q, "ellie@example.com"))).toBeTruthy();
  });

  it("requires an authenticator code before the session is verified", async () => {
    const { session, s } = await signedIn();
    expect(s.mfaVerified).toBe(false);
    const secret = (await db.tx((q) => beginMfaEnrollment(q, s.adminId)))!;
    const now = Date.now();
    expect(await db.tx((q) => verifyAdminCode(q, s.adminId, session, "000000", now))).toBe(false);
    const code = hotp(base32Decode(secret), stepAt(now));
    expect(await db.tx((q) => verifyAdminCode(q, s.adminId, session, code, now))).toBe(true);
    const after = (await readAdminSession(db, session))!;
    expect(after).toMatchObject({ mfaVerified: true, mfaEnrolled: true });
    // Enrollment can't be restarted once enabled, and the code can't be replayed.
    expect(await db.tx((q) => beginMfaEnrollment(q, s.adminId))).toBeNull();
    const second = await signedIn();
    expect(await db.tx((q) => verifyAdminCode(q, s.adminId, second.session, code, now))).toBe(false);
  });

  it("accepts each recovery code once", async () => {
    const { session, s } = await signedIn();
    const secret = (await db.tx((q) => beginMfaEnrollment(q, s.adminId)))!;
    await db.tx((q) => verifyAdminCode(q, s.adminId, session, hotp(base32Decode(secret), stepAt(Date.now())), Date.now()));
    const codes = await db.tx((q) => replaceRecoveryCodes(q, s.adminId));
    const next = await signedIn();
    expect(await db.tx((q) => verifyAdminCode(q, s.adminId, next.session, codes[0].toUpperCase()))).toBe(true);
    const again = await signedIn();
    expect(await db.tx((q) => verifyAdminCode(q, s.adminId, again.session, codes[0]))).toBe(false);
  });

  it("loses access as soon as the address leaves ADMIN_EMAILS", async () => {
    const { session } = await signedIn();
    process.env.ADMIN_EMAILS = "other@example.com";
    try {
      expect(await readAdminSession(db, session)).toBeNull();
    } finally {
      process.env.ADMIN_EMAILS = "ellie@example.com";
    }
  });
});
