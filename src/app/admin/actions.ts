"use server";

import { redirect } from "next/navigation";
import { site } from "@/content/site";
import { publishedServices } from "@/content/services";
import { getDb, type Queryable } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import {
  completeAdminLink,
  issueInvitation,
  requestAdminLink,
  revokeSession,
  verifyAdminCode,
} from "@/lib/auth/service";
import { clearSessionCookie, clientIp, currentAdmin, portalConfigured, requireAdmin, sessionToken, setSessionCookie } from "@/lib/auth/next";
import { MailUnavailable, sendAdminSignInLink, sendInvitation } from "@/lib/portal/mail";
import {
  addAdjustment,
  addCompletedSessions,
  addLine,
  BillingError,
  createDraftInvoice,
  deleteDraft,
  isUuid,
  issueInvoice,
  recordOfflinePayment,
  removeLine,
  voidInvoice,
  type InvoiceKind,
} from "@/lib/portal/billing";
import {
  addMember,
  audit,
  createAgreement,
  createFamily,
  createSession,
  DuplicateEmail,
  EMAIL_RE,
  getMember,
  revokeMember,
  setAgreementStatus,
  setSessionStatus,
} from "@/lib/portal/records";
import { parseDollars, parseHours, parsePercent } from "@/lib/portal/money";
import { parseLocalDateTime } from "@/lib/portal/format";

/**
 * Administration actions. Each checks the full admin session (email link and
 * authenticator code) itself, validates every field on the server, runs in one
 * transaction and writes the audit log (ids and amounts only).
 */

class InputError extends BillingError {}

const SLUGS = new Set<string>(publishedServices.map((s) => s.slug));

function text(fd: FormData, name: string, { max = 200, required = true } = {}) {
  const v = String(fd.get(name) ?? "").trim();
  if (required && !v) throw new InputError(`missing_${name}`);
  if (v.length > max) throw new InputError(`too_long_${name}`);
  return v;
}
function uuid(fd: FormData, name: string) {
  const v = String(fd.get(name) ?? "");
  if (!isUuid(v)) throw new InputError(`invalid_${name}`);
  return v;
}
function optionalUuid(fd: FormData, name: string) {
  const v = String(fd.get(name) ?? "");
  return v ? (isUuid(v) ? v : (() => { throw new InputError(`invalid_${name}`); })()) : null;
}
function dollars(fd: FormData, name: string) {
  const v = parseDollars(String(fd.get(name) ?? ""));
  if (v === null) throw new InputError(`invalid_${name}`);
  return v;
}
function date(fd: FormData, name: string) {
  const v = String(fd.get(name) ?? "");
  if (!v) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) throw new InputError(`invalid_${name}`);
  return v;
}
function service(fd: FormData, name: string) {
  const v = String(fd.get(name) ?? "");
  if (!SLUGS.has(v)) throw new InputError(`invalid_${name}`);
  return v;
}

function codeOf(error: unknown) {
  if (error instanceof BillingError) return error.code;
  if (error instanceof DuplicateEmail) return "duplicate_email";
  if (error instanceof MailUnavailable) return "mail_unavailable";
  console.error("[admin] action failed");
  return "failed";
}

/** Runs an admin change in one transaction and returns to `back` with the outcome. */
async function change(back: string, fn: (q: Queryable, actor: string) => Promise<string | void>) {
  const admin = await requireAdmin();
  let dest: string;
  try {
    const db = await getDb();
    const next = await db.tx((q) => fn(q, admin.email));
    dest = next ?? `${back}${back.includes("?") ? "&" : "?"}done=1`;
  } catch (error) {
    dest = `${back}${back.includes("?") ? "&" : "?"}error=${codeOf(error)}`;
  }
  redirect(dest);
}

const familyPath = (id: string) => `/admin/families/${id}`;
const invoicePath = (familyId: string, invoiceId: string) => `/admin/families/${familyId}/invoices/${invoiceId}`;

async function invite(memberId: string, familyId: string) {
  const db = await getDb();
  const token = await db.tx((q) => issueInvitation(q, memberId));
  const [m] = await db.query<{ email: string; name: string }>("SELECT email, name FROM family_members WHERE id = $1 AND family_id = $2", [memberId, familyId]);
  await sendInvitation(m.email, m.name, `${site.url}/portal/sign-in/confirm?token=${encodeURIComponent(token)}`);
}

// Sign-in --------------------------------------------------------------------------

