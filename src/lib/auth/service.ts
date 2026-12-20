import "server-only";
import type { Queryable } from "@/lib/db";
import { getMemberByEmail, normalizeEmail, EMAIL_RE } from "@/lib/portal/records";
import { decryptSecret, encryptSecret, hashToken, randomToken } from "./crypto";
import { generateRecoveryCodes, generateTotpSecret, verifyTotp } from "./totp";

/**
 * Sign-in for families (invitation-only, passwordless) and for Ellie (email link plus
 * an authenticator code). No Next.js imports here, so all of it is unit-tested.
 */

export const LINK_TTL = { family_sign_in: 15 * 60, invitation: 7 * 24 * 60 * 60, admin_sign_in: 15 * 60 } as const;
export const SESSION_TTL = { family: 14 * 24 * 60 * 60, admin: 8 * 60 * 60 } as const;

type Purpose = keyof typeof LINK_TTL;

export function adminEmails(env: NodeJS.ProcessEnv = process.env) {
  return (env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => normalizeEmail(e))
    .filter((e) => EMAIL_RE.test(e));
}

export const isAdminEmail = (email: string) => adminEmails().includes(normalizeEmail(email));

// One-time links ------------------------------------------------------------------

async function issueLink(q: Queryable, purpose: Purpose, who: { memberId?: string; adminEmail?: string }) {
  const token = randomToken();
  await q.query(
    `INSERT INTO auth_tokens (token_hash, purpose, member_id, admin_email, expires_at)
     VALUES ($1, $2, $3, $4, now() + make_interval(secs => $5))`,
    [hashToken(token, "link"), purpose, who.memberId ?? null, who.adminEmail ?? null, LINK_TTL[purpose]],
  );
  return token;
}

/** Marks a link used and returns it, or null if unknown, used, expired or for another purpose. */
async function consumeLink(q: Queryable, token: string, purposes: Purpose[]) {
  if (!token || token.length > 100) return null;
  const [row] = await q.query<{ purpose: Purpose; member_id: string | null; admin_email: string | null }>(
    `UPDATE auth_tokens SET used_at = now()
     WHERE token_hash = $1 AND used_at IS NULL AND expires_at > now() AND purpose = ANY($2)
     RETURNING purpose, member_id, admin_email`,
    [hashToken(token, "link"), purposes],
  );
  return row ?? null;
}

// Sessions ---------------------------------------------------------------------------

export interface FamilySession {
  kind: "family";
  memberId: string;
  familyId: string;
  name: string;
  email: string;
  familyName: string;
}

export interface AdminSession {
  kind: "admin";
  adminId: string;
  email: string;
  mfaVerified: boolean;
  mfaEnrolled: boolean;
}

async function createSession(q: Queryable, s: { kind: "family"; memberId: string; familyId: string } | { kind: "admin"; adminId: string }) {
  const token = randomToken();
  await q.query(
    `INSERT INTO user_sessions (token_hash, kind, member_id, family_id, admin_id, expires_at)
     VALUES ($1, $2, $3, $4, $5, now() + make_interval(secs => $6))`,
    [
      hashToken(token, "session"),
      s.kind,
      s.kind === "family" ? s.memberId : null,
      s.kind === "family" ? s.familyId : null,
      s.kind === "admin" ? s.adminId : null,
      SESSION_TTL[s.kind],
    ],
  );
  return token;
}

export async function readFamilySession(q: Queryable, token: string | undefined): Promise<FamilySession | null> {
  if (!token || token.length > 100) return null;
  const [row] = await q.query<{ member_id: string; family_id: string; name: string; email: string; display_name: string }>(
    `SELECT s.member_id, s.family_id, m.name, m.email, f.display_name
     FROM user_sessions s
     JOIN family_members m ON m.id = s.member_id AND m.family_id = s.family_id
     JOIN families f ON f.id = s.family_id
     WHERE s.token_hash = $1 AND s.kind = 'family' AND s.revoked_at IS NULL AND s.expires_at > now()
       AND m.status = 'active' AND f.archived_at IS NULL`,
    [hashToken(token, "session")],
  );
  return row ? { kind: "family", memberId: row.member_id, familyId: row.family_id, name: row.name, email: row.email, familyName: row.display_name } : null;
}

export async function readAdminSession(q: Queryable, token: string | undefined): Promise<AdminSession | null> {
  if (!token || token.length > 100) return null;
  const [row] = await q.query<{ admin_id: string; email: string; mfa_verified_at: Date | null; mfa_enabled_at: Date | null }>(
    `SELECT s.admin_id, a.email, s.mfa_verified_at, a.mfa_enabled_at
     FROM user_sessions s JOIN admins a ON a.id = s.admin_id
     WHERE s.token_hash = $1 AND s.kind = 'admin' AND s.revoked_at IS NULL AND s.expires_at > now()`,
    [hashToken(token, "session")],
  );
  // An address removed from ADMIN_EMAILS loses access immediately.
  if (!row || !isAdminEmail(row.email)) return null;
  return { kind: "admin", adminId: row.admin_id, email: row.email, mfaVerified: Boolean(row.mfa_verified_at), mfaEnrolled: Boolean(row.mfa_enabled_at) };
}

export async function revokeSession(q: Queryable, token: string | undefined) {
  if (!token) return;
  await q.query("UPDATE user_sessions SET revoked_at = now() WHERE token_hash = $1", [hashToken(token, "session")]);
}

// Families ---------------------------------------------------------------------------

