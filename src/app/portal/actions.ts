"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb, isDatabaseConfigured } from "@/server/db";
import { acceptInvitation, consumeLoginToken, createLoginToken, createSession, isEmail, normalizeEmail } from "@/server/auth/core";
import { clearSession, clientIp, FAMILY_CHOICE_COOKIE, requirePortal, setSessionCookie } from "@/server/auth/session";
import { sha256 } from "@/server/auth/crypto";
import { hitLimit } from "@/server/rate-limit";
import { sendEmail } from "@/server/email/deliver";
import { loginEmail } from "@/server/email/templates";
import { portalUrl } from "@/server/settings";
import { startCheckout, CheckoutError, stripeConfigured } from "@/server/billing/stripe";
import { isUuid } from "@/server/portal/data";

/** Always the same answer, so the form can't be used to discover who has access. */
export async function requestPortalLink(form: FormData) {
  if (!isDatabaseConfigured()) redirect("/portal/login?error=unavailable");
  const email = normalizeEmail(String(form.get("email") ?? ""));
  if (!isEmail(email)) redirect("/portal/login?error=email");
  const db = getDb();
  const ip = await clientIp();
  const okIp = await hitLimit(db, `portal-login:ip:${sha256(ip)}`, 10, 15 * 60);
  const okEmail = await hitLimit(db, `portal-login:email:${sha256(email)}`, 3, 15 * 60);
  if (okIp && okEmail) {
    const t = await createLoginToken(db, email, "portal");
    if (t) {
      const url = portalUrl(`/portal/verify?token=${encodeURIComponent(t.token)}`);
      const m = loginEmail({ name: t.user.name, url });
      await sendEmail(db, { dedupeKey: `login:${sha256(t.token)}`, template: "login", to: email, ...m, devLink: url });
    }
  }
  redirect("/portal/login?sent=1");
}

export async function verifyPortalLink(form: FormData) {
  const token = String(form.get("token") ?? "");
  const db = getDb();
  if (!(await hitLimit(db, `portal-verify:${sha256(await clientIp())}`, 20, 15 * 60))) redirect("/portal/login?error=expired");
  const r = await consumeLoginToken(db, token);
  if (!r || r.purpose !== "portal") redirect("/portal/login?error=expired");
  const s = await createSession(db, r.user.id, "family");
  await setSessionCookie("family", s.token, s.expiresAt);
  redirect("/portal");
}

export async function acceptPortalInvitation(form: FormData) {
  const token = String(form.get("token") ?? "");
  const db = getDb();
  if (!(await hitLimit(db, `portal-invite:${sha256(await clientIp())}`, 20, 15 * 60))) redirect("/portal/login?error=invite");
  const r = await acceptInvitation(db, token);
  if (!r) redirect("/portal/login?error=invite");
  const s = await createSession(db, r.user.id, "family");
  await setSessionCookie("family", s.token, s.expiresAt);
  (await cookies()).set(FAMILY_CHOICE_COOKIE, r.familyId, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/portal", maxAge: 60 * 60 * 24 * 365 });
  redirect("/portal");
}

export async function signOutPortal() {
  await clearSession("family");
  redirect("/portal/login?signedout=1");
}

export async function switchFamily(form: FormData) {
  const ctx = await requirePortal();
  const id = String(form.get("familyId") ?? "");
  if (ctx.families.some((f) => f.familyId === id)) {
    (await cookies()).set(FAMILY_CHOICE_COOKIE, id, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/portal", maxAge: 60 * 60 * 24 * 365 });
  }
  redirect("/portal");
}

/**
 * Starts an online payment. The amount is computed on the server from the invoice;
 * nothing from the browser but the invoice id is used, and the invoice must belong
 * to the signed-in adult's family with billing access.
 */
export async function payInvoice(form: FormData) {
  const ctx = await requirePortal("billing");
  const id = String(form.get("invoiceId") ?? "");
  if (!isUuid(id)) redirect("/portal/invoices");
  if (!stripeConfigured()) redirect(`/portal/invoices/${id}?pay=unavailable`);
  const db = getDb();
  if (!(await hitLimit(db, `pay:${ctx.userId}`, 10, 10 * 60))) redirect(`/portal/invoices/${id}?pay=busy`);
  let url: string;
  try {
    url = await startCheckout(db, { familyId: ctx.familyId, invoiceId: id, userId: ctx.userId, email: ctx.email });
  } catch (e) {
    const code = e instanceof CheckoutError && /already being prepared/.test(e.message) ? "busy" : "error";
    redirect(`/portal/invoices/${id}?pay=${code}`);
  }
  redirect(url);
}
