/**
 * Family Portal and administration schema (Postgres, Drizzle ORM).
 *
 * Conventions
 * - Money is integer cents (`*_cents`), never floating point.
 * - Quantities on invoice lines are thousandths (`quantity_milli`: 5.5 hours = 5500).
 * - Instants are `timestamptz` (UTC); calendar dates are `date`. Display and recurrence
 *   use America/Los_Angeles (see src/server/core/time.ts).
 * - Issued financial records are never rewritten: invoices keep a JSON snapshot and
 *   their original PDF; corrections are voids, replacements and reversing entries.
 * - Private administrative notes live only in `private_notes` columns and are never
 *   selected by family-facing queries (src/server/portal/*).
 */
import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  customType,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer; driverData: Buffer | Uint8Array }>({
  dataType: () => "bytea",
  fromDriver: (v) => (Buffer.isBuffer(v) ? v : Buffer.from(v)),
});

const id = () => uuid("id").primaryKey().defaultRandom();
const created = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updated = () => timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();
const ts = (name: string) => timestamp(name, { withTimezone: true });

// ---------------------------------------------------------------------------
// People and access

export const users = pgTable(
  "users",
  {
    id: id(),
    /** Lower-cased. */
    email: text("email").notNull(),
    name: text("name"),
    role: text("role", { enum: ["admin", "family"] }).notNull().default("family"),
    /** AES-256-GCM encrypted with AUTH_SECRET (admin MFA). */
    totpSecretEnc: text("totp_secret_enc"),
    totpEnabledAt: ts("totp_enabled_at"),
    /** Last accepted TOTP time step, so a code can't be replayed. */
    totpLastStep: bigint("totp_last_step", { mode: "number" }),
    /** SHA-256 hashes of unused recovery codes. */
    recoveryCodeHashes: jsonb("recovery_code_hashes").$type<string[]>().notNull().default([]),
    disabledAt: ts("disabled_at"),
    lastLoginAt: ts("last_login_at"),
    createdAt: created(),
  },
  (t) => [uniqueIndex("users_email_key").on(t.email)],
);

