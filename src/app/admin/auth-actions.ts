"use server";

import { redirect } from "next/navigation";
import { getDb, isDatabaseConfigured } from "@/server/db";
import { beginTotpEnrollment, bootstrapAdmin, confirmTotpEnrollment, consumeLoginToken, createLoginToken, createSession, isEmail, normalizeEmail, verifyMfa } from "@/server/auth/core";
import { adminMfaRequired, clearSession, clientIp, getAdminSession, setSessionCookie } from "@/server/auth/session";
import { sha256 } from "@/server/auth/crypto";
import { hitLimit } from "@/server/rate-limit";
import { sendEmail } from "@/server/email/deliver";
import { loginEmail } from "@/server/email/templates";
import { portalUrl } from "@/server/settings";
import { audit } from "@/server/audit";
import { ensureSchema, errorRef } from "@/server/db/ensure-schema";

export async function requestAdminLink(form: FormData) {
  if (!isDatabaseConfigured()) redirect("/admin/login?error=unavailable");
  const email = normalizeEmail(String(form.get("email") ?? ""));
  if (!isEmail(email)) redirect("/admin/login?error=email");
  let failed = "";
  let limited = false;
  for (let attempt = 0; attempt < 2; attempt++) {
  try {
    if (attempt > 0) await ensureSchema(process.env, { force: true });
    const db = getDb();
    const okIp = await hitLimit(db, `admin-login:ip:${sha256(await clientIp())}`, 10, 15 * 60);
    const okEmail = await hitLimit(db, `admin-login:email:${sha256(email)}`, 5, 15 * 60);
    limited = !(okIp && okEmail);
    if (okIp && okEmail) {
      if (await bootstrapAdmin(db, email)) await audit(db, { actor: null, action: "admin_bootstrap", entity: "user", entityId: null });
      const t = await createLoginToken(db, email, "admin");
      if (t) {
        const url = portalUrl(`/admin/verify?token=${encodeURIComponent(t.token)}`);
        await sendEmail(db, { dedupeKey: `admin-login:${sha256(t.token)}`, template: "admin_login", to: email, ...loginEmail({ name: t.user.name, url, admin: true }), devLink: url });
      }
    }
    failed = "";
    break;
  } catch (e) {
    // The error's code only: never the address or connection details.
    failed = errorRef(e);
    console.error("[admin] sign-in link request failed:", failed);
    if (failed !== "42P01") break; // tables missing: create them and try once more
  }
  }
  redirect(failed ? `/admin/login?error=unavailable&ref=${failed}` : limited ? "/admin/login?error=limited" : "/admin/login?sent=1");
}

export async function verifyAdminLink(form: FormData) {
  const db = getDb();
  if (!(await hitLimit(db, `admin-verify:${sha256(await clientIp())}`, 20, 15 * 60))) redirect("/admin/login?error=expired");
  const r = await consumeLoginToken(db, String(form.get("token") ?? ""));
  if (!r || r.purpose !== "admin") redirect("/admin/login?error=expired");
  const s = await createSession(db, r.user.id, "admin");
  await setSessionCookie("admin", s.token, s.expiresAt);
  await audit(db, { actor: r.user.id, action: "admin_sign_in", entity: "user", entityId: r.user.id });
  if (!adminMfaRequired()) redirect("/admin");
  redirect(r.user.totpEnabledAt ? "/admin/mfa" : "/admin/mfa/setup");
}

export async function startTotpSetup() {
  const s = await getAdminSession();
  if (!s) redirect("/admin/login");
  if (s.user.totpEnabledAt) redirect("/admin");
  let ref = "";
  try {
    await beginTotpEnrollment(getDb(), s.user.id);
  } catch (e) {
    ref = errorRef(e);
    console.error("[admin] verification setup failed:", ref);
  }
  redirect(ref ? `/admin/mfa/setup?error=${ref}` : "/admin/mfa/setup?step=scan");
}

export async function confirmTotpSetup(form: FormData) {
  const s = await getAdminSession();
  if (!s) redirect("/admin/login");
  const db = getDb();
  if (!(await hitLimit(db, `mfa:${s.user.id}`, 10, 15 * 60))) redirect("/admin/mfa/setup?step=scan&error=1");
  let codes: string[] | null = null;
  let ref = "";
  try {
    codes = await confirmTotpEnrollment(db, s.user.id, s.tokenHash, String(form.get("code") ?? "").replace(/\s/g, ""));
  } catch (e) {
    ref = errorRef(e);
    console.error("[admin] verification confirm failed:", ref);
  }
  if (ref) redirect(`/admin/mfa/setup?step=scan&error=${ref === "1" ? "unknown" : ref}`);
  if (!codes) redirect("/admin/mfa/setup?step=scan&error=1");
  // Shown once, on the next page only; the hashes are all that's stored.
  const { cookies } = await import("next/headers");
  (await cookies()).set("ec_codes", codes.join(","), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/admin/mfa/setup", maxAge: 300 });
  redirect("/admin/mfa/setup?step=codes");
}

export async function submitMfa(form: FormData) {
  const s = await getAdminSession();
  if (!s) redirect("/admin/login");
  const db = getDb();
  if (!(await hitLimit(db, `mfa:${s.user.id}`, 10, 15 * 60))) redirect("/admin/mfa?error=locked");
  const ok = await verifyMfa(db, s.user.id, s.tokenHash, String(form.get("code") ?? "").replace(/\s/g, ""));
  if (!ok) redirect("/admin/mfa?error=1");
  redirect("/admin");
}

export async function signOutAdmin() {
  await clearSession("admin");
  redirect("/admin/login?signedout=1");
}
