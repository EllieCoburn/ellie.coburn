-- Family portal: families, agreements, scheduling, invoices, prepaid credit, payments,
-- Stripe webhook events, authentication and the admin audit log.
--
-- Conventions
-- * Money is stored in whole US cents (integer). Never floats.
-- * Hours are stored in hundredths of an hour (integer): 1.5 hours = 150.
-- * Discounts are stored in basis points (integer): 5% = 500.
-- * Every family-owned row carries family_id, and every portal query filters by it.

CREATE TABLE families (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name       text NOT NULL CHECK (length(display_name) BETWEEN 1 AND 120),
  stripe_customer_id text UNIQUE,
  archived_at        timestamptz,
  created_at         timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE family_members (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id   uuid NOT NULL REFERENCES families(id),
  email       text NOT NULL CHECK (email = lower(email) AND length(email) BETWEEN 3 AND 254),
  name        text NOT NULL CHECK (length(name) BETWEEN 1 AND 120),
  status      text NOT NULL DEFAULT 'invited' CHECK (status IN ('invited', 'active', 'revoked')),
  invited_at  timestamptz NOT NULL DEFAULT now(),
  accepted_at timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);
-- One portal account per email address across the whole practice.
CREATE UNIQUE INDEX family_members_email_key ON family_members (email);
CREATE INDEX family_members_family_idx ON family_members (family_id);

-- A service agreement. Prepaid arrangements carry the family's own negotiated terms,
-- which only that family (and Ellie) can see.
CREATE TABLE service_agreements (
  id                     uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id              uuid NOT NULL REFERENCES families(id),
  title                  text NOT NULL CHECK (length(title) BETWEEN 1 AND 160),
  kind                   text NOT NULL CHECK (kind IN ('hourly', 'prepaid')),
  service_slugs          text[] NOT NULL DEFAULT '{}',
  standard_rate_cents    integer NOT NULL CHECK (standard_rate_cents >= 0),
  discount_bps           integer NOT NULL DEFAULT 0 CHECK (discount_bps BETWEEN 0 AND 10000),
  rate_cents             integer NOT NULL CHECK (rate_cents >= 0),
  prepaid_hours_x100     integer CHECK (prepaid_hours_x100 IS NULL OR prepaid_hours_x100 > 0),
  prepaid_total_cents    integer CHECK (prepaid_total_cents IS NULL OR prepaid_total_cents >= 0),
  starts_on              date,
  ends_on                date,
  notes                  text,
  status                 text NOT NULL DEFAULT 'active' CHECK (status IN ('draft', 'active', 'completed', 'canceled')),
  created_at             timestamptz NOT NULL DEFAULT now(),
  CHECK (kind = 'hourly' OR (prepaid_hours_x100 IS NOT NULL AND prepaid_total_cents IS NOT NULL))
);
CREATE INDEX service_agreements_family_idx ON service_agreements (family_id);

CREATE TABLE scheduled_sessions (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id      uuid NOT NULL REFERENCES families(id),
  agreement_id   uuid REFERENCES service_agreements(id),
  service_slug   text NOT NULL,
  starts_at      timestamptz NOT NULL,
  duration_x100  integer NOT NULL CHECK (duration_x100 > 0 AND duration_x100 <= 2400),
  status         text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'canceled')),
  notes          text,
  invoice_id     uuid,
  created_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX scheduled_sessions_family_idx ON scheduled_sessions (family_id, starts_at);

CREATE SEQUENCE invoice_number_seq START 1;

-- kind: 'services' bills work; 'arrangement' collects a prepaid arrangement and credits
-- the family's balance for that agreement; 'advance' collects an advance payment and
-- credits the family's general balance.
CREATE TABLE invoices (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id            uuid NOT NULL REFERENCES families(id),
  agreement_id         uuid REFERENCES service_agreements(id),
  kind                 text NOT NULL DEFAULT 'services' CHECK (kind IN ('services', 'arrangement', 'advance')),
  number               text UNIQUE,
  status               text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'open', 'paid', 'void')),
  total_cents          integer NOT NULL DEFAULT 0 CHECK (total_cents >= 0),
  credit_applied_cents integer NOT NULL DEFAULT 0 CHECK (credit_applied_cents >= 0),
  amount_paid_cents    integer NOT NULL DEFAULT 0 CHECK (amount_paid_cents >= 0),
  memo                 text,
  issued_at            timestamptz,
  due_on               date,
  paid_at              timestamptz,
  voided_at            timestamptz,
  created_at           timestamptz NOT NULL DEFAULT now(),
  CHECK (kind <> 'arrangement' OR agreement_id IS NOT NULL),
  CHECK (status = 'draft' OR number IS NOT NULL)
);
CREATE INDEX invoices_family_idx ON invoices (family_id, created_at DESC);

ALTER TABLE scheduled_sessions ADD CONSTRAINT scheduled_sessions_invoice_fk FOREIGN KEY (invoice_id) REFERENCES invoices(id);