export const sessions = pgTable(
  "sessions",
  {
    /** SHA-256 of the cookie token; the token itself is never stored. */
    tokenHash: text("token_hash").primaryKey(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    mfaVerifiedAt: ts("mfa_verified_at"),
    expiresAt: ts("expires_at").notNull(),
    lastSeenAt: ts("last_seen_at").notNull().defaultNow(),
    createdAt: created(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const loginTokens = pgTable("login_tokens", {
  tokenHash: text("token_hash").primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  purpose: text("purpose", { enum: ["portal", "admin"] }).notNull(),
  expiresAt: ts("expires_at").notNull(),
  usedAt: ts("used_at"),
  createdAt: created(),
});

export const families = pgTable(
  "families",
  {
    id: id(),
    displayName: text("display_name").notNull(),
    serviceAddress: text("service_address"),
    billingAddress: text("billing_address"),
    preferredContact: text("preferred_contact", { enum: ["email", "phone", "text"] }).notNull().default("email"),
    agreementStart: date("agreement_start"),
    agreementEnd: date("agreement_end"),
    paymentTermsDays: integer("payment_terms_days").notNull().default(7),
    billingFrequency: text("billing_frequency", { enum: ["weekly", "biweekly", "monthly", "per_service", "custom"] })
      .notNull()
      .default("weekly"),
    autoApplyCredit: boolean("auto_apply_credit").notNull().default(true),
    notifyAppointments: boolean("notify_appointments").notNull().default(true),
    sendReminders: boolean("send_reminders").notNull().default(true),
    emailInvoices: boolean("email_invoices").notNull().default(true),
    /**
     * Contract terms for reference while billing (minimums, rest periods, extended
     * hours, cancellation). Shown to Ellie; never applied automatically.
     */
    terms: jsonb("terms")
      .$type<{ minimumMinutes?: number | null; restPeriod?: string; extendedHours?: string; cancellation?: string; other?: string }>()
      .notNull()
      .default({}),
    privateNotes: text("private_notes"),
    archivedAt: ts("archived_at"),
    createdAt: created(),
    updatedAt: updated(),
  },
  (t) => [index("families_archived_idx").on(t.archivedAt)],
);

/** Adults connected to a household. With an access level other than "none", a member may sign in. */
export const familyMembers = pgTable(
  "family_members",
  {
    id: id(),
    familyId: uuid("family_id").notNull().references(() => families.id),
    name: text("name").notNull(),
    email: text("email"),
    phone: text("phone"),
    isPrimary: boolean("is_primary").notNull().default(false),
    access: text("access", { enum: ["full", "calendar", "billing", "none"] }).notNull().default("full"),
    userId: uuid("user_id").references(() => users.id),
    acceptedAt: ts("accepted_at"),
    revokedAt: ts("revoked_at"),
    createdAt: created(),
  },
  (t) => [
    index("family_members_family_idx").on(t.familyId),
    index("family_members_user_idx").on(t.userId),
    uniqueIndex("family_members_family_user_key").on(t.familyId, t.userId).where(sql`${t.userId} is not null`),
  ],
);

export const invitations = pgTable("invitations", {
  tokenHash: text("token_hash").primaryKey(),
  memberId: uuid("member_id").notNull().references(() => familyMembers.id),
  expiresAt: ts("expires_at").notNull(),
  usedAt: ts("used_at"),
  revokedAt: ts("revoked_at"),
  createdAt: created(),
});

// ---------------------------------------------------------------------------
// Services and rates

export const BILLING_UNITS = ["hour", "flat", "session", "day", "overnight", "quantity", "package"] as const;
export type BillingUnit = (typeof BILLING_UNITS)[number];

export const services = pgTable("services", {
  id: id(),
  name: text("name").notNull(),
  description: text("description"),
  defaultRateCents: integer("default_rate_cents").notNull().default(0),
  unit: text("unit", { enum: BILLING_UNITS }).notNull().default("hour"),
  minimumMinutes: integer("minimum_minutes"),
  /** 0–5: a tasteful tone for the admin calendar. */
  tone: integer("tone").notNull().default(0),
  sortOrder: integer("sort_order").notNull().default(0),
  archivedAt: ts("archived_at"),
  createdAt: created(),
});

export const familyRates = pgTable(
  "family_rates",
  {
    id: id(),
    familyId: uuid("family_id").notNull().references(() => families.id),
    serviceId: uuid("service_id").notNull().references(() => services.id),
    rateCents: integer("rate_cents").notNull(),
    note: text("note"),
    createdAt: created(),
  },
  (t) => [uniqueIndex("family_rates_key").on(t.familyId, t.serviceId), check("family_rates_nonneg", sql`${t.rateCents} >= 0`)],
);

// ---------------------------------------------------------------------------
// Scheduling

export interface RecurrenceRule {
  /** Weeks between occurrences (1 = weekly, 2 = every other week). */
  interval: number;
  /** ISO weekdays, 1 = Monday … 7 = Sunday. */
  weekdays: number[];
  /** Last date (inclusive), local. */
  until: string;
}

export const recurrenceSeries = pgTable("recurrence_series", {
  id: id(),
  familyId: uuid("family_id").notNull().references(() => families.id),
  rule: jsonb("rule").$type<RecurrenceRule>().notNull(),
  /** First local date of the series. */
  startDate: date("start_date").notNull(),
  /** Local wall-clock start "HH:MM" and duration; an end before the start means overnight. */
  startTime: text("start_time").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  timezone: text("timezone").notNull().default("America/Los_Angeles"),
  createdAt: created(),
});

export const SCHEDULE_STATUSES = ["tentative", "confirmed", "completed", "cancelled"] as const;
export const BLOCK_BILLING_STATUSES = ["not_ready", "ready", "invoiced", "non_billable"] as const;

export const supportBlocks = pgTable(
  "support_blocks",
  {
    id: id(),
    familyId: uuid("family_id").notNull().references(() => families.id),
    seriesId: uuid("series_id").references(() => recurrenceSeries.id),
    /** Local date this occurrence belongs to within its series. */
    occurrenceDate: date("occurrence_date"),
    /** Edited individually; series edits leave it alone. */
    detached: boolean("detached").notNull().default(false),
    serviceId: uuid("service_id").references(() => services.id),
    customServiceName: text("custom_service_name"),
    startsAt: ts("starts_at").notNull(),
    endsAt: ts("ends_at").notNull(),
    timezone: text("timezone").notNull().default("America/Los_Angeles"),
    location: text("location"),
    familyNotes: text("family_notes"),
    privateNotes: text("private_notes"),
    /** Appointment-level override of the family/service rate. */
    rateOverrideCents: integer("rate_override_cents"),
    flatFeeCents: integer("flat_fee_cents"),
    actualStartsAt: ts("actual_starts_at"),
    actualEndsAt: ts("actual_ends_at"),
    scheduleStatus: text("schedule_status", { enum: SCHEDULE_STATUSES }).notNull().default("confirmed"),
    billingStatus: text("billing_status", { enum: BLOCK_BILLING_STATUSES }).notNull().default("not_ready"),
    createdAt: created(),
    updatedAt: updated(),
  },
  (t) => [
    index("support_blocks_family_time_idx").on(t.familyId, t.startsAt),
    index("support_blocks_time_idx").on(t.startsAt),
    index("support_blocks_series_idx").on(t.seriesId),
    uniqueIndex("support_blocks_series_occurrence_key").on(t.seriesId, t.occurrenceDate).where(sql`${t.seriesId} is not null`),
    check("support_blocks_order", sql`${t.endsAt} > ${t.startsAt}`),
  ],
);

export const SEGMENT_KINDS = ["active", "rest", "break", "sibling", "extended", "custom", "flat_fee", "cancellation", "discount"] as const;
export type SegmentKind = (typeof SEGMENT_KINDS)[number];

/** Billable parts of a support block, each with its own time range and rate. */
export const blockSegments = pgTable(
  "block_segments",
  {
    id: id(),
    blockId: uuid("block_id").notNull().references(() => supportBlocks.id, { onDelete: "cascade" }),
    sortOrder: integer("sort_order").notNull().default(0),
    kind: text("kind", { enum: SEGMENT_KINDS }).notNull().default("active"),
    description: text("description").notNull(),
    startsAt: ts("starts_at"),
    endsAt: ts("ends_at"),
    /** Hourly rate for timed segments; null for flat amounts. */
    rateCents: integer("rate_cents"),
    /** Computed for timed segments, entered for flat ones; discounts are negative. */
    amountCents: integer("amount_cents").notNull(),
    billable: boolean("billable").notNull().default(true),
    createdAt: created(),
  },
  (t) => [index("block_segments_block_idx").on(t.blockId)],
);

// ---------------------------------------------------------------------------
// Invoices

export const invoices = pgTable(
  "invoices",
  {
    id: id(),
    familyId: uuid("family_id").notNull().references(() => families.id),
    kind: text("kind", { enum: ["services", "advance"] }).notNull().default("services"),
    /** Assigned at issue, e.g. EC-2027-0001. */
    number: text("number"),
    status: text("status", { enum: ["draft", "issued", "void"] }).notNull().default("draft"),
    issueDate: date("issue_date"),
    dueDate: date("due_date"),
    periodStart: date("period_start"),
    periodEnd: date("period_end"),
    message: text("message"),
    paymentInstructions: text("payment_instructions"),
    privateNotes: text("private_notes"),
    subtotalCents: integer("subtotal_cents").notNull().default(0),
    discountCents: integer("discount_cents").notNull().default(0),
    totalCents: integer("total_cents").notNull().default(0),
    /** Credit the draft plans to apply; consumed only at issue. */
    plannedCreditCents: integer("planned_credit_cents").notNull().default(0),
    /** Credit actually applied at issue (ledger is the source of truth). */
    creditAppliedCents: integer("credit_applied_cents").notNull().default(0),
    snapshot: jsonb("snapshot").$type<InvoiceSnapshot>(),
    replacesInvoiceId: uuid("replaces_invoice_id"),
    issuedAt: ts("issued_at"),
    sentAt: ts("sent_at"),
    voidedAt: ts("voided_at"),
    voidReason: text("void_reason"),
    createdAt: created(),
    updatedAt: updated(),
  },
  (t) => [
    uniqueIndex("invoices_number_key").on(t.number).where(sql`${t.number} is not null`),
    index("invoices_family_idx").on(t.familyId, t.status),
    check("invoices_number_when_issued", sql`${t.status} = 'draft' or ${t.number} is not null`),
  ],
);

export interface InvoiceSnapshot {
  number: string;
  issueDate: string;
  dueDate: string | null;
  periodStart: string | null;
  periodEnd: string | null;
  kind: "services" | "advance";
  billedTo: { name: string; lines: string[] };
  business: BusinessDetails;
  lines: {
    sortOrder: number;
    kind: string;
    serviceDate: string | null;
    description: string;
    detail: string | null;
    quantityMilli: number | null;
    unitLabel: string | null;
    rateCents: number | null;
    amountCents: number;
  }[];
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
  creditAppliedCents: number;
  creditBalanceBeforeCents: number | null;
  creditBalanceAfterCents: number | null;
  amountDueCents: number;
  message: string | null;
  paymentInstructions: string | null;
}

export interface BusinessDetails {
  name: string;
  descriptor: string;
  email: string;
  phone: string;
  addressLines: string[];
  website: string;
}

export const invoiceLines = pgTable(
  "invoice_lines",
  {
    id: id(),
    invoiceId: uuid("invoice_id").notNull().references(() => invoices.id, { onDelete: "cascade" }),
    sortOrder: integer("sort_order").notNull().default(0),
    kind: text("kind", { enum: ["service", "fee", "discount", "adjustment", "advance"] }).notNull().default("service"),
    serviceDate: date("service_date"),
    description: text("description").notNull(),
    detail: text("detail"),
    quantityMilli: integer("quantity_milli"),
    unitLabel: text("unit_label"),
    rateCents: integer("rate_cents"),
    amountCents: integer("amount_cents").notNull(),
    blockId: uuid("block_id").references(() => supportBlocks.id),
    segmentId: uuid("segment_id").references(() => blockSegments.id),
    /** True while this line holds the segment (drafts and issued invoices); released on void or delete. */
    claimsSegment: boolean("claims_segment").notNull().default(false),
  },
  (t) => [
    index("invoice_lines_invoice_idx").on(t.invoiceId),
    // A billing segment can be held by at most one live invoice line.
    uniqueIndex("invoice_lines_segment_claim_key").on(t.segmentId).where(sql`${t.claimsSegment}`),
  ],
);

export const invoiceCounters = pgTable("invoice_counters", {
  scope: text("scope").primaryKey(),
  next: integer("next").notNull().default(1),
});

export const documents = pgTable(
  "documents",
  {
    id: id(),
    familyId: uuid("family_id").notNull().references(() => families.id),
    kind: text("kind", { enum: ["invoice_original", "receipt"] }).notNull(),
    invoiceId: uuid("invoice_id").references(() => invoices.id),
    paymentId: uuid("payment_id"),
    filename: text("filename").notNull(),
    sha256: text("sha256").notNull(),
    bytes: bytea("bytes").notNull(),
    createdAt: created(),
  },
  (t) => [
    uniqueIndex("documents_invoice_original_key").on(t.invoiceId).where(sql`${t.kind} = 'invoice_original'`),
    uniqueIndex("documents_receipt_key").on(t.paymentId).where(sql`${t.kind} = 'receipt'`),
  ],
);

// ---------------------------------------------------------------------------
// Payments, credit and refunds

export const PAYMENT_METHODS = ["stripe", "zelle", "check", "cash", "bank_transfer", "other"] as const;

export const payments = pgTable(
  "payments",
  {
    id: id(),
    familyId: uuid("family_id").notNull().references(() => families.id),
    method: text("method", { enum: PAYMENT_METHODS }).notNull(),
    status: text("status", { enum: ["processing", "succeeded", "failed", "reversed"] }).notNull(),
    amountCents: integer("amount_cents").notNull(),
    feeCents: integer("fee_cents"),
    receivedOn: date("received_on").notNull(),
    reference: text("reference"),
    privateNotes: text("private_notes"),
    /** Receipt number, assigned on success, e.g. R-2027-0001. */
    receiptNumber: text("receipt_number"),
    stripeCheckoutSessionId: text("stripe_checkout_session_id"),
    stripePaymentIntentId: text("stripe_payment_intent_id"),
    /** Set on the reversing entry of a corrected external payment. */
    reversesPaymentId: uuid("reverses_payment_id"),
    disputed: boolean("disputed").notNull().default(false),
    createdBy: uuid("created_by").references(() => users.id),
    createdAt: created(),
    succeededAt: ts("succeeded_at"),
  },
  (t) => [
    uniqueIndex("payments_checkout_key").on(t.stripeCheckoutSessionId).where(sql`${t.stripeCheckoutSessionId} is not null`),
    uniqueIndex("payments_intent_key").on(t.stripePaymentIntentId).where(sql`${t.stripePaymentIntentId} is not null`),
    uniqueIndex("payments_reverses_key").on(t.reversesPaymentId).where(sql`${t.reversesPaymentId} is not null`),
    uniqueIndex("payments_receipt_key").on(t.receiptNumber).where(sql`${t.receiptNumber} is not null`),
    index("payments_family_idx").on(t.familyId, t.receivedOn),
    check("payments_positive", sql`${t.amountCents} > 0`),
  ],
);

/** How a payment is divided between invoices. Unallocated remainders go to prepaid credit. */
export const paymentAllocations = pgTable(
  "payment_allocations",
  {
    id: id(),
    paymentId: uuid("payment_id").notNull().references(() => payments.id),
    invoiceId: uuid("invoice_id").notNull().references(() => invoices.id),
    amountCents: integer("amount_cents").notNull(),
    createdAt: created(),
  },
  (t) => [index("payment_allocations_invoice_idx").on(t.invoiceId), uniqueIndex("payment_allocations_key").on(t.paymentId, t.invoiceId)],
);

export const paymentAttempts = pgTable(
  "payment_attempts",
  {
    id: id(),
    familyId: uuid("family_id").notNull().references(() => families.id),
    invoiceId: uuid("invoice_id").notNull().references(() => invoices.id),
    amountCents: integer("amount_cents").notNull(),
    status: text("status", { enum: ["creating", "open", "complete", "expired", "failed"] }).notNull().default("creating"),
    stripeSessionId: text("stripe_session_id"),
    url: text("url"),
    expiresAt: ts("expires_at"),
    createdBy: uuid("created_by").references(() => users.id),
    createdAt: created(),
  },
  (t) => [
    // One live checkout per invoice at a time.
    uniqueIndex("payment_attempts_open_key").on(t.invoiceId).where(sql`${t.status} in ('creating', 'open')`),
    uniqueIndex("payment_attempts_session_key").on(t.stripeSessionId).where(sql`${t.stripeSessionId} is not null`),
  ],
);

export const refunds = pgTable(
  "refunds",
  {
    id: id(),
    paymentId: uuid("payment_id").notNull().references(() => payments.id),
    invoiceId: uuid("invoice_id").references(() => invoices.id),
    amountCents: integer("amount_cents").notNull(),
    status: text("status", { enum: ["pending", "succeeded", "failed"] }).notNull().default("succeeded"),
    reason: text("reason"),
    stripeRefundId: text("stripe_refund_id"),
    refundedOn: date("refunded_on").notNull(),
    createdBy: uuid("created_by").references(() => users.id),
    createdAt: created(),
  },
  (t) => [
    uniqueIndex("refunds_stripe_key").on(t.stripeRefundId).where(sql`${t.stripeRefundId} is not null`),
    check("refunds_positive", sql`${t.amountCents} > 0`),
  ],
);

export const LEDGER_TYPES = [
  "opening",
  "advance_payment",
  "overpayment",
  "applied",
  "application_reversal",
  "refund",
  "adjustment",
  "reversal",
] as const;
export type LedgerType = (typeof LEDGER_TYPES)[number];

/** Append-only prepaid credit ledger. The balance is the sum of entries; nothing is edited. */
export const creditLedger = pgTable(
  "credit_ledger",
  {
    id: id(),
    familyId: uuid("family_id").notNull().references(() => families.id),
    entryType: text("entry_type", { enum: LEDGER_TYPES }).notNull(),
    /** Positive adds credit, negative consumes it. */
    amountCents: integer("amount_cents").notNull(),
    effectiveDate: date("effective_date").notNull(),
    description: text("description").notNull(),
    invoiceId: uuid("invoice_id").references(() => invoices.id),
    paymentId: uuid("payment_id").references(() => payments.id),
    reversesEntryId: uuid("reverses_entry_id"),
    createdBy: uuid("created_by").references(() => users.id),
    createdAt: created(),
  },
  (t) => [
    index("credit_ledger_family_idx").on(t.familyId, t.createdAt),
    uniqueIndex("credit_ledger_reverses_key").on(t.reversesEntryId).where(sql`${t.reversesEntryId} is not null`),
    check("credit_ledger_nonzero", sql`${t.amountCents} <> 0`),
  ],
);

// ---------------------------------------------------------------------------
// Infrastructure

export const stripeEvents = pgTable("stripe_events", {
  id: text("id").primaryKey(),
  type: text("type").notNull(),
  objectId: text("object_id"),
  receivedAt: ts("received_at").notNull().defaultNow(),
  processedAt: ts("processed_at"),
  error: text("error"),
});

export const emailDeliveries = pgTable(
  "email_deliveries",
  {
    id: id(),
    dedupeKey: text("dedupe_key").notNull(),
    template: text("template").notNull(),
    toEmail: text("to_email").notNull(),
    familyId: uuid("family_id").references(() => families.id),
    subject: text("subject").notNull(),
    status: text("status", { enum: ["pending", "sent", "failed", "suppressed"] }).notNull().default("pending"),
    providerId: text("provider_id"),
    attempts: integer("attempts").notNull().default(0),
    lastError: text("last_error"),
    createdAt: created(),
    sentAt: ts("sent_at"),
  },
  (t) => [uniqueIndex("email_deliveries_dedupe_key").on(t.dedupeKey), index("email_deliveries_family_idx").on(t.familyId)],
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    actorUserId: uuid("actor_user_id"),
    action: text("action").notNull(),
    entity: text("entity").notNull(),
    entityId: text("entity_id"),
    familyId: uuid("family_id"),
    /** Identifiers and amounts only; never notes, addresses or family details. */
    details: jsonb("details").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: created(),
  },
  (t) => [index("audit_logs_family_idx").on(t.familyId, t.createdAt)],
);

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").$type<unknown>().notNull(),
  updatedAt: updated(),
});

export const rateLimits = pgTable(
  "rate_limits",
  {
    key: text("key").notNull(),
    windowStart: ts("window_start").notNull(),
    count: integer("count").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.key, t.windowStart] })],
);
