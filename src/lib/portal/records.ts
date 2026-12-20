import "server-only";
import type { Queryable } from "@/lib/db";
import { discountedRate, lineAmount } from "./money";

/**
 * Families, portal members, service agreements and scheduled sessions.
 * Every family-owned read takes a familyId and filters by it.
 */

export interface Family {
  id: string;
  display_name: string;
  stripe_customer_id: string | null;
  archived_at: Date | null;
  created_at: Date;
}

export interface Member {
  id: string;
  family_id: string;
  email: string;
  name: string;
  status: "invited" | "active" | "revoked";
  invited_at: Date;
  accepted_at: Date | null;
}

export interface Agreement {
  id: string;
  family_id: string;
  title: string;
  kind: "hourly" | "prepaid";
  service_slugs: string[];
  standard_rate_cents: number;
  discount_bps: number;
  rate_cents: number;
  prepaid_hours_x100: number | null;
  prepaid_total_cents: number | null;
  starts_on: string | null;
  ends_on: string | null;
  notes: string | null;
  status: "draft" | "active" | "completed" | "canceled";
  created_at: Date;
}

export interface ScheduledSession {
  id: string;
  family_id: string;
  agreement_id: string | null;
  service_slug: string;
  starts_at: Date;
  duration_x100: number;
  status: "scheduled" | "completed" | "canceled";
  notes: string | null;
  invoice_id: string | null;
}

export const normalizeEmail = (email: string) => email.trim().toLowerCase();
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Families -------------------------------------------------------------------------

export async function createFamily(q: Queryable, displayName: string) {
  const [row] = await q.query<Family>("INSERT INTO families (display_name) VALUES ($1) RETURNING *", [displayName.trim()]);
  return row;
}

export async function listFamilies(q: Queryable) {
  return q.query<Family & { members: number; open_invoices: number }>(
    `SELECT f.*,
       (SELECT count(*)::int FROM family_members m WHERE m.family_id = f.id AND m.status <> 'revoked') AS members,
       (SELECT count(*)::int FROM invoices i WHERE i.family_id = f.id AND i.status = 'open') AS open_invoices
     FROM families f WHERE f.archived_at IS NULL ORDER BY f.display_name`,
  );
}

export async function getFamily(q: Queryable, familyId: string) {
  const [row] = await q.query<Family>("SELECT * FROM families WHERE id = $1", [familyId]);
  return row ?? null;
}

// Members --------------------------------------------------------------------------

export class DuplicateEmail extends Error {}

export async function addMember(q: Queryable, familyId: string, name: string, email: string) {
  const e = normalizeEmail(email);
  const existing = await q.query("SELECT 1 FROM family_members WHERE email = $1", [e]);
  if (existing.length) throw new DuplicateEmail();
  const [row] = await q.query<Member>(
    "INSERT INTO family_members (family_id, name, email) VALUES ($1, $2, $3) RETURNING *",
    [familyId, name.trim(), e],
  );
  return row;
}

export async function listMembers(q: Queryable, familyId: string) {
  return q.query<Member>("SELECT * FROM family_members WHERE family_id = $1 ORDER BY created_at", [familyId]);
}

export async function getMemberByEmail(q: Queryable, email: string) {
  const [row] = await q.query<Member>("SELECT * FROM family_members WHERE email = $1", [normalizeEmail(email)]);
  return row ?? null;
}

export async function getMember(q: Queryable, familyId: string, memberId: string) {
  const [row] = await q.query<Member>("SELECT * FROM family_members WHERE id = $1 AND family_id = $2", [memberId, familyId]);
  return row ?? null;
}

/** Revoking ends every session and unused link for the member. */
export async function revokeMember(q: Queryable, familyId: string, memberId: string) {
  const rows = await q.query("UPDATE family_members SET status = 'revoked' WHERE id = $1 AND family_id = $2 RETURNING id", [memberId, familyId]);
  if (!rows.length) return false;
  await q.query("UPDATE user_sessions SET revoked_at = now() WHERE member_id = $1 AND revoked_at IS NULL", [memberId]);
  await q.query("UPDATE auth_tokens SET used_at = now() WHERE member_id = $1 AND used_at IS NULL", [memberId]);
  return true;
}

// Agreements -----------------------------------------------------------------------

/** Dates come back as ISO strings ("2027-01-15") so no time zone can shift them. */
const AGREEMENT_COLS = `id, family_id, title, kind, service_slugs, standard_rate_cents, discount_bps, rate_cents,
  prepaid_hours_x100, prepaid_total_cents, to_char(starts_on, 'YYYY-MM-DD') AS starts_on,
  to_char(ends_on, 'YYYY-MM-DD') AS ends_on, notes, status, created_at`;

