import "server-only";
import { site } from "@/content/site";
import {
  CHOICE_LABELS,
  CONSULT_FORMAT_LABELS,
  CONSULT_TOPIC_LABELS,
  SUPPORT_LABELS,
  SUPPORT_TOPIC_LABELS,
  YES_NO_LABELS,
  type InquiryInput,
  type TextField,
} from "./inquiry";

/**
 * Email templates and delivery through Resend's HTTP API (no SDK dependency).
 * Configuration comes from environment variables; see .env.example.
 */

export interface EmailConfig {
  apiKey: string;
  to: string;
  from: string;
  sendAcknowledgment: boolean;
}

export function getEmailConfig(env: NodeJS.ProcessEnv = process.env): EmailConfig | null {
  const apiKey = env.RESEND_API_KEY?.trim();
  const to = env.INQUIRY_TO_EMAIL?.trim();
  const from = env.INQUIRY_FROM_EMAIL?.trim();
  if (!apiKey || !to || !from) return null;
  return { apiKey, to, from, sendAcknowledgment: env.INQUIRY_SEND_ACKNOWLEDGMENT === "true" };
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** Strip characters that could break an email header. */
const headerSafe = (s: string) => s.replace(/[\r\n]+/g, " ").slice(0, 120);

type Row = [label: string, value: string | undefined];
interface Section { title: string; rows: Row[] }

const TIMING: Record<string, string> = { daytime: "Daytime", overnight: "Overnight", both: "Daytime and overnight", unsure: "Not sure yet" };
const CLEAN: Record<string, string> = { deep: "Deep cleaning", routine: "Routine housekeeping", both: "Both", unsure: "Not sure yet" };
const RECUR: Record<string, string> = { recurring: "Recurring", occasional: "Occasional", unsure: "Not sure yet" };
const METHOD: Record<string, string> = { email: "Email", text: "Text message", phone: "Phone call" };

export function buildSections(input: InquiryInput, offeringName?: string): Section[] {
  const t = (k: TextField) => input.text[k];
  const has = (s: string) => input.services.includes(s as never);
  const sections: Section[] = [
    {
      title: "Contact information",
      rows: [
        ["Name", [t("firstName"), t("lastName")].filter(Boolean).join(" ")],
        ["Email", t("email")],
        ["Phone", t("phone")],
        ["Preferred contact", input.contactMethod ? METHOD[input.contactMethod] : undefined],
        ["Neighborhood or ZIP", t("neighborhood")],
      ],
    },
    {
      title: "Requested services",
      rows: [
        ["Services", input.services.map((s) => CHOICE_LABELS[s]).join(", ")],
        ["Arrangement", offeringName],
      ],
    },
    {
      title: "Scheduling",
      rows: [
        ["Anticipated frequency", input.support ? SUPPORT_LABELS[input.support] : undefined],
        ["Preferred start", t("startDate")],
        ["Preferred schedule", t("days")],
        ["Time of day", t("timeOfDay")],
        ["Estimated hours", t("hours")],
        ["Flexibility", t("flexibility")],
      ],
    },
  ];

  const details: Row[] = [];
  if (has("postpartum"))
    details.push(
      ["Postpartum: due date or baby's age", t("ppDueOrAge")],
      ["Postpartum: daytime or overnight", input.ppTiming ? TIMING[input.ppTiming] : undefined],
      ["Postpartum: frequency", t("ppFrequency")],
    );
  if (has("infancy-childhood"))
    details.push(
      ["Childcare: number of children", t("ccChildren")],
      ["Childcare: ages", t("ccAges")],
      ["Childcare: arrangement", t("ccArrangement")],
    );
  if (has("housekeeping"))
    details.push(
      ["Housekeeping: home size", t("hkHomeSize")],
      ["Housekeeping: bedrooms", t("hkBedrooms")],
      ["Housekeeping: bathrooms", t("hkBathrooms")],
      ["Housekeeping: type", input.hkCleanType ? CLEAN[input.hkCleanType] : undefined],
      ["Housekeeping: priority spaces", t("hkPriorities")],
    );
  if (has("organization"))
    details.push(
      ["Organization: spaces", t("orSpaces")],
      ["Organization: goals", t("orGoals")],
      ["Organization: move or transition", t("orTransition")],
    );
  if (has("kitchen-pantry"))
    details.push(
      ["Kitchen & Pantry: household size", t("nuHousehold")],
      ["Kitchen & Pantry: meals", t("nuMeals")],
      ["Kitchen & Pantry: frequency", t("nuFrequency")],
      ["Kitchen & Pantry: preferences", t("nuPreferences")],
    );
  if (has("family-concierge"))
    details.push(
      ["Concierge: type of help", t("coType")],
      ["Concierge: project", t("coProject")],
      ["Concierge: recurring or occasional", input.coRecurrence ? RECUR[input.coRecurrence] : undefined],
    );
  if (has("consultation"))
    details.push(
      ["Consultation: area of inquiry", input.csTopic ? CONSULT_TOPIC_LABELS[input.csTopic] : undefined],
      ["Consultation: preferred format", input.csFormat ? CONSULT_FORMAT_LABELS[input.csFormat] : undefined],
      ["Consultation: preferred date", t("csDate")],
      ["Consultation: child's age or range", t("csAges")],
      ["Consultation: written recommendations", input.csWritten ? YES_NO_LABELS[input.csWritten] : undefined],
      ["Consultation: topics to discuss", t("csMessage")],
    );
  if (has("end-of-life-bereavement"))
    details.push(
      ["End-of-life support: type of assistance", input.elTopic ? SUPPORT_TOPIC_LABELS[input.elTopic] : undefined],
      ["End-of-life support: approximate timing", t("elTiming")],
      ["End-of-life support: time to connect", t("elConnect")],
      ["End-of-life support: notes", t("elMessage")],
    );
  if (has("signature")) details.push(["Arrangement: priorities", t("sigPriorities")]);
  sections.push({ title: "Service-specific details", rows: details });

  sections.push({
    title: "Additional information",
    rows: [
      ["Additional information", t("message")],
      ["How they heard about Ellie", t("heardAbout")],
    ],
  });

  return sections
    .map((s) => ({ ...s, rows: s.rows.filter(([, v]) => v && v.trim()) }))
    .filter((s) => s.rows.length > 0);
}

/**
 * The notification to Ellie. The subject names only the person: services stay in the
 * body, so nothing sensitive (an end-of-life inquiry, for example) shows in an inbox
 * list or a phone notification.
 */
export function notificationEmail(input: InquiryInput, offeringName?: string) {
  const first = input.text.firstName || "Someone";
  const subject = headerSafe(`New website inquiry from ${first}`);
  const sections = buildSections(input, offeringName);

  const text = sections
    .map((s) => `${s.title.toUpperCase()}\n${s.rows.map(([l, v]) => `${l}: ${v}`).join("\n")}`)
    .join("\n\n");

  const html = `<!doctype html><html><body style="margin:0;background:#FCFCFA;font-family:Arial,Helvetica,sans-serif;color:#292A28">
<div style="max-width:600px;margin:0 auto;padding:40px 28px">
<p style="font:400 13px/1.4 Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#5F615B;margin:0 0 8px">New inquiry</p>
<h1 style="font-weight:400;font-size:30px;line-height:1.15;margin:0 0 28px">${escapeHtml(first)}</h1>
${sections
  .map(
    (s) => `<h2 style="font:600 13px/1.4 Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#5F615B;margin:28px 0 8px;border-top:1px solid #DAD9D3;padding-top:16px">${escapeHtml(s.title)}</h2>
<table role="presentation" style="width:100%;border-collapse:collapse;font:400 15px/1.5 Arial,sans-serif">${s.rows
      .map(
        ([l, v]) => `<tr><td style="vertical-align:top;padding:4px 16px 4px 0;color:#5F615B;width:38%">${escapeHtml(l)}</td><td style="vertical-align:top;padding:4px 0;white-space:pre-wrap">${escapeHtml(v!)}</td></tr>`,
      )
      .join("")}</table>`,
  )
  .join("\n")}
<p style="font:400 13px/1.5 Arial,sans-serif;color:#5F615B;margin-top:32px">Reply to this email to respond directly to ${escapeHtml(first)}.</p>
</div></body></html>`;

  return { subject, text, html };
}

/**
 * The optional acknowledgment (EDITORIAL_GUIDELINES.md §11). Ellie's wording
 * (2026-12-19): neutral, so it reads appropriately whichever service was requested.
 * Never repeats what the family submitted or names the service.
 */
export function acknowledgmentEmail(firstName: string) {
  const name = headerSafe(firstName || "there");
  const subject = "Your inquiry with Ellie Coburn";
  const paragraphs = [
    `Hi ${name},`,
    "Thank you for reaching out. I've received your inquiry and will be in touch to discuss the type of assistance you're seeking.",
    "I appreciate you taking the time to contact me.",
  ];
  const signoff = ["Warmly,", site.signature, site.descriptor];
  const text = [...paragraphs, signoff.join("\n")].join("\n\n");
  const html = `<!doctype html><html><body style="margin:0;background:#FCFCFA;color:#292A28">
<div style="max-width:560px;margin:0 auto;padding:44px 28px;font:400 16px/1.6 Arial,Helvetica,sans-serif">
${paragraphs.map((p) => `<p style="margin:0 0 18px">${escapeHtml(p)}</p>`).join("\n")}
<p style="margin:28px 0 0">Warmly,<br>${escapeHtml(site.signature)}<br><span style="color:#5F615B">${escapeHtml(site.descriptor)}</span></p>
<p style="margin:32px 0 0;font-size:13px;line-height:1.5;color:#5F615B">Sending an inquiry doesn't reserve a date or create any obligation.</p>
</div></body></html>`;
  return { subject, text, html };
}

export class DeliveryError extends Error {}

export async function sendEmail(
  config: EmailConfig,
  message: { to: string; subject: string; text: string; html: string; replyTo?: string },
  fetchImpl: typeof fetch = fetch,
) {
  const res = await fetchImpl("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: config.from,
      to: [message.to],
      subject: message.subject,
      text: message.text,
      html: message.html,
      ...(message.replyTo ? { reply_to: message.replyTo } : {}),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new DeliveryError(`Email provider responded ${res.status}`);
}
