import "server-only";
import { site } from "@/content/site";
import { bareAddress, headerSafe, postmarkSender, sendViaPostmark, type PostmarkMessage, type PostmarkSender } from "./postmark";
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
 * Inquiry email templates and configuration. Delivery is through Postmark
 * (`./postmark.ts`); configuration comes from environment variables (see .env.example).
 */

export interface EmailConfig {
  sender: PostmarkSender;
  /** Ellie's inbox for new inquiries (CONTACT_FORM_TO_EMAIL). */
  to: string;
  /** Reply-To for the visitor's confirmation (POSTMARK_REPLY_TO). */
  replyTo?: string;
  sendAcknowledgment: boolean;
}

export function getEmailConfig(env: NodeJS.ProcessEnv = process.env): EmailConfig | null {
  const sender = postmarkSender(env);
  const to = bareAddress(env.CONTACT_FORM_TO_EMAIL?.trim() || "");
  if (!sender || !to.includes("@")) return null;
  return {
    sender,
    to,
    replyTo: sender.replyTo,
    // On unless explicitly turned off.
    sendAcknowledgment: env.INQUIRY_SEND_ACKNOWLEDGMENT !== "false",
  };
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** The site's identity in email: soft white page, graphite text, the serif wordmark. */
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
function shell(inner: string, width = 560) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:#FCFCFA;color:#292A28">
<div style="max-width:${width}px;margin:0 auto;padding:40px 24px;font-family:${SANS};font-size:16px;line-height:1.6;color:#292A28">
<p style="margin:0 0 32px;font-family:Newsreader,Georgia,'Times New Roman',serif;font-size:26px;letter-spacing:-0.01em;color:#292A28">Ellie Coburn</p>
${inner}
<p style="margin:40px 0 0;padding-top:16px;border-top:1px solid #DAD9D3;font-size:13px;color:#5F615B">Ellie Coburn · ${escapeHtml(site.descriptor)} · ${escapeHtml(site.city)}</p>
</div></body></html>`;
}

const received = (now: Date) =>
  new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", dateStyle: "long", timeStyle: "short" }).format(now);

type Row = [label: string, value: string | undefined];
interface Section { title: string; rows: Row[] }

const TIMING: Record<string, string> = { daytime: "Daytime", overnight: "Overnight", both: "Daytime and overnight", unsure: "Not sure yet" };
const CLEAN: Record<string, string> = { deep: "Deep cleaning", routine: "Routine housekeeping", both: "Both", unsure: "Not sure yet" };
const RECUR: Record<string, string> = { recurring: "Recurring", occasional: "Occasional", unsure: "Not sure yet" };
const METHOD: Record<string, string> = { email: "Email", text: "Text message", phone: "Phone call" };

export function buildSections(input: InquiryInput): Section[] {
  const t = (k: TextField) => input.text[k];
  const has = (s: string) => input.services.includes(s as never);
  const sections: Section[] = [
    {
      title: "Contact Information",
      rows: [
        ["Name", [t("firstName"), t("lastName")].filter(Boolean).join(" ")],
        ["Email", t("email")],
        ["Phone", t("phone")],
        ["Preferred contact", input.contactMethod ? METHOD[input.contactMethod] : undefined],
        ["Neighborhood or ZIP", t("neighborhood")],
      ],
    },
    {
      title: "Requested Services",
      rows: [
        ["Services", input.services.map((s) => CHOICE_LABELS[s]).join(", ")],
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
  sections.push({ title: "Service-Specific Details", rows: details });

  sections.push({
    title: "Additional Information",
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
export function notificationEmail(input: InquiryInput, now = new Date()) {
  const first = input.text.firstName || "Someone";
  const full = [input.text.firstName, input.text.lastName].filter(Boolean).join(" ") || first;
  const subject = headerSafe(`New website inquiry from ${first}`, 120);
  const sections = buildSections(input);
  const when = received(now);

  const text = [
    `New inquiry from ${full}`,
    `Received ${when} (Pacific)`,
    ...sections.map((s) => `${s.title.toUpperCase()}\n${s.rows.map(([l, v]) => `${l}: ${v}`).join("\n")}`),
    `Reply to this email to respond directly to ${first}.`,
  ].join("\n\n");

  const html = shell(
    `<h1 style="margin:0 0 6px;font-size:26px;line-height:1.2;font-weight:560">New Inquiry from ${escapeHtml(full)}</h1>
<p style="margin:0 0 8px;font-size:14px;color:#5F615B">Received ${escapeHtml(when)} (Pacific)</p>
${sections
  .map(
    (s) => `<h2 style="margin:28px 0 8px;padding-top:16px;border-top:1px solid #DAD9D3;font-size:17px;line-height:1.3;font-weight:600">${escapeHtml(s.title)}</h2>
<table role="presentation" style="width:100%;border-collapse:collapse;font-size:15px;line-height:1.5">${s.rows
      .map(
        ([l, v]) => `<tr><td style="vertical-align:top;padding:4px 16px 4px 0;color:#5F615B;width:38%">${escapeHtml(l)}</td><td style="vertical-align:top;padding:4px 0;white-space:pre-wrap;word-break:break-word">${escapeHtml(v!)}</td></tr>`,
      )
      .join("")}</table>`,
  )
  .join("\n")}
<p style="margin:32px 0 0;font-size:15px">Reply to this email to respond directly to ${escapeHtml(first)}.</p>`,
    640,
  );

  return { subject, text, html };
}

/**
 * The optional acknowledgment (EDITORIAL_GUIDELINES.md §11). Ellie's wording
 * (2026-12-19): neutral, so it reads appropriately whichever service was requested.
 * Never repeats what the family submitted or names the service.
 */
export function acknowledgmentEmail(firstName: string) {
  const name = headerSafe(firstName || "there", 80);
  const subject = "Your inquiry with Ellie Coburn";
  const paragraphs = [
    `Hi ${name},`,
    "Thank you for reaching out. I've received your inquiry and will be in touch to discuss the type of assistance you're seeking.",
    "I appreciate you taking the time to contact me.",
  ];
  const signoff = ["Warmly,", site.signature, site.descriptor];
  const note = "Sending an inquiry doesn't reserve a date or create any obligation.";
  const text = [...paragraphs, signoff.join("\n"), note].join("\n\n");
  const html = shell(`${paragraphs.map((p) => `<p style="margin:0 0 18px">${escapeHtml(p)}</p>`).join("\n")}
<p style="margin:28px 0 0">Warmly,<br>${escapeHtml(site.signature)}<br><span style="color:#5F615B">${escapeHtml(site.descriptor)}</span></p>
<p style="margin:32px 0 0;font-size:13px;line-height:1.5;color:#5F615B">${escapeHtml(note)}</p>`);
  return { subject, text, html };
}

export { DeliveryError } from "./postmark";

/** Sends one inquiry email through Postmark. Resolves only once Postmark accepts it. */
export async function sendEmail(config: EmailConfig, message: PostmarkMessage) {
  return sendViaPostmark(config.sender, message);
}
