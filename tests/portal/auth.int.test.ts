import { describe, it, expect, beforeEach } from "vitest";
import { eq } from "drizzle-orm";
import * as s from "@/server/db/schema";
import type { Db } from "@/server/db";
import { freshDb, seedBasics } from "./harness";
import {
  acceptInvitation, beginTotpEnrollment, confirmTotpEnrollment, consumeLoginToken, createAdmin, createInvitation, createLoginToken,
  createSession, membershipsFor, peekInvitation, resolveSession, revokeMember, verifyMfa, INVITE_TTL_MS,
} from "@/server/auth/core";
import { totpAt } from "@/server/auth/crypto";

let db: Db;
let base: Awaited<ReturnType<typeof seedBasics>>;
beforeEach(async () => {
  db = await freshDb();
  base = await seedBasics(db);
});

async function member(access: "full" | "calendar" | "billing", email: string) {
  const [m] = await db.insert(s.familyMembers).values({ familyId: base.family.id, name: email, email, access }).returning();
  return m;
}

describe("invitations and sign-in", () => {
  it("accepts an invitation once, and only before it expires", async () => {
    const m = await member("calendar", "jo@example.test");
    const { token } = await createInvitation(db, m.id, null);
    expect(await peekInvitation(db, token)).not.toBeNull();
    const ok = await acceptInvitation(db, token);
    expect(ok?.familyId).toBe(base.family.id);
    expect(await acceptInvitation(db, token)).toBeNull();

    const m2 = await member("billing", "lee@example.test");
    const { token: t2 } = await createInvitation(db, m2.id, null);
    expect(await acceptInvitation(db, t2, new Date(Date.now() + INVITE_TTL_MS + 1000))).toBeNull();
  });

  it("only the newest invitation works", async () => {
    const m = await member("full", "kai@example.test");
    const a = await createInvitation(db, m.id, null);
    const b = await createInvitation(db, m.id, null);
    expect(await acceptInvitation(db, a.token)).toBeNull();
    expect(await acceptInvitation(db, b.token)).not.toBeNull();
  });

  it("gives two adults different access in the same household", async () => {
    const cal = await member("calendar", "cal@example.test");
    const bill = await member("billing", "bill@example.test");
    const u1 = (await acceptInvitation(db, (await createInvitation(db, cal.id, null)).token))!.user;
    const u2 = (await acceptInvitation(db, (await createInvitation(db, bill.id, null)).token))!.user;
    expect((await membershipsFor(db, u1.id))[0].access).toBe("calendar");
    expect((await membershipsFor(db, u2.id))[0].access).toBe("billing");
  });

  it("sign-in links are single-use, expire, and reveal nothing for unknown addresses", async () => {
    expect(await createLoginToken(db, "nobody@example.test", "portal")).toBeNull();
    const t = await createLoginToken(db, "sam@example.test", "portal");
    expect(t).not.toBeNull();
    expect(await consumeLoginToken(db, t!.token)).not.toBeNull();
    expect(await consumeLoginToken(db, t!.token)).toBeNull();
    const late = await createLoginToken(db, "sam@example.test", "portal");
    expect(await consumeLoginToken(db, late!.token, new Date(Date.now() + 16 * 60 * 1000))).toBeNull();
    // A family member can't use an administrator link.
    expect(await createLoginToken(db, "sam@example.test", "admin")).toBeNull();
  });

  it("revoking access ends sessions and blocks sign-in", async () => {
    const sess = await createSession(db, base.user.id, "family");
    await revokeMember(db, base.member.id, null);
    expect(await resolveSession(db, sess.token)).toBeNull();
    expect(await createLoginToken(db, "sam@example.test", "portal")).toBeNull();
  });

  it("archiving a family removes its access", async () => {
    await db.update(s.families).set({ archivedAt: new Date() }).where(eq(s.families.id, base.family.id));
    expect(await membershipsFor(db, base.user.id)).toHaveLength(0);
  });
});

describe("administrator MFA", () => {
  it("requires a TOTP code, rejects replays, and accepts each recovery code once", async () => {
    const admin = await createAdmin(db, "ellie@example.test", "Ellie");
    const sess = await createSession(db, admin.id, "admin");
    const tokenHash = (await resolveSession(db, sess.token))!.tokenHash;
    expect((await resolveSession(db, sess.token))!.mfaVerified).toBe(false);
    const secret = await beginTotpEnrollment(db, admin.id);
    const now = new Date();
    const step = Math.floor(now.getTime() / 30000);
    const codes = await confirmTotpEnrollment(db, admin.id, tokenHash, totpAt(secret, step), now);
    expect(codes).toHaveLength(8);
    expect((await resolveSession(db, sess.token))!.mfaVerified).toBe(true);

    const s2 = await createSession(db, admin.id, "admin");
    const h2 = (await resolveSession(db, s2.token))!.tokenHash;
    expect(await verifyMfa(db, admin.id, h2, totpAt(secret, step), now)).toBe(false); // replay
    expect(await verifyMfa(db, admin.id, h2, codes![0])).toBe(true);
    expect(await verifyMfa(db, admin.id, h2, codes![0])).toBe(false);
    expect(await verifyMfa(db, admin.id, h2, totpAt(secret, step + 1), new Date(now.getTime() + 30000))).toBe(true);
  });
});

describe("first administrator without a terminal", () => {
  it("creates the administrator named in ADMIN_BOOTSTRAP_EMAIL only while none exists", async () => {
    const { bootstrapAdmin } = await import("@/server/auth/core");
    const db = await freshDb();
    const env = { ADMIN_BOOTSTRAP_EMAIL: "Ellie@Example.test" } as unknown as NodeJS.ProcessEnv;
    expect(await bootstrapAdmin(db, "someone@example.test", env)).toBe(false);
    expect(await bootstrapAdmin(db, "ellie@example.test", {} as NodeJS.ProcessEnv)).toBe(false);
    expect(await bootstrapAdmin(db, "ellie@example.test", env)).toBe(true);
    expect(await createLoginToken(db, "ellie@example.test", "admin")).not.toBeNull();
    // Never a second time, even for another address named later.
    expect(await bootstrapAdmin(db, "ellie@example.test", env)).toBe(false);
    expect(await bootstrapAdmin(db, "other@example.test", { ADMIN_BOOTSTRAP_EMAIL: "other@example.test" } as unknown as NodeJS.ProcessEnv)).toBe(false);
    expect(await createLoginToken(db, "other@example.test", "admin")).toBeNull();
  });
});

describe("verification setup", () => {
  it("keeps the same key when Begin Setup is pressed again", async () => {
    const db = await freshDb();
    const admin = await createAdmin(db, "ellie2@example.test", "Ellie");
    const a = await beginTotpEnrollment(db, admin.id);
    const b = await beginTotpEnrollment(db, admin.id);
    expect(b).toBe(a);
  });
});
