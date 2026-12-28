# LAUNCH_CHECKLIST.md

Nothing here has been done. Each step needs Ellie's explicit authorization before it
happens: no domain or subscription purchases, deployments, live emails or texts without
her go-ahead.

## 1. Confirm content (Ellie)

- [x] Current rates confirmed 2026-12-19 (`src/content/pricing.ts`). Hourly rates and
      minimums are published on `/investment`; prepaid discounts are private.
- [ ] Repository visibility: if the GitHub repository is public, the private prepaid
      figures in `pricing.ts` are readable there. Make it private before launch.
- [ ] Open pricing questions: prepaid expiry, mixing daytime and overnight hours,
      when overnight hours begin, deep cleaning team pricing (`pricingPolicies`).
- [ ] Answers to the four unpublished questions: advance notice, meeting first,
      payment, cleaning products (`src/content/faq.ts`). Minimum booking is answered.
- [ ] The typeface (Instrument Sans is provisional).
- [ ] The open items in WEBSITE_COPY_AUDIT.md §8.
- [ ] Professional email address, phone number for texts and calls, Instagram, and which
      of them to publish (`src/content/contact.ts`). Not a Yalla address or number.
- [ ] Whether to publish the approximate 20-mile service radius (`src/content/site.ts`).
- [x] Biography: Ellie's approved wording (2026-12-19) in `src/content/about.ts`.
- [ ] Credentials as listed under "Education & Professional Experience", including birth
      doula training (shown as training, not a service). No certification claims are
      published; add CPR/first aid only once current certificates are verified.
- [ ] Any testimonials, with each family's written permission (`src/content/testimonials.ts`).
- [ ] Availability dates (currently 1 December 2026 to 28 February 2027).
- [ ] The first year of the practice for the copyright line, if wanted.

## 2. Photography (Ellie)

- [ ] Choose photographs per PHOTOGRAPHY_GUIDE.md, with documented permission for every
      identifiable person.
- [ ] Add them to `public/images/` and `src/content/photography.ts`; re-run screenshots.

## 3. Domain and hosting (needs authorization and purchase decisions)

- [ ] Choose and purchase a domain (not on Yalla accounts).
- [ ] Choose a host for Next.js (for example Vercel, Netlify or a Node server). Create the
      account in Ellie's name, separate from Yalla.
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the final `https://` address (canonical URLs,
      sitemap, social previews and structured data depend on it).

## 4. Legal review

- [ ] Have `/privacy` and `/terms` (`src/content/legal.ts`) reviewed by a qualified
      professional. Update the hosting provider name once chosen.
- [ ] Confirm any business licensing, insurance or tax registration Ellie needs (outside
      this repository; nothing about insurance is published).

## 5. Inquiry email (needs authorization)

1. A Postmark account in Ellie's name for this practice (not Yalla's), with a server
   using the default transactional stream ("outbound").
   **Ellie's decision (2026-12-28):** the Postmark account is also used by Yalla, and a
   dedicated Ellie Coburn server inside it is enough separation. Before the first real
   inquiry, confirm:
   - [ ] `POSTMARK_SERVER_TOKEN` in Vercel is the Ellie Coburn server's token (Postmark →
         that server → API Tokens), not a Yalla server's
   - [ ] `POSTMARK_FROM_EMAIL` is on Ellie's own domain, verified in Postmark
   - [ ] only Ellie (and anyone she chooses) can access that server (account Users)
2. Verify the sending domain in Postmark (DKIM and Return-Path DNS records at the
   domain registrar).
3. Set on the host, never in code (done in Vercel, 2026-12-28):
   - `POSTMARK_SERVER_TOKEN`, `POSTMARK_FROM_EMAIL`, `POSTMARK_FROM_NAME`
   - `POSTMARK_REPLY_TO`: Reply-To on the visitor's confirmation
   - `CONTACT_FORM_TO_EMAIL`: where inquiries arrive (Ellie's professional inbox)
   - optional `INQUIRY_SEND_ACKNOWLEDGMENT=false` to stop the visitor confirmation
4. With Ellie's permission, send one real test inquiry from a Vercel deployment (local
   development always uses Postmark's sandbox token and delivers nothing). Confirm the
   notification arrives, Reply goes to the visitor's address, and the confirmation
   arrives with Reply going to `POSTMARK_REPLY_TO`.

Until step 3 is done, the form says honestly that online inquiries aren't connected yet
and offers any published contact options. It never shows success without delivery.

## 6. Family Portal (needs authorization)

Setup, in order, is in [PORTAL.md](PORTAL.md) ("Setup"). The portal can launch after
the public site. Until `DATABASE_URL` and `AUTH_SECRET` are set, the footer has no
"Family Portal" link, and /portal and /admin show only a sign-in page that explains
sign-in isn't available yet.

## 7. Before going public

- [ ] `npm run check` passes.
- [ ] `node scripts/screenshots.mjs` reviewed at all widths.
- [ ] Lighthouse on the deployed preview URL.
- [ ] Submit the sitemap in Google Search Console (optional; needs an account).
- [ ] Consider a shared rate-limit store if the form attracts abuse (the built-in limiter
      is per server instance).

*Last revised: 2026-12-20.*
