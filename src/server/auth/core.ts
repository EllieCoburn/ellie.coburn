import "server-only";
import { and, eq, gt, isNull, sql } from "drizzle-orm";
import type { Db, DbOrTx } from "../db";
import { families, familyMembers, invitations, loginTokens, sessions, users } from "../db/schema";
import { audit } from "../audit";
import { decrypt, encrypt, newRecoveryCodes, newTotpSecret, randomToken, sha256, verifyTotp } from "./crypto";

/**
 * Authentication without passwords. Families are invited by Ellie (no public signup)
 * and sign in with single-use email links; administrators additionally confirm a TOTP
 * code. Tokens are random, stored only as SHA-256 hashes, and expire.
 *
 * Everything here takes the database explicitly so it can be tested; cookie handling
 * lives in ./session.ts.
 */

export const LOGIN_TTL_MS = 15 * 60 * 1000;
export const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const FAMILY_SESSION_MS = 30 * 24 * 60 * 60 * 1000;
export const ADMIN_SESSION_MS = 12 * 60 * 60 * 1000;

export const normalizeEmail = (e: string) => e.trim().toLowerCase();
export const isEmail = (e: string) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(e) && e.length <= 254;

export type Access = "full" | "calendar" | "billing";
export const canSeeCalendar = (a: Access) => a === "full" || a === "calendar";
export const canSeeBilling = (a: Access) => a === "full" || a === "billing";

// ---------------------------------------------------------------------------
// Users

export async function findUserByEmail(db: DbOrTx, email: string) {
  const [u] = await db.select().from(users).where(eq(users.email, normalizeEmail(email)));
  return u ?? null;
}

async function ensureUser(db: DbOrTx, email: string, name: string | null, role: "admin" | "family") {
  const e = normalizeEmail(email);
  const existing = await findUserByEmail(db, e);
  if (existing) return existing;
  const [u] = await db.insert(users).values({ email: e, name, role }).onConflictDoNothing().returning();
  return u ?? (await findUserByEmail(db, e))!;
}

/** Creates (or promotes) an administrator. Used by scripts/create-admin.ts only. */
export async function createAdmin(db: DbOrTx, email: string, name: string) {
  const u = await ensureUser(db, email, name, "admin");
  if (u.role !== "admin") await db.update(users).set({ role: "admin" }).where(eq(users.id, u.id));
  return { ...u, role: "admin" as const };
}

/** Active memberships for a user (families not archived, access not revoked). */
export async function membershipsFor(db: DbOrTx, userId: string) {
  return db
    .select({ memberId: familyMembers.id, familyId: families.id, familyName: families.displayName, access: familyMembers.access, name: familyMembers.name })
    .from(familyMembers)
    .innerJoin(families, eq(families.id, familyMembers.familyId))
    .where(and(eq(familyMembers.userId, userId), isNull(familyMembers.revokedAt), isNull(families.archivedAt), sql`${familyMembers.access} <> 'none'`));
}

/**
 * First-run setup without a terminal: while no administrator exists, the address in
 * ADMIN_BOOTSTRAP_EMAIL (set by Ellie in Vercel) becomes the administrator when it
 * asks for a sign-in link. Once any administrator exists this does nothing, so the
 * variable can't be used to add a second one. MFA setup follows the first sign-in.
 */
export async function bootstrapAdmin(db: DbOrTx, email: string, env: NodeJS.ProcessEnv = process.env) {
  const wanted = normalizeEmail(env.ADMIN_BOOTSTRAP_EMAIL ?? "");
  if (!wanted || !isEmail(wanted) || normalizeEmail(email) !== wanted) return false;
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.role, "admin")).limit(1);
  if (existing) return false;
  const known = await findUserByEmail(db, wanted);
  if (known) return false; // a family's address never becomes an administrator this way
  await createAdmin(db, wanted, env.ADMIN_BOOTSTRAP_NAME?.trim() || "Ellie Coburn");
  return true;
}

// ---------------------------------------------------------------------------
// Email sign-in links

/**
 * Issues a sign-in token if the address belongs to someone with access. Returns null
 * otherwise; callers always show the same neutral message, so addresses can't be probed.
 */
export async function createLoginToken(db: DbOrTx, email: string, purpose: "portal" | "admin", now = new Date()) {
  const u = await findUserByEmail(db, email);
  if (!u || u.disabledAt) return null;
  if (purpose === "admin" && u.role !== "admin") return null;
  if (purpose === "portal" && (await membershipsFor(db, u.id)).length === 0) return null;
  const token = randomToken();
  await db.insert(loginTokens).values({ tokenHash: sha256(token), userId: u.id, purpose, expiresAt: new Date(now.getTime() + LOGIN_TTL_MS) });
  return { token, user: u };
}

