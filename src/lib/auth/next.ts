import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { databaseConfigured, getDb } from "@/lib/db";
import { authConfigured } from "./crypto";
import { readAdminSession, readFamilySession, SESSION_TTL, type AdminSession, type FamilySession } from "./service";

/**
 * Session cookies and page guards. Every portal and admin page and every server action
 * calls requireFamily() or requireAdmin() itself; nothing relies on a layout or proxy
 * alone.
 */

const secure = process.env.NODE_ENV === "production";
export const FAMILY_COOKIE = secure ? "__Host-ec_portal" : "ec_portal";
export const ADMIN_COOKIE = secure ? "__Host-ec_admin" : "ec_admin";

export async function setSessionCookie(kind: "family" | "admin", token: string) {
  (await cookies()).set(kind === "family" ? FAMILY_COOKIE : ADMIN_COOKIE, token, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL[kind],
  });
}

export async function clearSessionCookie(kind: "family" | "admin") {
  (await cookies()).delete(kind === "family" ? FAMILY_COOKIE : ADMIN_COOKIE);
}

export async function sessionToken(kind: "family" | "admin") {
  return (await cookies()).get(kind === "family" ? FAMILY_COOKIE : ADMIN_COOKIE)?.value;
}

/** The portal needs its database and session secret; without them it says so plainly. */
export function portalConfigured() {
  return databaseConfigured() && authConfigured();
}

export async function currentFamily(): Promise<FamilySession | null> {
  if (!portalConfigured()) redirect("/portal/unavailable");
  const token = await sessionToken("family");
  if (!token) return null;
  return readFamilySession(await getDb(), token);
}

export async function requireFamily(): Promise<FamilySession> {
  const s = await currentFamily();
  if (!s) redirect("/portal/sign-in");
  return s;
}

export async function currentAdmin(): Promise<AdminSession | null> {
  if (!portalConfigured()) redirect("/portal/unavailable");
  const token = await sessionToken("admin");
  if (!token) return null;
  return readAdminSession(await getDb(), token);
}

/** A fully signed-in admin: email link and authenticator code. */
export async function requireAdmin(): Promise<AdminSession> {
  const s = await currentAdmin();
  if (!s) redirect("/admin/sign-in");
  if (!s.mfaVerified) redirect("/admin/verify");
  return s;
}

export async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for") || "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
}
