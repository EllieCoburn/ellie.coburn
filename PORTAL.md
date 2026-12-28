# PORTAL.md: Family Portal and administration

Internal guide to the private Family Portal (`/portal`) and Ellie's administration area
(`/admin`): what they do, how to set them up, and how they are kept safe. Built
2026-12-20. Visual rules are in DESIGN.md §17. Nothing here is published.

## What it does

**Families** (invitation only, a sign-in link by email, no passwords):
- Overview: next support, upcoming support, invoices due and prepaid credit (each shown
  only when there is something to show).
- Calendar: agenda (default on phones), week and month views, past support, details of
  each block, and calendar files (.ics) for one block or everything upcoming. View
  only; changes go to Ellie by email.
- Invoices: every issued invoice as issued, PDF downloads, online payment through Stripe
  Checkout, payments and receipts, prepaid credit history, and a yearly payment summary.
- Account: who can sign in for the household and, for adults with billing access,
  "Your Rates": the family's own agreed rate per service, with the standard rate and
  the preferential pricing percentage where it's lower (Ellie, 2026-12-20). Email
  preferences are set by Ellie on the family's profile.
- Each adult has Full, Calendar-only or Billing-only access.

**Ellie** (`/admin`, emailed sign-in link; a code from an authenticator app too only with `ADMIN_MFA=required`, off at her request 2026-12-28):
- Overview with what needs attention.
- Families: profile, services and rates, calendar, invoices, payments and credit,
  private notes, and access (invite, resend, revoke, archive).
- Calendar: agenda, day, week and month; filters; repeating support; overnights;
  completing support with actual times; billing segments (active, rest, additional
  child, breaks, fees, discounts).
- Invoices: from selected support, from a date range, blank, or an advance payment
  request. Builder with reordering and live totals, preview, issue, send, void, void and
  replace, duplicate. Numbers like `EC-2027-0001`.
- Weekly Billing: the Friday routine (below).
- Payments: Zelle, check, cash and bank transfer recorded by hand; refunds; corrections.
  Online payments are recorded only from Stripe's confirmation.
- Services: the catalog and standard rates (loaded from the approved rates in
  `src/content/pricing.ts`).
- Reports with CSV export, and payment summaries for any family and period.
- Settings: invoice details, payment instructions, reminders, recent email.

## Standing rules (built in)

- **Independent of Yalla.** Its own database, Stripe account, email sending and
  accounts. This cloud environment injects a Stripe key that belongs to Yalla
  ("Yalla Childcare", test mode): it is not used anywhere and must never be.
- **Nothing is sent automatically by default.** Invoices are issued and emailed only
  when Ellie presses the button. Payment reminders are off (0 days). Appointment
  reminders go only to families who keep them on.
- **Email is off until authorized.** `EMAIL_DELIVERY=log` (the default) records every
  message in Settings → Recent Email and sends nothing. Every confirmation says so
  ("Email is off (log mode), so nothing was sent"), and an invoice isn't marked
  emailed, so it can still be sent once email is live. `redirect` sends everything to
  one test address. `live` only with Ellie's authorization, in production.
- **Paid means confirmed.** Returning from Stripe never marks an invoice paid; only the
  signed webhook does. Amounts are computed on the server, never taken from the
  browser. No card details are stored.
- **Live Stripe keys are refused** (`sk_live_` and `rk_live_`) unless
  `STRIPE_ALLOW_LIVE=true`; with a live key and no flag, Pay buttons stay hidden.
- **Stripe only takes the payment,** through the official SDK
  (`src/server/billing/stripe.ts`, API `2026-12-16.endive`): Checkout in one-time
  payment mode, limited in code to cards (with Apple Pay and Google Pay) and ACH Direct
  Debit, whatever else the dashboard allows. No Stripe Invoicing, Billing,
  subscriptions, `invoice_creation`, Adaptive Pricing or Stripe Tax.
- **Privacy:** families can only reach their own records (tested); private notes
  (including the note on each family rate) and internal references never reach the
  portal, PDFs, calendar files or emails. A family's own rates appear only on its
  Account page, to its billing adults; Stripe metadata holds only internal ids; URLs hold only random ids; no family
  details are logged.
- **Records are kept.** Issued invoices are frozen (snapshot and original PDF) and are
  voided or replaced, never edited. Payments are reversed or refunded, never deleted.
  Prepaid credit is a ledger of entries. Changes are in an audit log.
- **No tax advice.** Reports and summaries are records, not statements about
  deductibility or reimbursement.
- **Figures are checked, not guessed.** An amount that doesn't read as dollars is
  refused with a message, never saved as $0 or as a blank rate. Support can be marked
  complete only once it has started. Asking to apply more credit than is available
  applies what there is and says how much.
- **Payment summaries count credit once.** Service invoices appear at their full total;
  payments (including prepayments) and any credit Ellie added by hand are listed
  separately, so invoiced minus payments minus credit adjustments is what's owed.
  Advance payment requests are listed without a charge.

## Setup (in order; each step needs Ellie)

1. **Database.** Create a Postgres database in an account in Ellie's name (for example
   Neon or Vercel Postgres; a free tier is enough to start). Not Yalla's.
2. **Secrets on Vercel** (Project → Settings → Environment Variables), for Production
   and Preview separately; see `.env.example`: `DATABASE_URL`, `AUTH_SECRET`
   (`openssl rand -base64 48`), `PORTAL_URL`, `EMAIL_DELIVERY=log`.