/** Consumes a sign-in token exactly once. */
export async function consumeLoginToken(db: Db, token: string, now = new Date()) {
  return db.transaction(async (tx) => {
    const [row] = await tx
      .update(loginTokens)
      .set({ usedAt: now })
      .where(and(eq(loginTokens.tokenHash, sha256(token)), isNull(loginTokens.usedAt), gt(loginTokens.expiresAt, now)))
      .returning();
    if (!row) return null;
    const [u] = await tx.select().from(users).where(eq(users.id, row.userId));
    if (!u || u.disabledAt) return null;
    if (row.purpose === "admin" && u.role !== "admin") return null;
    if (row.purpose === "portal" && (await membershipsFor(tx, u.id)).length === 0) return null;
    await tx.update(users).set({ lastLoginAt: now }).where(eq(users.id, u.id));
    return { user: u, purpose: row.purpose };
  });
}

// ---------------------------------------------------------------------------
// Invitations

export async function createInvitation(db: DbOrTx, memberId: string, actor: string | null, now = new Date()) {
  const [m] = await db.select().from(familyMembers).where(eq(familyMembers.id, memberId));
  if (!m || !m.email) throw new Error("This person needs an email address before they can be invited.");
  if (m.access === "none") throw new Error("Choose an access level before inviting.");
  // Only the newest invitation works.
  await db.update(invitations).set({ revokedAt: now }).where(and(eq(invitations.memberId, memberId), isNull(invitations.usedAt), isNull(invitations.revokedAt)));
  const token = randomToken();
  await db.insert(invitations).values({ tokenHash: sha256(token), memberId, expiresAt: new Date(now.getTime() + INVITE_TTL_MS) });
  if (m.revokedAt) await db.update(familyMembers).set({ revokedAt: null }).where(eq(familyMembers.id, memberId));
  await audit(db, { actor, action: "invite", entity: "family_member", entityId: memberId, familyId: m.familyId });
  return { token, member: m };
}

export async function peekInvitation(db: DbOrTx, token: string, now = new Date()) {
  const [row] = await db
    .select({ memberId: invitations.memberId, name: familyMembers.name, familyName: families.displayName })
    .from(invitations)
    .innerJoin(familyMembers, eq(familyMembers.id, invitations.memberId))
    .innerJoin(families, eq(families.id, familyMembers.familyId))
    .where(and(eq(invitations.tokenHash, sha256(token)), isNull(invitations.usedAt), isNull(invitations.revokedAt), gt(invitations.expiresAt, now), isNull(families.archivedAt)));
  return row ?? null;
}

/** Accepts an invitation once: links (or creates) the user for the member's email. */
export async function acceptInvitation(db: Db, token: string, now = new Date()) {
  return db.transaction(async (tx) => {
    const [inv] = await tx
      .update(invitations)
      .set({ usedAt: now })
      .where(and(eq(invitations.tokenHash, sha256(token)), isNull(invitations.usedAt), isNull(invitations.revokedAt), gt(invitations.expiresAt, now)))
      .returning();
    if (!inv) return null;
    const [m] = await tx.select().from(familyMembers).where(eq(familyMembers.id, inv.memberId));
    if (!m || !m.email || m.revokedAt || m.access === "none") return null;
    const [fam] = await tx.select().from(families).where(eq(families.id, m.familyId));
    if (!fam || fam.archivedAt) return null;
    const u = await ensureUser(tx, m.email, m.name, "family");
    if (u.disabledAt) return null;
    await tx.update(familyMembers).set({ userId: u.id, acceptedAt: now }).where(eq(familyMembers.id, m.id));
    await tx.update(users).set({ lastLoginAt: now }).where(eq(users.id, u.id));
    await audit(tx, { actor: u.id, action: "accept_invitation", entity: "family_member", entityId: m.id, familyId: m.familyId });
    return { user: u, familyId: m.familyId };
  });
}

/** Revokes a member's access and ends their sessions if they belong to no other family. */
export async function revokeMember(db: Db, memberId: string, actor: string | null, now = new Date()) {
  await db.transaction(async (tx) => {
    const [m] = await tx.update(familyMembers).set({ revokedAt: now }).where(eq(familyMembers.id, memberId)).returning();
    if (!m) return;
    await tx.update(invitations).set({ revokedAt: now }).where(and(eq(invitations.memberId, memberId), isNull(invitations.usedAt)));
    if (m.userId && (await membershipsFor(tx, m.userId)).length === 0) {
      const [u] = await tx.select().from(users).where(eq(users.id, m.userId));
      if (u?.role !== "admin") await tx.delete(sessions).where(eq(sessions.userId, m.userId));
    }
    await audit(tx, { actor, action: "revoke_access", entity: "family_member", entityId: memberId, familyId: m.familyId });
  });
}

