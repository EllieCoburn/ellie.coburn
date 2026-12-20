import "server-only";
import { formatUsd } from "../core/money";
import { formatDayLong, formatPeriod, formatTime } from "../core/time";

/**
 * Portal emails, written as Ellie (EDITORIAL_GUIDELINES.md §4 and §11): warm, direct,
 * no exclamation marks, no promises of response times. Nothing from private notes or
 * billing configuration ever appears here.
 */

export interface Rendered {
  subject: string;
  html: string;
  text: string;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const header = (s: string) => s.replace(/[\r\n]+/g, " ").slice(0, 140);

function layout(paragraphs: string[], action?: { label: string; url: string }, signoff = "Warmly,\nEllie"): { html: string; text: string } {
  const body = paragraphs.map((p) => `<p style="margin:0 0 16px">${esc(p).replace(/\n/g, "<br>")}</p>`).join("");
  const button = action
    ? `<p style="margin:24px 0 28px"><a href="${esc(action.url)}" style="display:inline-block;background:#20211F;color:#FCFCFA;text-decoration:none;padding:13px 22px;border-radius:4px;font-weight:600">${esc(action.label)}</a></p>`
    : "";
  const html = `<!doctype html><html><body style="margin:0;background:#FCFCFA">
<div style="max-width:560px;margin:0 auto;padding:40px 24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6;color:#292A28">
<p style="margin:0 0 32px;font-family:Newsreader,Georgia,'Times New Roman',serif;font-size:26px;letter-spacing:-0.01em">Ellie Coburn</p>
${body}${button}
<p style="margin:0">${esc(signoff).replace(/\n/g, "<br>")}</p>
<p style="margin:40px 0 0;font-size:13px;color:#5F615B">Ellie Coburn · In Service of Family Life</p>
</div></body></html>`;
  const text = [...paragraphs, action ? `${action.label}: ${action.url}` : "", signoff].filter(Boolean).join("\n\n");
  return { html, text };
}

const first = (name: string | null | undefined) => (name ?? "").trim().split(/\s+/)[0] || "there";

export function invitationEmail(o: { name: string; familyName: string; url: string }): Rendered {
  return {
    subject: "Your family portal with Ellie Coburn",
    ...layout(
      [
        `Hi ${first(o.name)},`,
        `I've set up a private family portal for the ${o.familyName} family. You can see your upcoming support, download invoices, and pay online in one place.`,
        "This link is for you alone and expires in seven days.",
      ],
      { label: "Open Your Family Portal", url: o.url },
    ),
  };
}

export function loginEmail(o: { name?: string | null; url: string; admin?: boolean }): Rendered {
  return {
    subject: o.admin ? "Your administration sign-in link" : "Your sign-in link for the family portal",
    ...layout(
      [`Hi ${first(o.name)},`, "Here is your sign-in link. It works once and expires in 15 minutes.", "If you didn't ask for it, you can ignore this email."],
      { label: "Sign In", url: o.url },
      "Ellie Coburn",
    ),
  };
}

interface BlockInfo {
  startsAt: Date;
  endsAt: Date;
  service: string;
  location?: string | null;
  notes?: string | null;
}

function when(b: BlockInfo) {
  return `${formatDayLong(b.startsAt)}, ${formatTime(b.startsAt)} – ${formatTime(b.endsAt)}`;
}

export function blockEmail(kind: "confirmed" | "changed" | "cancelled" | "reminder", o: { name: string; block: BlockInfo; url: string }): Rendered {
  const w = when(o.block);
  const subject = {
    confirmed: `Confirmed: ${formatDayLong(o.block.startsAt)}`,
    changed: `Updated: ${formatDayLong(o.block.startsAt)}`,
    cancelled: `Cancelled: ${formatDayLong(o.block.startsAt)}`,
    reminder: `See you ${formatDayLong(o.block.startsAt)}`,
  }[kind];
  const lead = {
    confirmed: `I've confirmed ${o.block.service.toLowerCase()} on ${w}.`,
    changed: `I've updated your support block. It's now ${w}.`,
    cancelled: `The support block on ${w} has been cancelled.`,
    reminder: `A reminder that I'll see you ${w} for ${o.block.service.toLowerCase()}.`,
  }[kind];
  const extra = [o.block.location && kind !== "cancelled" ? `Location: ${o.block.location}` : "", kind !== "cancelled" && o.block.notes ? o.block.notes : ""].filter(Boolean);
  return {
    subject: header(subject),
    ...layout([`Hi ${first(o.name)},`, lead, ...extra, "If anything needs to change, reply to this email and I will take care of it."], {
      label: "View Your Calendar",
      url: o.url,
    }),
  };
}

export function invoiceEmail(o: {
  name: string;
  number: string;
  periodStart: string | null;
  periodEnd: string | null;
  amountDueCents: number;
  creditAppliedCents: number;
  creditRemainingCents: number | null;
  dueDate: string | null;
  url: string;
  kind: "services" | "advance";
}): Rendered {
  const period = formatPeriod(o.periodStart, o.periodEnd);
  if (o.kind === "advance") {
    return {
      subject: `Advance payment request ${o.number}`,
      ...layout(
        [`Hi ${first(o.name)},`, `Here is the advance payment request we discussed, for ${formatUsd(o.amountDueCents)}. Once it's received, it will appear as prepaid credit in your family portal.`],
        { label: "View Request", url: o.url },
      ),
    };
  }
  const subject = period ? `Your support summary for ${period.replace(/, \d{4}$/, "")}` : `Invoice ${o.number}`;
  const covered = o.amountDueCents === 0;
  const paras = [`Hi ${first(o.name)},`];
  if (covered) {
    paras.push(
      `I've put together your invoice${period ? ` for ${period.replace(/, \d{4}$/, "")}` : ""}. It's fully covered by your prepaid credit, so no payment is needed.`,
    );
    if (o.creditRemainingCents != null) paras.push(`Your remaining prepaid balance is ${formatUsd(o.creditRemainingCents)}.`);
  } else {
    paras.push(
      `I've put together your invoice${period ? ` for ${period.replace(/, \d{4}$/, "")}` : ""}. You can view the itemized breakdown, download a copy, and make a payment through your family portal.`,
    );
    if (o.creditAppliedCents > 0) paras.push(`${formatUsd(o.creditAppliedCents)} of prepaid credit has been applied, leaving ${formatUsd(o.amountDueCents)} due.`);
  }
  return { subject: header(subject), ...layout(paras, { label: "View Invoice", url: o.url }) };
}

export function paymentReminderEmail(o: { name: string; number: string; amountDueCents: number; dueDate: string | null; url: string }): Rendered {
  return {
    subject: `Invoice ${o.number}`,
    ...layout(
      [`Hi ${first(o.name)},`, `A gentle note that invoice ${o.number} has ${formatUsd(o.amountDueCents)} outstanding. If you've already sent it, thank you, and please disregard this.`],
      { label: "View Invoice", url: o.url },
    ),
  };
}

export function paymentConfirmationEmail(o: { name: string; amountCents: number; receiptNumber: string; invoiceNumber?: string | null; url: string; prepaid?: boolean }): Rendered {
  const what = o.prepaid ? "as prepaid credit" : o.invoiceNumber ? `for invoice ${o.invoiceNumber}` : "";
  return {
    subject: `Payment received: ${formatUsd(o.amountCents)}`,
    ...layout([`Hi ${first(o.name)},`, `Thank you. I've received your payment of ${formatUsd(o.amountCents)}${what ? ` ${what}` : ""}. Your receipt (${o.receiptNumber}) is in your family portal.`], {
      label: "View Receipt",
      url: o.url,
    }),
  };
}

export function prepaidUpdateEmail(o: { name: string; changeCents: number; balanceCents: number; description: string; url: string }): Rendered {
  return {
    subject: "Your prepaid balance",
    ...layout(
      [
        `Hi ${first(o.name)},`,
        `${o.description}: ${formatUsd(o.changeCents, { sign: true })}. Your prepaid balance is now ${formatUsd(o.balanceCents)}.`,
      ],
      { label: "View Balance", url: o.url },
    ),
  };
}
