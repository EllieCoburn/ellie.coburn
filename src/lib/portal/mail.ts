import "server-only";
import { site } from "@/content/site";
import { sendEmail, type EmailConfig } from "@/lib/email";
import { formatCents } from "./money";

/**
 * Portal email: invitations, sign-in links and payment receipts, through the existing
 * Resend setup. The sender is PORTAL_FROM_EMAIL, or INQUIRY_FROM_EMAIL when unset.
 *
 * Without Resend configured, development prints the link in the terminal (never the
 * address) so the portal can be tried locally; production refuses to pretend a message
 * was sent.
 */

export function portalEmailConfig(env: NodeJS.ProcessEnv = process.env): EmailConfig | null {
  const apiKey = env.RESEND_API_KEY?.trim();
  const from = (env.PORTAL_FROM_EMAIL || env.INQUIRY_FROM_EMAIL)?.trim();
  if (!apiKey || !from) return null;
  return { apiKey, from, to: "", sendAcknowledgment: false };
}

export class MailUnavailable extends Error {}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const headerSafe = (s: string) => s.replace(/[\r\n]+/g, " ").slice(0, 80);

interface Message {
  subject: string;
  paragraphs: string[];
  link?: { href: string; label: string };
  note?: string;
}

function render(m: Message) {
  const signoff = ["Warmly,", site.signature, site.descriptor];
  const text = [
    ...m.paragraphs,
    ...(m.link ? [`${m.link.label}: ${m.link.href}`] : []),
    signoff.join("\n"),
    ...(m.note ? [m.note] : []),
  ].join("\n\n");
  const html = `<!doctype html><html><body style="margin:0;background:#FCFCFA;color:#292A28">
<div style="max-width:560px;margin:0 auto;padding:44px 28px;font:400 16px/1.6 Arial,Helvetica,sans-serif">
${m.paragraphs.map((p) => `<p style="margin:0 0 18px">${escapeHtml(p)}</p>`).join("\n")}
${m.link ? `<p style="margin:28px 0"><a href="${escapeHtml(m.link.href)}" style="display:inline-block;background:#20211F;color:#FCFCFA;text-decoration:none;padding:13px 22px;border-radius:4px;font-weight:600">${escapeHtml(m.link.label)}</a></p>` : ""}
<p style="margin:28px 0 0">Warmly,<br>${escapeHtml(site.signature)}<br><span style="color:#5F615B">${escapeHtml(site.descriptor)}</span></p>
${m.note ? `<p style="margin:32px 0 0;font-size:13px;line-height:1.5;color:#5F615B">${escapeHtml(m.note)}</p>` : ""}
</div></body></html>`;
  return { subject: m.subject, text, html };
}

async function deliver(to: string, message: Message, devLink?: string) {
  const config = portalEmailConfig();
  if (!config) {
    if (process.env.NODE_ENV !== "production" && devLink) {
      console.info(`[portal] email not configured; development link: ${devLink}`);
      return;
    }
    throw new MailUnavailable();
  }
  await sendEmail(config, { to, ...render(message) });
}

const firstName = (name: string) => headerSafe(name.trim().split(/\s+/)[0] || "there");

export function invitationMessage(name: string, href: string): Message {
  return {
    subject: "Your family portal with Ellie Coburn",
    paragraphs: [
      `Hi ${firstName(name)},`,
      "I've set up a private portal for your family, where you can see your invoices, payments, scheduled sessions and any prepaid arrangement in one place, and pay securely online.",
      "This link signs you in and works for seven days. After that, you can request a new sign-in link from the portal at any time.",
    ],
    link: { href, label: "Open Your Family Portal" },
    note: "If you weren't expecting this email, you can ignore it.",
  };
}

export function signInMessage(href: string): Message {
  return {
    subject: "Your sign-in link",
    paragraphs: ["Here is your link to sign in to your family portal. It works once, for the next 15 minutes."],
    link: { href, label: "Sign In" },
    note: "If you didn't ask to sign in, you can ignore this email. Your account is unchanged.",
  };
}

export function adminSignInMessage(href: string): Message {
  return {
    subject: "Portal administration sign-in",
    paragraphs: ["Here is your administration sign-in link. It works once, for the next 15 minutes, and you'll then be asked for your authenticator code."],
    link: { href, label: "Sign In" },
    note: "If you didn't ask to sign in, someone may have entered your address. Nothing has changed.",
  };
}

export function receiptMessage(name: string, input: { amountCents: number; invoiceNumber: string | null; href: string }): Message {
  return {
    subject: "Payment received",
    paragraphs: [
      `Hi ${firstName(name)},`,
      `Thank you. I've received your payment of ${formatCents(input.amountCents)}${input.invoiceNumber ? ` for invoice ${input.invoiceNumber}` : ""}.`,
      "Your invoices and payment history are in your family portal.",
    ],
    link: { href: input.href, label: "View Your Portal" },
  };
}

export const sendInvitation = (to: string, name: string, href: string) => deliver(to, invitationMessage(name, href), href);
export const sendSignInLink = (to: string, href: string) => deliver(to, signInMessage(href), href);
export const sendAdminSignInLink = (to: string, href: string) => deliver(to, adminSignInMessage(href), href);
export const sendReceipt = (to: string, name: string, input: { amountCents: number; invoiceNumber: string | null; href: string }) =>
  deliver(to, receiptMessage(name, input));