// ---------------------------------------------------------------------------
// Sessions

export async function createSession(db: DbOrTx, userId: string, role: "admin" | "family", now = new Date()) {
  const token = randomToken();
  const ttl = role === "admin" ? ADMIN_SESSION_MS : FAMILY_SESSION_MS;
  await db.insert(sessions).values({ tokenHash: sha256(token), userId, expiresAt: new Date(now.getTime() + ttl) });
  return { token, expiresAt: new Date(now.getTime() + ttl) };
}

export async function resolveSession(db: DbOrTx, token: string | undefined | null, now = new Date()) {
  if (!token || token.length > 200) return null;
  const hash = sha256(token);
  const [row] = await db
    .select({ s: sessions, u: users })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.tokenHash, hash), gt(sessions.expiresAt, now)));
  if (!row || row.u.disabledAt) return null;
  // Family sessions slide; administrator sessions keep their fixed 12-hour life.
  if (now.getTime() - row.s.lastSeenAt.getTime() > 60 * 60 * 1000) {
    const set: Partial<typeof sessions.$inferInsert> = { lastSeenAt: now };
    if (row.u.role === "family") set.expiresAt = new Date(now.getTime() + FAMILY_SESSION_MS);
    await db.update(sessions).set(set).where(eq(sessions.tokenHash, hash));
  }
  return { tokenHash: hash, user: row.u, mfaVerified: Boolean(row.s.mfaVerifiedAt) };
}

export async function deleteSession(db: DbOrTx, token: string) {
  await db.delete(sessions).where(eq(sessions.tokenHash, sha256(token)));
}

// ---------------------------------------------------------------------------
// Administrator MFA

export async function beginTotpEnrollment(db: DbOrTx, userId: string) {
  // Pressing "Begin Setup" again keeps the key already added to the phone, so its
  // codes still match. A new key only when none is pending (or it can't be read).
  const [u] = await db.select().from(users).where(eq(users.id, userId));
  if (u?.totpSecretEnc && !u.totpEnabledAt) {
    try {
      return decrypt(u.totpSecretEnc);
    } catch {
      // unreadable (AUTH_SECRET changed): start again below
    }
  }
  const secret = newTotpSecret();
  await db.update(users).set({ totpSecretEnc: encrypt(secret), totpEnabledAt: null }).where(eq(users.id, userId));
  return secret;
}

/** Confirms enrollment with a first code and returns one-time recovery codes. */
export async function confirmTotpEnrollment(db: DbOrTx, userId: string, tokenHash: string, code: string, now = new Date()) {
  const [u] = await db.select().from(users).where(eq(users.id, userId));
  if (!u?.totpSecretEnc || u.totpEnabledAt) return null;
  const step = verifyTotp(decrypt(u.totpSecretEnc), code, now.getTime());
  if (step == null) return null;
  const codes = newRecoveryCodes();
  await db.update(users).set({ totpEnabledAt: now, totpLastStep: step, recoveryCodeHashes: codes.map((c) => sha256(c)) }).where(eq(users.id, userId));
  await db.update(sessions).set({ mfaVerifiedAt: now }).where(eq(sessions.tokenHash, tokenHash));
  await audit(db, { actor: userId, action: "mfa_enrolled", entity: "user", entityId: userId });
  return codes;
}

export async function verifyMfa(db: DbOrTx, userId: string, tokenHash: string, code: string, now = new Date()) {
  const [u] = await db.select().from(users).where(eq(users.id, userId));
  if (!u?.totpSecretEnc || !u.totpEnabledAt) return false;
  const clean = code.trim().toUpperCase();
  let ok = false;
  const step = verifyTotp(decrypt(u.totpSecretEnc), clean, now.getTime());
  if (step != null && step > (u.totpLastStep ?? -1)) {
    ok = true;
    await db.update(users).set({ totpLastStep: step }).where(eq(users.id, userId));
  } else if (/^[0-9A-F]{5}-[0-9A-F]{5}$/.test(clean)) {
    const h = sha256(clean);
    if (u.recoveryCodeHashes.includes(h)) {
      ok = true;
      await db.update(users).set({ recoveryCodeHashes: u.recoveryCodeHashes.filter((x) => x !== h) }).where(eq(users.id, userId));
      await audit(db, { actor: userId, action: "mfa_recovery_code_used", entity: "user", entityId: userId });
    }
  }
  if (ok) await db.update(sessions).set({ mfaVerifiedAt: now }).where(eq(sessions.tokenHash, tokenHash));
  return ok;
}