export async function requestAdminSignIn(formData: FormData) {
  if (!portalConfigured()) redirect("/portal/unavailable");
  const email = String(formData.get("email") ?? "").slice(0, 254);
  if (!rateLimit(`admin-signin:${await clientIp()}`, 5).ok) redirect("/admin/sign-in?error=rate_limited");
  try {
    const db = await getDb();
    const token = await db.tx((q) => requestAdminLink(q, email));
    if (token) await sendAdminSignInLink(email.trim().toLowerCase(), `${site.url}/admin/sign-in/confirm?token=${encodeURIComponent(token)}`);
  } catch {
    console.error("[admin] sign-in link not sent");
  }
  redirect("/admin/sign-in?sent=1");
}

export async function confirmAdminSignIn(formData: FormData) {
  if (!portalConfigured()) redirect("/portal/unavailable");
  if (!rateLimit(`admin-confirm:${await clientIp()}`, 10).ok) redirect("/admin/sign-in?error=rate_limited");
  const db = await getDb();
  const session = await db.tx((q) => completeAdminLink(q, String(formData.get("token") ?? "")));
  if (!session) redirect("/admin/sign-in?error=expired");
  await setSessionCookie("admin", session);
  redirect("/admin/verify");
}

export async function verifyCode(formData: FormData) {
  const admin = await currentAdmin();
  const token = await sessionToken("admin");
  if (!admin || !token) redirect("/admin/sign-in");
  if (!rateLimit(`admin-mfa:${admin.adminId}`, 5).ok) redirect("/admin/verify?error=rate_limited");
  const db = await getDb();
  const ok = await db.tx((q) => verifyAdminCode(q, admin.adminId, token, String(formData.get("code") ?? "").slice(0, 32)));
  if (!ok) redirect("/admin/verify?error=invalid_code");
  await db.tx((q) => audit(q, admin.email, admin.mfaEnrolled ? "admin.sign_in" : "admin.mfa_enrolled", admin.adminId));
  redirect(admin.mfaEnrolled ? "/admin" : "/admin/recovery-codes?new=1");
}

export async function signOutAdmin() {
  const token = await sessionToken("admin");
  if (token && portalConfigured()) await revokeSession(await getDb(), token);
  await clearSessionCookie("admin");
  redirect("/admin/sign-in?signed_out=1");
}

export async function replaceRecoveryCodesAction() {
  const admin = await requireAdmin();
  const db = await getDb();
  await db.tx(async (q) => {
    await q.query("DELETE FROM admin_recovery_codes WHERE admin_id = $1", [admin.adminId]);
    await audit(q, admin.email, "admin.recovery_codes_replaced", admin.adminId);
  });
  redirect("/admin/recovery-codes?new=1");
}

// Families and members -----------------------------------------------------------------

export async function createFamilyAction(formData: FormData) {
  const admin = await requireAdmin();
  let familyId: string | null = null;
  let memberId: string | null = null;
  let dest: string;
  try {
    const name = text(formData, "family_name", { max: 120 });
    const memberName = text(formData, "member_name", { max: 120 });
    const email = text(formData, "member_email", { max: 254 }).toLowerCase();
    if (!EMAIL_RE.test(email)) throw new InputError("invalid_member_email");
    const db = await getDb();
    ({ familyId, memberId } = await db.tx(async (q) => {
      const f = await createFamily(q, name);
      const m = await addMember(q, f.id, memberName, email);
      await audit(q, admin.email, "family.created", f.id);
      return { familyId: f.id, memberId: m.id };
    }));
    if (formData.get("send_invitation") === "on") await invite(memberId, familyId);
    dest = `${familyPath(familyId)}?done=created`;
  } catch (error) {
    dest = familyId ? `${familyPath(familyId)}?error=${codeOf(error)}` : `/admin?error=${codeOf(error)}`;
  }
  redirect(dest);
}

export async function addMemberAction(formData: FormData) {
  const familyId = uuidOrHome(formData);
  await change(familyPath(familyId), async (q, actor) => {
    const email = text(formData, "member_email", { max: 254 }).toLowerCase();
    if (!EMAIL_RE.test(email)) throw new InputError("invalid_member_email");
    const m = await addMember(q, familyId, text(formData, "member_name", { max: 120 }), email);
    await audit(q, actor, "member.added", m.id, { family: familyId });
  });
}

export async function inviteMemberAction(formData: FormData) {
  const admin = await requireAdmin();
  const familyId = uuidOrHome(formData);
  let dest = `${familyPath(familyId)}?done=invited`;
  try {
    const memberId = uuid(formData, "member");
    const db = await getDb();
    const m = await getMember(db, familyId, memberId);
    if (!m || m.status === "revoked") throw new InputError("member_not_found");
    await invite(memberId, familyId);
    await db.tx((q) => audit(q, admin.email, "member.invited", memberId, { family: familyId }));
  } catch (error) {
    dest = `${familyPath(familyId)}?error=${codeOf(error)}`;
  }
  redirect(dest);
}

