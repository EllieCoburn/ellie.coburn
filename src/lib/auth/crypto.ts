import "server-only";
import { createCipheriv, createDecipheriv, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Secrets come from the environment and never reach the browser:
 * - PORTAL_SESSION_SECRET: at least 32 characters. Keys the hashes of sign-in links,
 *   session tokens and recovery codes, so a database copy alone can't be used to sign in.
 * - MFA_ENCRYPTION_KEY: 32 random bytes, base64. Encrypts admin authenticator secrets.
 */

export class AuthNotConfigured extends Error {}

function sessionSecret() {
  const s = process.env.PORTAL_SESSION_SECRET?.trim();
  if (!s || s.length < 32) throw new AuthNotConfigured("PORTAL_SESSION_SECRET must be set (32+ characters)");
  return s;
}

export function authConfigured() {
  try {
    sessionSecret();
    return true;
  } catch {
    return false;
  }
}

/** A URL-safe random token with 256 bits of entropy. */
export function randomToken() {
  return randomBytes(32).toString("base64url");
}

/** Keyed hash for storing tokens. */
export function hashToken(token: string, purpose = "token") {
  return createHmac("sha256", sessionSecret()).update(`${purpose}:${token}`).digest("base64url");
}

export function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function mfaKey() {
  const raw = process.env.MFA_ENCRYPTION_KEY?.trim();
  const key = raw ? Buffer.from(raw, "base64") : null;
  if (!key || key.length !== 32) throw new AuthNotConfigured("MFA_ENCRYPTION_KEY must be 32 bytes, base64-encoded");
  return key;
}

/** AES-256-GCM. Output: iv.tag.ciphertext, each base64url. */
export function encryptSecret(plain: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", mfaKey(), iv);
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map((b) => b.toString("base64url")).join(".");
}

export function decryptSecret(sealed: string) {
  const [iv, tag, data] = sealed.split(".").map((s) => Buffer.from(s, "base64url"));
  const decipher = createDecipheriv("aes-256-gcm", mfaKey(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
}