export interface AgreementInput {
  familyId: string;
  title: string;
  kind: "hourly" | "prepaid";
  serviceSlugs: string[];
  standardRateCents: number;
  discountBps: number;
  prepaidHoursX100?: number | null;
  startsOn?: string | null;
  endsOn?: string | null;
  notes?: string | null;
}

/** The family's rate and the arrangement total are derived here, never typed in. */
export async function createAgreement(q: Queryable, input: AgreementInput) {
  const rate = discountedRate(input.standardRateCents, input.discountBps);
  const hours = input.kind === "prepaid" ? input.prepaidHoursX100 ?? null : null;
  const total = hours ? lineAmount(hours, rate) : null;
  const [row] = await q.query<Agreement>(
    `INSERT INTO service_agreements
       (family_id, title, kind, service_slugs, standard_rate_cents, discount_bps, rate_cents,
        prepaid_hours_x100, prepaid_total_cents, starts_on, ends_on, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING ${AGREEMENT_COLS}`,
    [
      input.familyId,
      input.title.trim(),
      input.kind,
      input.serviceSlugs,
      input.standardRateCents,
      input.discountBps,
      rate,
      hours,
      total,
      input.startsOn || null,
      input.endsOn || null,
      input.notes?.trim() || null,
    ],
  );
  return row;
}

export async function listAgreements(q: Queryable, familyId: string) {
  return q.query<Agreement>(
    `SELECT ${AGREEMENT_COLS} FROM service_agreements WHERE family_id = $1 ORDER BY created_at DESC`,
    [familyId],
  );
}

export async function getAgreement(q: Queryable, familyId: string, agreementId: string) {
  const [row] = await q.query<Agreement>(
    `SELECT ${AGREEMENT_COLS} FROM service_agreements WHERE id = $1 AND family_id = $2`,
    [agreementId, familyId],
  );
  return row ?? null;
}

export async function setAgreementStatus(q: Queryable, familyId: string, agreementId: string, status: Agreement["status"]) {
  const rows = await q.query("UPDATE service_agreements SET status = $3 WHERE id = $1 AND family_id = $2 RETURNING id", [agreementId, familyId, status]);
  return rows.length > 0;
}

// Scheduled sessions ---------------------------------------------------------------

export async function createSession(
  q: Queryable,
  input: { familyId: string; agreementId?: string | null; serviceSlug: string; startsAt: Date; durationX100: number; notes?: string | null },
) {
  if (input.agreementId && !(await getAgreement(q, input.familyId, input.agreementId))) throw new Error("agreement not found");
  const [row] = await q.query<ScheduledSession>(
    `INSERT INTO scheduled_sessions (family_id, agreement_id, service_slug, starts_at, duration_x100, notes)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [input.familyId, input.agreementId || null, input.serviceSlug, input.startsAt, input.durationX100, input.notes?.trim() || null],
  );
  return row;
}

export async function listSessions(q: Queryable, familyId: string, when: "upcoming" | "past" | "all" = "all") {
  const filter =
    when === "upcoming"
      ? "AND starts_at >= now() - interval '12 hours' AND status = 'scheduled' ORDER BY starts_at ASC"
      : when === "past"
        ? "AND (starts_at < now() - interval '12 hours' OR status <> 'scheduled') ORDER BY starts_at DESC"
        : "ORDER BY starts_at DESC";
  return q.query<ScheduledSession>(`SELECT * FROM scheduled_sessions WHERE family_id = $1 ${filter}`, [familyId]);
}

export async function setSessionStatus(q: Queryable, familyId: string, sessionId: string, status: ScheduledSession["status"]) {
  const rows = await q.query(
    "UPDATE scheduled_sessions SET status = $3 WHERE id = $1 AND family_id = $2 AND invoice_id IS NULL RETURNING id",
    [sessionId, familyId, status],
  );
  return rows.length > 0;
}

// Audit ----------------------------------------------------------------------------

/** Records an admin action. `detail` holds ids and amounts only, never family details. */
export async function audit(q: Queryable, actor: string, action: string, subjectId?: string | null, detail?: Record<string, unknown>) {
  await q.query("INSERT INTO audit_log (actor, action, subject_id, detail) VALUES ($1, $2, $3, $4)", [
    actor,
    action,
    subjectId ?? null,
    detail ? JSON.stringify(detail) : null,
  ]);
}
