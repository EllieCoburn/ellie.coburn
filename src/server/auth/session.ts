import "server-only";
import { cookies, headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { getDb, isDatabaseConfigured } from "../db";
import { canSeeBilling, canSeeCalendar, deleteSession, membershipsFor, resolveSession, type Access } from "./core";

/**
 * Cookies: the family session is scoped to /portal and the administrator session to
 * /admin, so neither is ever sent to the other area (or to the public site). Both are
 * httpOnly, SameSite=Lax and Secure in production. Server Actions add Next's own
 * Origin check, which covers CSRF for every form in both areas.
 */
export const FAMILY_COOKIE = "ec_portal";
export const ADMIN_COOKIE = "ec_admin";
export const FAMILY_CHOICE_COOKIE = "ec_family";

const secure = () => process.env.NODE_ENV === "production";

export async function setSessionCookie(kind: "family" | "admin", token: string, expires: Date) {
  (await cookies()).set(kind === "admin" ? ADMIN_COOKIE : FAMILY_COOKIE, token, {
    httpOnly: true,
    secure: secure(),
    sameSite: "lax",
    path: kind === "admin" ? "/admin" : "/portal",
    expires,
  });
}

export async function clearSession(kind: "family" | "admin") {
  const jar = await cookies();
  const name = kind === "admin" ? ADMIN_COOKIE : FAMILY_COOKIE;
  const token = jar.get(name)?.value;
  if (token && isDatabaseConfigured()) await deleteSession(getDb(), token);
  jar.set(name, "", { httpOnly: true, secure: secure(), sameSite: "lax", path: kind === "admin" ? "/admin" : "/portal", maxAge: 0 });
}

export async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for") || "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
}

// ---------------------------------------------------------------------------
// Family portal

export interface PortalContext {
  userId: string;
  userName: string | null;
  email: string;
  familyId: string;
  familyName: string;
  memberId: string;
  access: Access;
  families: { familyId: string; familyName: string }[];
}

export async function getPortalContext(): Promise<PortalContext | null> {
  // Without a database (the public site deployed before the portal is set up), nobody is signed in.
  if (!isDatabaseConfigured()) return null;
  const jar = await cookies();
  const db = getDb();
  const s = await resolveSession(db, jar.get(FAMILY_COOKIE)?.value);
  if (!s) return null;
  const memberships = await membershipsFor(db, s.user.id);
  if (!memberships.length) return null;
  const chosen = jar.get(FAMILY_CHOICE_COOKIE)?.value;
  const m = memberships.find((x) => x.familyId === chosen) ?? memberships[0];
  return {
    userId: s.user.id,
    userName: m.name || s.user.name,
    email: s.user.email,
    familyId: m.familyId,
    familyName: m.familyName,
    memberId: m.memberId,
    access: m.access as Access,
    families: memberships.map((x) => ({ familyId: x.familyId, familyName: x.familyName })),
  };
}

/** Every portal page and action calls this. Missing access → 404, so nothing is revealed. */
export async function requirePortal(need?: "calendar" | "billing"): Promise<PortalContext> {
  const ctx = await getPortalContext();
  if (!ctx) redirect("/portal/login");
  if (need === "calendar" && !canSeeCalendar(ctx.access)) notFound();
  if (need === "billing" && !canSeeBilling(ctx.access)) notFound();
  return ctx;
}

// ---------------------------------------------------------------------------
// Administration

export interface AdminContext {
  userId: string;
  email: string;
  name: string | null;
  tokenHash: string;
}

export async function getAdminSession() {
  if (!isDatabaseConfigured()) return null;
  const s = await resolveSession(getDb(), (await cookies()).get(ADMIN_COOKIE)?.value);
  if (!s || s.user.role !== "admin") return null;
  return s;
}

/**
 * Two-step verification for the administrator is off unless ADMIN_MFA=required
 * (Ellie, 2026-12-28: "remove MFA"). Sign-in is then by the emailed link alone.
 */
export function adminMfaRequired(env: NodeJS.ProcessEnv = process.env) {
  return /^\s*required\s*$/i.test(env.ADMIN_MFA ?? "");
}

/** For file downloads: the administrator, or null (the route answers 404 rather than redirecting). */
export async function adminOrNull(): Promise<AdminContext | null> {
  const s = await getAdminSession();
  if (!s || (adminMfaRequired() && (!s.user.totpEnabledAt || !s.mfaVerified))) return null;
  return { userId: s.user.id, email: s.user.email, name: s.user.name, tokenHash: s.tokenHash };
}

/** Every admin page and action calls this: a signed-in administrator who has passed MFA. */
export async function requireAdmin(): Promise<AdminContext> {
  const s = await getAdminSession();
  if (!s) redirect("/admin/login");
  if (adminMfaRequired()) {
    if (!s.user.totpEnabledAt) redirect("/admin/mfa/setup");
    if (!s.mfaVerified) redirect("/admin/mfa");
  }
  return { userId: s.user.id, email: s.user.email, name: s.user.name, tokenHash: s.tokenHash };
}