CREATE TABLE invoice_lines (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id        uuid NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  position          integer NOT NULL,
  description       text NOT NULL CHECK (length(description) BETWEEN 1 AND 200),
  service_slug      text,
  quantity_x100     integer NOT NULL CHECK (quantity_x100 > 0),
  unit_amount_cents integer NOT NULL CHECK (unit_amount_cents >= 0),
  amount_cents      integer NOT NULL CHECK (amount_cents >= 0),
  session_id        uuid REFERENCES scheduled_sessions(id)
);
CREATE INDEX invoice_lines_invoice_idx ON invoice_lines (invoice_id, position);

CREATE TABLE payments (
  id                         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id                  uuid NOT NULL REFERENCES families(id),
  invoice_id                 uuid NOT NULL REFERENCES invoices(id),
  amount_cents               integer NOT NULL CHECK (amount_cents > 0),
  currency                   text NOT NULL DEFAULT 'usd' CHECK (currency = 'usd'),
  method                     text CHECK (method IN ('card', 'us_bank_account', 'check', 'bank_transfer', 'cash', 'other')),
  source                     text NOT NULL CHECK (source IN ('stripe', 'offline')),
  status                     text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'succeeded', 'failed', 'canceled')),
  amount_refunded_cents      integer NOT NULL DEFAULT 0 CHECK (amount_refunded_cents >= 0),
  disputed                   boolean NOT NULL DEFAULT false,
  needs_review               text,
  stripe_checkout_session_id text UNIQUE,
  stripe_payment_intent_id   text UNIQUE,
  checkout_url               text,
  checkout_expires_at        timestamptz,
  reference                  text,
  created_at                 timestamptz NOT NULL DEFAULT now(),
  settled_at                 timestamptz,
  updated_at                 timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX payments_family_idx ON payments (family_id, created_at DESC);
CREATE INDEX payments_invoice_idx ON payments (invoice_id);

-- Prepaid credit, append-only. A family's balance is the sum of its entries.
-- agreement_id set: credit belongs to that prepaid arrangement and is only applied to
-- invoices for the same agreement. NULL: general credit from an advance payment.
CREATE TABLE ledger_entries (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id    uuid NOT NULL REFERENCES families(id),
  agreement_id uuid REFERENCES service_agreements(id),
  kind         text NOT NULL CHECK (kind IN ('credit_purchase', 'credit_applied', 'refund', 'adjustment')),
  amount_cents integer NOT NULL CHECK (amount_cents <> 0),
  invoice_id   uuid REFERENCES invoices(id),
  payment_id   uuid REFERENCES payments(id),
  memo         text,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ledger_entries_family_idx ON ledger_entries (family_id, created_at);
-- A payment buys credit at most once.
CREATE UNIQUE INDEX ledger_entries_purchase_key ON ledger_entries (payment_id) WHERE kind = 'credit_purchase';

-- Stripe events already applied. Inserted in the same transaction as the change.
CREATE TABLE stripe_events (
  id           text PRIMARY KEY,
  type         text NOT NULL,
  livemode     boolean NOT NULL,
  processed_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE admins (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email              text NOT NULL UNIQUE CHECK (email = lower(email)),
  mfa_secret_enc     text,
  mfa_enabled_at     timestamptz,
  mfa_last_step      bigint,
  created_at         timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE admin_recovery_codes (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id   uuid NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  code_hash  text NOT NULL,
  used_at    timestamptz
);
CREATE INDEX admin_recovery_codes_admin_idx ON admin_recovery_codes (admin_id);

-- One-time links. Only a keyed hash of the token is stored.
CREATE TABLE auth_tokens (
  token_hash  text PRIMARY KEY,
  purpose     text NOT NULL CHECK (purpose IN ('family_sign_in', 'invitation', 'admin_sign_in')),
  member_id   uuid REFERENCES family_members(id) ON DELETE CASCADE,
  admin_email text,
  expires_at  timestamptz NOT NULL,
  used_at     timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now(),
  CHECK ((purpose = 'admin_sign_in') = (admin_email IS NOT NULL)),
  CHECK ((purpose = 'admin_sign_in') = (member_id IS NULL))
);

CREATE TABLE user_sessions (
  token_hash      text PRIMARY KEY,
  kind            text NOT NULL CHECK (kind IN ('family', 'admin')),
  member_id       uuid REFERENCES family_members(id) ON DELETE CASCADE,
  family_id       uuid REFERENCES families(id),
  admin_id        uuid REFERENCES admins(id) ON DELETE CASCADE,
  mfa_verified_at timestamptz,
  expires_at      timestamptz NOT NULL,
  revoked_at      timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  CHECK ((kind = 'family') = (member_id IS NOT NULL AND family_id IS NOT NULL)),
  CHECK ((kind = 'admin') = (admin_id IS NOT NULL))
);

CREATE TABLE audit_log (
  id         bigserial PRIMARY KEY,
  actor      text NOT NULL,
  action     text NOT NULL,
  subject_id text,
  detail     jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
