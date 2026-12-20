"use server";

import { redirect } from "next/navigation";
import { site } from "@/content/site";
import { getDb } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { completeFamilyLink, requestFamilyLink, revokeSession } from "@/lib/auth/service";
import { clearSessionCookie, clientIp, portalConfigured, requireFamily, sessionToken, setSessionCookie } from "@/lib/auth/next";
import { portalEmailConfig, sendSignInLink } from "@/lib/portal/mail";
import { BillingError, isUuid } from "@/lib/portal/billing";
import { startCheckout } from "@/lib/payments/checkout";
import { getStripe, LiveModeRefused, StripeNotConfigured } from "@/lib/payments/stripe";

/**
 * Family portal actions. Server actions check the request's origin (Next.js), and each
 * one checks the session itself. The response to a sign-in request is the same whether
 * or not the address belongs to a family, so the form can't be used to find clients.
 */

export async function requestSignIn(formData: FormData) {
  if (!portalConfigured()) redirect("/portal/unavailable");
  const email = String(formData.get("email") ?? "").slice(0, 254);
  const ip = await clientIp();
  if (!rateLimit(`portal-signin:${ip}`, 5).ok || !rateLimit(`portal-signin:${email.trim().toLowerCase()}`, 3).ok) {
    redirect("/portal/sign-in?error=rate_limited");
  }
  // Unconfigured email is reported to everyone alike; a failed delivery is only logged,
  // so the response never depends on whether the address belongs to a family.
  if (!portalEmailConfig() && process.env.NODE_ENV === "production") redirect("/portal/sign-in?error=unavailable");
  try {
    const db = await getDb();
    const link = await db.tx((q) => requestFamilyLink(q, email));
    if (link) await sendSignInLink(link.member.email, `${site.url}/portal/sign-in/confirm?token=${encodeURIComponent(link.token)}`);
  } catch {
    console.error("[portal] sign-in link not sent");
  }
  redirect("/portal/sign-in?sent=1");
}

/** The link in the email opens a page with a button, so link scanners can't use it up. */
export async function confirmSignIn(formData: FormData) {
  if (!portalConfigured()) redirect("/portal/unavailable");
  const token = String(formData.get("token") ?? "");
  const ip = await clientIp();
  if (!rateLimit(`portal-confirm:${ip}`, 10).ok) redirect("/portal/sign-in?error=rate_limited");
  const db = await getDb();
  const session = await db.tx((q) => completeFamilyLink(q, token));
  if (!session) redirect("/portal/sign-in?error=expired");
  await setSessionCookie("family", session);
  redirect("/portal");
}

export async function signOut() {
  const token = await sessionToken("family");
  if (token && portalConfigured()) await revokeSession(await getDb(), token);
  await clearSessionCookie("family");
  redirect("/portal/sign-in?signed_out=1");
}

/** Sends the family to Stripe Checkout for one of their own open invoices. */
export async function payInvoice(formData: FormData) {
  const family = await requireFamily();
  const invoiceId = String(formData.get("invoice") ?? "");
  if (!isUuid(invoiceId)) redirect("/portal/invoices");
  if (!rateLimit(`portal-pay:${family.memberId}`, 10).ok) redirect(`/portal/invoices/${invoiceId}?error=rate_limited`);
  let url: string;
  try {
    url = await startCheckout(await getDb(), getStripe(), { familyId: family.familyId, email: family.email, invoiceId, siteUrl: site.url });
  } catch (error) {
    const code =
      error instanceof BillingError
        ? error.code
        : error instanceof StripeNotConfigured || error instanceof LiveModeRefused
          ? "payments_unavailable"
          : "payment_start_failed";
    if (!(error instanceof BillingError)) console.error(`[portal] checkout not started: ${code}`);
    redirect(`/portal/invoices/${invoiceId}?error=${code}`);
  }
  redirect(url);
}
