# Ellie Coburn: In Service of Family Life

The website for Ellie Coburn's independent family care practice in San Diego:
postpartum, infancy & childhood, housekeeping, organization, kitchen and pantry, and family
concierge.

Next.js (App Router) and TypeScript with plain CSS. No component libraries, no tracking,
no accounts, no payments.

## Start here

| File | What it's for |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Standing rules for anyone (or any AI session) working here |
| [DESIGN.md](DESIGN.md) | The visual system: color, type, spacing, patterns, what's prohibited |
| [EDITORIAL_GUIDELINES.md](EDITORIAL_GUIDELINES.md) | The professional voice, credentials, terminology and CTAs |
| [EDITORIAL.md](EDITORIAL.md) | Standing rules on respect and accuracy |
| [WEBSITE_COPY_AUDIT.md](WEBSITE_COPY_AUDIT.md) | The 2026-12 copy revision and open questions for Ellie |
| [CONTENT_GUIDE.md](CONTENT_GUIDE.md) | Editing copy, prices, availability, FAQs, testimonials |
| [PHOTOGRAPHY_GUIDE.md](PHOTOGRAPHY_GUIDE.md) | Adding approved photographs |
| [LAUNCH_CHECKLIST.md](LAUNCH_CHECKLIST.md) | What's needed before going public |
| [design-references/](design-references/) | The Apple and Oura references (MIT), with live-site notes |

## Run it

```bash
npm install
```

```bash
npm run dev
```

The site runs at http://localhost:3000. Copy `.env.example` to `.env.local` to configure
inquiry email; without it the form reports that online inquiries aren't connected yet.

## Check it

```bash
npm run check
```

That runs type checking, lint, unit tests and a production build. For screenshots at
every width in DESIGN.md §17, start a production server and run the screenshot script:

```bash
npm run build && npm start
```

```bash
node scripts/screenshots.mjs
```

Screenshots go to `qa/screens/` (ignored by git).

## Routes

`/` · `/services/postpartum` · `/services/infancy-childhood` · `/services/housekeeping` ·
`/services/organization` · `/services/kitchen-pantry` · `/services/family-concierge` ·
`/services/consultation` · `/services/end-of-life-bereavement` ·
`/investment` (Investment) · `/inquire` · `/thank-you` · `/privacy` · `/terms` · `/api/inquiry` (POST) ·
`/sitemap.xml` · `/robots.txt`

## How it's built

- `src/content/`: every word, setting and fact. Unconfirmed items are `published: false`
  and never reach the page, the browser bundle, metadata or the sitemap.
  `pricing.ts` is server-only.
- `src/components/`: header, footer, homepage sections, service page blocks, the inquiry
  form.
- `src/lib/`: availability (America/Los_Angeles), inquiry validation shared by browser and
  server, email templates, rate limiting, structured data.
- `src/app/api/inquiry/route.ts`: validates, rate-limits, filters spam (hidden field and
  minimum fill time), drops duplicates and sends through Resend's HTTP API. It reports
  success only after Resend accepts the email, and never logs what families submit.
- `src/styles/`: `tokens.css` mirrors DESIGN.md; then base, chrome, home, service,
  investment and form styles.
- Font: Instrument Sans (SIL OFL 1.1, provisional until Ellie chooses a replacement),
  self-hosted from `src/fonts/`.

## Environment variables

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public URL, used for canonical links, sitemap and social previews |
| `RESEND_API_KEY` | Resend API key (server only) |
| `INQUIRY_TO_EMAIL` | Where inquiries are delivered |
| `INQUIRY_FROM_EMAIL` | Sender address on a Resend-verified domain |
| `INQUIRY_SEND_ACKNOWLEDGMENT` | `true` to email families a short confirmation |

## Independence

This practice is separate from Yalla. No Yalla branding, accounts, infrastructure,
contact details or data are used anywhere in this repository.