export async function revokeMemberAction(formData: FormData) {
  const familyId = uuidOrHome(formData);
  await change(familyPath(familyId), async (q, actor) => {
    const memberId = uuid(formData, "member");
    if (!(await revokeMember(q, familyId, memberId))) throw new InputError("member_not_found");
    await audit(q, actor, "member.revoked", memberId, { family: familyId });
  });
}

function uuidOrHome(formData: FormData) {
  const v = String(formData.get("family") ?? "");
  if (!isUuid(v)) redirect("/admin");
  return v;
}

// Agreements and sessions ----------------------------------------------------------------

export async function createAgreementAction(formData: FormData) {
  const familyId = uuidOrHome(formData);
  await change(familyPath(familyId), async (q, actor) => {
    const kind = formData.get("kind") === "prepaid" ? "prepaid" : "hourly";
    const slugs = formData.getAll("services").map(String).filter((s) => SLUGS.has(s));
    if (!slugs.length) throw new InputError("missing_services");
    const discount = String(formData.get("discount") ?? "").trim();
    const discountBps = discount ? parsePercent(discount) : 0;
    if (discountBps === null) throw new InputError("invalid_discount");
    const hours = kind === "prepaid" ? parseHours(String(formData.get("hours") ?? "")) : null;
    if (kind === "prepaid" && hours === null) throw new InputError("invalid_hours");
    const a = await createAgreement(q, {
      familyId,
      title: text(formData, "title", { max: 160 }),
      kind,
      serviceSlugs: slugs,
      standardRateCents: dollars(formData, "standard_rate"),
      discountBps,
      prepaidHoursX100: hours,
      startsOn: date(formData, "starts_on"),
      endsOn: date(formData, "ends_on"),
      notes: text(formData, "notes", { max: 600, required: false }) || null,
    });
    await audit(q, actor, "agreement.created", a.id, { family: familyId, rate: a.rate_cents, discount: a.discount_bps, total: a.prepaid_total_cents });
  });
}

export async function agreementStatusAction(formData: FormData) {
  const familyId = uuidOrHome(formData);
  await change(familyPath(familyId), async (q, actor) => {
    const id = uuid(formData, "agreement");
    const status = String(formData.get("status"));
    if (!["active", "completed", "canceled"].includes(status)) throw new InputError("invalid_status");
    if (!(await setAgreementStatus(q, familyId, id, status as "active"))) throw new InputError("agreement_not_found");
    await audit(q, actor, `agreement.${status}`, id, { family: familyId });
  });
}

export async function createSessionAction(formData: FormData) {
  const familyId = uuidOrHome(formData);
  await change(familyPath(familyId), async (q, actor) => {
    const startsAt = parseLocalDateTime(String(formData.get("date") ?? ""), String(formData.get("time") ?? ""));
    if (!startsAt) throw new InputError("invalid_date");
    const duration = parseHours(String(formData.get("hours") ?? ""), 2400);
    if (duration === null) throw new InputError("invalid_hours");
    const s = await createSession(q, {
      familyId,
      agreementId: optionalUuid(formData, "agreement"),
      serviceSlug: service(formData, "service"),
      startsAt,
      durationX100: duration,
      notes: text(formData, "notes", { max: 400, required: false }) || null,
    });
    await audit(q, actor, "session.created", s.id, { family: familyId });
  });
}

export async function sessionStatusAction(formData: FormData) {
  const familyId = uuidOrHome(formData);
  await change(familyPath(familyId), async (q, actor) => {
    const id = uuid(formData, "session");
    const status = String(formData.get("status"));
    if (!["scheduled", "completed", "canceled"].includes(status)) throw new InputError("invalid_status");
    if (!(await setSessionStatus(q, familyId, id, status as "completed"))) throw new InputError("session_not_found");
    await audit(q, actor, `session.${status}`, id, { family: familyId });
  });
}

// Invoices ------------------------------------------------------------------------------------

export async function createInvoiceAction(formData: FormData) {
  const familyId = uuidOrHome(formData);
  await change(familyPath(familyId), async (q, actor) => {
    const kind = String(formData.get("kind")) as InvoiceKind;
    if (!["services", "arrangement", "advance"].includes(kind)) throw new InputError("invalid_kind");
    const inv = await createDraftInvoice(q, {
      familyId,
      kind,
      agreementId: kind === "advance" ? null : optionalUuid(formData, "agreement"),
      memo: text(formData, "memo", { max: 400, required: false }) || null,
      dueOn: date(formData, "due_on"),
    });
    await audit(q, actor, "invoice.drafted", inv.id, { family: familyId, kind });
    return invoicePath(familyId, inv.id);
  });
}

