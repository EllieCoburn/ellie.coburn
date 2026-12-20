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

1. Create a Resend account in Ellie's name (not Yalla's).
2. Verify the sending domain in Resend (DNS records at the domain registrar).
3. Set on the host, never in code:
   - `RESEND_API_KEY`
   - `INQUIRY_TO_EMAIL`: where inquiries arrive (Ellie's professional inbox)
   - `INQUIRY_FROM_EMAIL`: an address on the verified domain, e.g. `Ellie Coburn <inquiries@domain>`
   - `INQUIRY_SEND_ACKNOWLEDGMENT=true` to send families the confirmation email (optional)
4. With Ellie's permission, send one real test inquiry and confirm it arrives, that
   Reply goes to the family's address, and that the acknowledgment (if on) arrives.

Until step 3 is done, the form says honestly that online inquiries aren't connected yet
and offers any published contact options. It never shows success without delivery.

## 5a. Family portal and payments (needs authorization)

See PAYMENTS_AND_PORTAL.md. Sandbox only until Ellie approves production.

- [ ] Neon project in Ellie's own account; migrations applied
- [ ] Stripe sandbox (practice account, not Yalla's): payment methods, restricted key, webhook
- [ ] Vercel Development/Preview variables entered by Ellie
- [ ] Admin sign-in, authenticator and recovery codes set up
- [ ] Portal Privacy and Terms wording approved (`portalLegalDraft`), with professional review
- [ ] Production: live keys and `ALLOW_LIVE_PAYMENTS=true` only with Ellie's explicit approval

## 6. Before going public

- [ ] `npm run check` passes.
- [ ] `node scripts/screenshots.mjs` reviewed at all widths.
- [ ] Lighthouse on the deployed preview URL.
- [ ] Submit the sitemap in Google Search Console (optional; needs an account).
- [ ] Consider a shared rate-limit store if the form attracts abuse (the built-in limiter
      is per server instance).

*Last revised: 2026-12-19.*