3. **Migrate:** automatic. The server applies pending migrations when it starts
   (`src/instrumentation.ts`), and Vercel's build (`scripts/vercel-build.mjs`) applies
   migrations on every Preview deployment that has `DATABASE_URL`, and on Production
   only when Ellie sets `MIGRATE_ON_DEPLOY=true` there. From a computer instead:
   `DATABASE_URL=… npm run db:migrate`.
4. **Ellie's account:** set `ADMIN_BOOTSTRAP_EMAIL` to her address in Vercel, redeploy,
   and ask for a sign-in link at /admin/login with that address. While no administrator
   exists, that address becomes one; afterwards the variable does nothing. (From a
   computer instead: `npm run admin:create -- <her email> "Ellie Coburn"`.) Open the
   link and she's in. (With `ADMIN_MFA=required`, she also adds a verification code
   to Passwords and saves the recovery codes.)
5. **Services:** Admin → Services → "Add My Services and Approved Rates". Check each
   rate and minimum.
6. **Invoice details:** Admin → Settings: business name, email, phone, address lines
   (a city and state is enough), prefix (`EC`), payment instructions. Ellie decides
   whether to list Zelle or check details there.
7. **Sending email:** portal mail uses the same Postmark server as the inquiry form
   (`POSTMARK_SERVER_TOKEN`, `POSTMARK_FROM_EMAIL`, `POSTMARK_FROM_NAME`,
   `POSTMARK_REPLY_TO`). Optional: `PORTAL_FROM_EMAIL` (another address on the verified
   domain) and `PORTAL_REPLY_TO`.
8. **Test email:** on Preview, set `EMAIL_DELIVERY=redirect` and `EMAIL_REDIRECT_TO` to
   Ellie's own address; invite a test household and check every message.
9. **Stripe account:** Ellie's own, for this practice's legal entity and bank account.
   Turn on cards, Apple Pay, Google Pay and ACH Direct Debit in the dashboard (the code
   offers only these). Leave Stripe Tax off and Stripe's own receipt emails off.
10. **Stripe test mode:** set `STRIPE_SECRET_KEY` to a restricted sandbox key
    (rk_test_…: Checkout Sessions write, Refunds write, PaymentIntents read, Charges
    read, Balance read), then add a webhook
    endpoint `https://<site>/api/stripe/webhook` with these events:
    `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
    `checkout.session.async_payment_failed`, `checkout.session.expired`,
    `refund.created`, `refund.updated`, `charge.dispute.created`,
    `charge.dispute.closed`. Put its signing secret in `STRIPE_WEBHOOK_SECRET`.
11. **Test payments:** pay a test invoice with Stripe's test card, a test bank account
    (it stays "Processing" until confirmed), and a declined card; refund one.
12. **Reminders:** set `CRON_SECRET`. `vercel.json` runs `/api/cron/reminders` daily at
    02:00 UTC (evening in San Diego).
13. **Privacy Policy and Terms:** they don't yet describe the portal, accounts, online
    payment or how long records are kept. Ellie (with legal review) decides the wording.
14. **Families:** add each household (Admin → Families → Add Family), their adults and
    access, any family rates and any opening prepaid balance.
15. **Invitations:** send from each family's Account Access tab once email is live.
16. **Go-live for email:** with Ellie's authorization, `EMAIL_DELIVERY=live` in
    Production only.
17. **Go-live for payments:** with Ellie's authorization, live keys, a live webhook
    endpoint and `STRIPE_ALLOW_LIVE=true` in Production only.
18. **Backups:** confirm the database provider's point-in-time recovery, and export
    the reports (CSV) at each year end.

## The Friday routine

Admin → Invoices → Weekly Billing:
1. **Mark Support Complete:** each finished block, with the actual times. Adjust the
   billing lines for overnights (active and rest), additional children or breaks.
2. **Create Drafts:** one draft per family from the week's completed support.
3. **Review and Issue:** open each draft, check it (Preview shows it as the family will
   see it), then issue the selected drafts, emailing them or not.

## Development

```bash
# local Postgres, then:
DATABASE_URL=postgres://…localhost…/ellie_dev npm run db:migrate
DATABASE_URL=… npm run db:seed:dev      # five fictional households, localhost only
DATABASE_URL=… AUTH_SECRET=… npm run admin:create -- admin@example.test "Dev Admin"
npm run dev                              # sign-in links print in the terminal
```

Fictional households (all `@example.test`): Rivera (weekly, pays by card), Nakamura
(large prepaid balance), Okafor (overnights with rest-rate lines, overdue), Lindqvist
(Zelle, partly paid), Haddad-Price (a calendar-only and a billing-only adult, opening
credit, unbilled support).

Tests (`npm test`) run against an in-memory Postgres with the real migrations, and
cover numbering and snapshots, double billing, overnight multi-rate billing, void and
replace, prepaid credit, partial and over-payment, the webhook-only paid flow with
duplicate, out-of-order, delayed (ACH) and failed events, refunds and disputes,
concurrency, sign-in tokens, invitations, MFA, family data isolation, email recipients
by access and PDFs. Stripe is replaced by a fake in tests; no test calls Stripe.

## Known limits

- No real Stripe, Postmark or production database has been connected: payments, email
  delivery and the webhook have been tested only with fakes and log mode.
- Reminders run once a day (Vercel's free plan allows no more).
- Families can't reschedule in the portal (by design); they contact Ellie.
- An invoice email is sent once per invoice; to send it again, forward it or ask the
  family to open the portal.