function invoiceRefs(formData: FormData) {
  const familyId = uuidOrHome(formData);
  const invoiceId = String(formData.get("invoice") ?? "");
  if (!isUuid(invoiceId)) redirect(familyPath(familyId));
  return { familyId, invoiceId, back: invoicePath(familyId, invoiceId) };
}

export async function addLineAction(formData: FormData) {
  const { familyId, invoiceId, back } = invoiceRefs(formData);
  await change(back, async (q, actor) => {
    const qty = parseHours(String(formData.get("quantity") ?? ""));
    if (qty === null) throw new InputError("invalid_quantity");
    const slug = String(formData.get("service") ?? "");
    await addLine(q, familyId, invoiceId, {
      description: text(formData, "description", { max: 200 }),
      serviceSlug: slug && SLUGS.has(slug) ? slug : null,
      quantityX100: qty,
      unitAmountCents: dollars(formData, "unit_amount"),
    });
    await audit(q, actor, "invoice.line_added", invoiceId, { family: familyId });
  });
}

export async function removeLineAction(formData: FormData) {
  const { familyId, invoiceId, back } = invoiceRefs(formData);
  await change(back, async (q, actor) => {
    await removeLine(q, familyId, invoiceId, uuid(formData, "line"));
    await audit(q, actor, "invoice.line_removed", invoiceId, { family: familyId });
  });
}

export async function addSessionsAction(formData: FormData) {
  const { familyId, invoiceId, back } = invoiceRefs(formData);
  await change(back, async (q, actor) => {
    const rate = String(formData.get("fallback_rate") ?? "").trim();
    const n = await addCompletedSessions(q, familyId, invoiceId, rate ? dollars(formData, "fallback_rate") : undefined);
    if (!n) throw new InputError("no_sessions");
    await audit(q, actor, "invoice.sessions_added", invoiceId, { family: familyId, sessions: n });
  });
}

export async function issueInvoiceAction(formData: FormData) {
  const { familyId, invoiceId, back } = invoiceRefs(formData);
  await change(back, async (q, actor) => {
    const inv = await issueInvoice(q, familyId, invoiceId);
    await audit(q, actor, "invoice.issued", invoiceId, { family: familyId, total: inv.total_cents, credit: inv.credit_applied_cents });
  });
}

export async function voidInvoiceAction(formData: FormData) {
  const { familyId, invoiceId, back } = invoiceRefs(formData);
  await change(back, async (q, actor) => {
    await voidInvoice(q, familyId, invoiceId);
    await audit(q, actor, "invoice.voided", invoiceId, { family: familyId });
  });
}

export async function deleteDraftAction(formData: FormData) {
  const { familyId, invoiceId, back } = invoiceRefs(formData);
  await change(back, async (q, actor) => {
    await deleteDraft(q, familyId, invoiceId);
    await audit(q, actor, "invoice.draft_deleted", invoiceId, { family: familyId });
    return `${familyPath(familyId)}?done=deleted`;
  });
}

export async function offlinePaymentAction(formData: FormData) {
  const { familyId, invoiceId, back } = invoiceRefs(formData);
  await change(back, async (q, actor) => {
    const method = String(formData.get("method"));
    if (!["check", "bank_transfer", "cash", "other"].includes(method)) throw new InputError("invalid_method");
    const p = await recordOfflinePayment(q, {
      familyId,
      invoiceId,
      amountCents: dollars(formData, "amount"),
      method: method as "check",
      reference: text(formData, "reference", { max: 120, required: false }) || null,
    });
    await audit(q, actor, "payment.recorded_offline", p.id, { family: familyId, invoice: invoiceId, amount: p.amount_cents });
  });
}

export async function adjustmentAction(formData: FormData) {
  const familyId = uuidOrHome(formData);
  await change(familyPath(familyId), async (q, actor) => {
    const raw = String(formData.get("amount") ?? "").trim();
    const negative = raw.startsWith("-");
    const cents = parseDollars(negative ? raw.slice(1) : raw);
    if (!cents) throw new InputError("invalid_amount");
    const amount = negative ? -cents : cents;
    const agreementId = optionalUuid(formData, "agreement");
    await addAdjustment(q, familyId, { amountCents: amount, agreementId, memo: text(formData, "memo", { max: 200 }) });
    await audit(q, actor, "ledger.adjusted", familyId, { amount, agreement: agreementId });
  });
}