/**
 * Issues a sign-in link for an invited or active member. Returns null for anyone else,
 * and the caller responds identically either way.
 */
export async function requestFamilyLink(q: Queryable, email: string) {
  const e = normalizeEmail(email);
  if (!EMAIL_RE.test(e)) return null;
  const member = await getMemberByEmail(q, e);
  if (!member || member.status === "revoked") return null;
  const family = await q.query("SELECT 1 FROM families WHERE id = $1 AND archived_at IS NULL", [member.family_id]);
  if (!family.length) return null;
  return { token: await issueLink(q, "family_sign_in", { memberId: member.id }), member };
}

export async function issueInvitation(q: Queryable, memberId: string) {
  return issueLink(q, "invitation", { memberId });
}

/** Exchanges a family link (sign-in or invitation) for a session token. */
export async function completeFamilyLink(q: Queryable, token: string) {
  const link = await consumeLink(q, token, ["family_sign_in", "invitation"]);
  if (!link?.member_id) return null;
  const [member] = await q.query<{ id: string; family_id: string }>(
    `UPDATE family_members SET status = 'active', accepted_at = coalesce(accepted_at, now())
     WHERE id = $1 AND status <> 'revoked' RETURNING id, family_id`,
    [link.member_id],
  );
  if (!member) return null;
  return createSession(q, { kind: "family", memberId: member.id, familyId: member.family_id });
}

// Admin ------------------------------------------------------------------------------

export async function requestAdminLink(q: Queryable, email: string) {
  const e = normalizeEmail(email);
  if (!isAdminEmail(e)) return null;
  return issueLink(q, "admin_sign_in", { adminEmail: e });
}

/** Exchanges an admin link for a session that still needs the authenticator code. */
export async function completeAdminLink(q: Queryable, token: string) {
  const link = await consumeLink(q, token, ["admin_sign_in"]);
  if (!link?.admin_email || !isAdminEmail(link.admin_email)) return null;
  const [admin] = await q.query<{ id: string }>(
    "INSERT INTO admins (email) VALUES ($1) ON CONFLICT (email) DO UPDATE SET email = EXCLUDED.email RETURNING id",
    [link.admin_email],
  );
  return createSession(q, { kind: "admin", adminId: admin.id });
}

/**
 * Starts authenticator enrollment: stores a new secret (not yet enabled) and returns it
 * for the setup screen. Only possible before MFA is enabled.
 */
export async function beginMfaEnrollment(q: Queryable, adminId: string) {
  const [admin] = await q.query<{ mfa_enabled_at: Date | null; mfa_secret_enc: string | null }>(
    "SELECT mfa_enabled_at, mfa_secret_enc FROM admins WHERE id = $1 FOR UPDATE",
    [adminId],
  );
  if (!admin || admin.mfa_enabled_at) return null;
  if (admin.mfa_secret_enc) return decryptSecret(admin.mfa_secret_enc);
  const secret = generateTotpSecret();
  await q.query("UPDATE admins SET mfa_secret_enc = $2 WHERE id = $1", [adminId, encryptSecret(secret)]);
  return secret;
}

/**
 * Checks an authenticator or recovery code. On success marks this session verified
 * (and, the first time, enables MFA). Returns false for any wrong or reused code.
 */
export async function verifyAdminCode(q: Queryable, adminId: string, sessionToken: string, code: string, now = Date.now()) {
  const [admin] = await q.query<{ mfa_secret_enc: string | null; mfa_enabled_at: Date | null; mfa_last_step: string | null }>(
    "SELECT mfa_secret_enc, mfa_enabled_at, mfa_last_step FROM admins WHERE id = $1 FOR UPDATE",
    [adminId],
  );
  if (!admin?.mfa_secret_enc) return false;
  const clean = code.trim().toLowerCase();

  let ok = false;
  const step = verifyTotp(decryptSecret(admin.mfa_secret_enc), clean, now, admin.mfa_last_step === null ? null : Number(admin.mfa_last_step));
  if (step !== null) {
    await q.query("UPDATE admins SET mfa_last_step = $2, mfa_enabled_at = coalesce(mfa_enabled_at, now()) WHERE id = $1", [adminId, step]);
    ok = true;
  } else if (admin.mfa_enabled_at && /^[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}$/.test(clean)) {
    const used = await q.query(
      "UPDATE admin_recovery_codes SET used_at = now() WHERE admin_id = $1 AND code_hash = $2 AND used_at IS NULL RETURNING id",
      [adminId, hashToken(clean, "recovery")],
    );
    ok = used.length > 0;
  }
  if (ok) {
    await q.query("UPDATE user_sessions SET mfa_verified_at = now() WHERE token_hash = $1 AND admin_id = $2", [hashToken(sessionToken, "session"), adminId]);
  }
  return ok;
}

/** Replaces the admin's recovery codes and returns the new ones (shown once). */
export async function replaceRecoveryCodes(q: Queryable, adminId: string) {
  const codes = generateRecoveryCodes();
  await q.query("DELETE FROM admin_recovery_codes WHERE admin_id = $1", [adminId]);
  for (const c of codes) {
    await q.query("INSERT INTO admin_recovery_codes (admin_id, code_hash) VALUES ($1, $2)", [adminId, hashToken(c, "recovery")]);
  }
  return codes;
}

export async function recoveryCodesRemaining(q: Queryable, adminId: string) {
  const [row] = await q.query<{ n: number }>("SELECT count(*)::int AS n FROM admin_recovery_codes WHERE admin_id = $1 AND used_at IS NULL", [adminId]);
  return row.n;
}
