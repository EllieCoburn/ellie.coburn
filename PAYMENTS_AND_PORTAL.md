# PAYMENTS_AND_PORTAL.md: the family portal, invoicing and Stripe payments

Internal. How the portal works, how to set it up, and what's still to decide. Built
2026-12-20 from Ellie's decisions. Development and Preview only until Ellie approves
production; no live payments until she says so.

## What it is

- **The practice's own records** (Neon PostgreSQL): families, portal members, service
  agreements (with each family's own rate, preferential pricing and prepaid hours),
  scheduled sessions, invoices, an append-only prepaid credit ledger, payments, and an
  admin audit log. Schema: `db/migrations/`.
- **Stripe is only the payment processor.** Checkout Sessions in one-time payment mode:
  cards (with Apple Pay and Google Pay) and ACH Direct Debit. No Stripe Invoicing,
  Billing, subscriptions, `invoice_creation` or Stripe Tax. Amounts always come from
  the database.
- **Families** (`/portal`): invitation-only, passwordless sign-in by one-time email link.
  They see their invoices, payments, sessions and their own arrangement terms, and pay
  invoices online. No family can see another's records.
- **Ellie** (`/admin`): email link plus an authenticator-app code (TOTP), with
  single-use recovery codes. Families, members and invitations, agreements, sessions,
  invoices (draft, issue, void), offline payments, credit adjustments, and a list of
  payments to review (refunds, disputes, overpayments, mismatches).

## How money flows

1. Ellie drafts an invoice (services, prepaid arrangement or advance payment) and issues
   it. Issuing numbers it (EC-0001…) and, for services, applies prepaid credit first:
   the arrangement's own credit, then general credit.
2. The family presses **Pay Invoice**; the server creates a Checkout Session for the
   amount due (idempotency key per attempt) and sends them to Stripe.
3. The webhook (`/api/stripe/webhook`) verifies Stripe's signature, records the event id
   and applies it in one transaction, so a repeated event does nothing:
   - `checkout.session.completed`, paid → card payment settled, invoice paid.
   - `checkout.session.completed`, unpaid → ACH processing (3–5 business days).
   - `checkout.session.async_payment_succeeded` → ACH settled.
   - `checkout.session.async_payment_failed` → failed; the invoice stays open.
   - `checkout.session.expired` → the abandoned attempt is canceled.
   - `charge.refunded` → refund recorded; refunded prepaid credit is removed.
   - `charge.dispute.created` → flagged for review.
4. Paying a prepaid arrangement or advance invoice adds credit to the ledger (once per
   payment). Credit from an arrangement is used only for that arrangement's invoices, so
   prepaid hours never move between services without Ellie's decision.
5. The return page and portal show what the database says, never "success" merely
   because the family came back from Stripe.

Refunds are issued in the Stripe Dashboard; the webhook brings them into the portal.

## Environment variables

Add locally in `.env.local` and in Vercel under **Development** and **Preview** only.
Ellie enters every secret value herself. Placeholders are in `.env.example`.

| Variable | What |
|---|---|
| `DATABASE_URL` | Neon pooled connection string (a new project in Ellie's own Neon account) |
| `DATABASE_URL_UNPOOLED` | Neon direct connection string, for `scripts/migrate.mjs` |
| `PORTAL_SESSION_SECRET` | 32+ random characters |
| `MFA_ENCRYPTION_KEY` | 32 random bytes, base64 |
| `ADMIN_EMAILS` | Ellie's admin address(es), comma-separated |
| `STRIPE_SECRET_KEY` | Sandbox restricted key, `rk_test_…` |
| `STRIPE_WEBHOOK_SECRET` | `whsec_…` from the sandbox webhook endpoint |
| `PORTAL_FROM_EMAIL` | Optional; defaults to `INQUIRY_FROM_EMAIL` |
| `RESEND_API_KEY` | Already used by the inquiry form |
| `ALLOW_LIVE_PAYMENTS` | Leave unset |

Generate the two random values with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"  # PORTAL_SESSION_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"     # MFA_ENCRYPTION_KEY
```

## Setup steps (Ellie)

1. **Stripe (sandbox):** in the practice's own Stripe account (never Yalla's), open a
   sandbox. Confirm the account name is the practice's.
   - Settings → Payment methods: turn on Cards, Apple Pay, Google Pay and ACH Direct
     Debit. Other methods can stay off; the code only allows card and US bank account.
   - Developers → API keys → create a **restricted key** with: Checkout Sessions
     (write), Customers (write), PaymentIntents (read), Charges (read), Refunds (read).
   - Developers → Webhooks → add endpoint `https://<preview-domain>/api/stripe/webhook`
     with the six events above; copy its signing secret.
   - Settings → Emails: leave Stripe's customer receipt emails off (the portal sends its
     own receipt).
   - Stripe Tax stays off.
2. **Neon:** create a new project in Ellie's own Neon account (not shared with Yalla),
   then run `node --env-file=.env.local scripts/migrate.mjs` with its connection strings.
3. **Vercel:** add the variables above to Development and Preview.
4. **First sign-in:** visit `/admin/sign-in`, use the emailed link, set up the
   authenticator app, and save the recovery codes.
5. **Test** with Stripe's test cards and test bank accounts, and send test webhook
   events from the Dashboard (or `stripe trigger`) to the Preview endpoint.

## Local development

`DATABASE_URL=pglite:./.data/portal` runs an in-process PostgreSQL (no Neon needed).
`node scripts/seed-portal-demo.mjs` adds a fictional demo family. Without Resend
configured, development prints sign-in links in the terminal. Tests (`npm test`) use
an in-memory database and a fake Stripe client; no network.

## Before production (needs Ellie's approval)

- Ellie reviews and approves the portal pages, emails and the draft Privacy and Terms
  wording (`portalLegalDraft` in `src/content/legal.ts`), with professional review. The
  current Privacy page says the site sets no cookies; that changes once the portal is
  live.
- Live Stripe account checks (business details, bank account), live restricted key,
  live webhook endpoint, then `ALLOW_LIVE_PAYMENTS=true` in Production only.
- A shared rate limiter (the in-memory one is per server instance).
- Decide the open questions below.

## Open questions for Ellie

1. Prepaid credit: expiry, refunds of unused credit, and cancellation terms (they belong
   in the service agreement and Terms).
2. Whether ACH should be offered for every invoice, or only above an amount.
3. Due dates: a default (for example, 14 days) or set per invoice (current behavior).
4. Whether families should receive an email when an invoice is issued (not built yet;
   today they see it in the portal).
