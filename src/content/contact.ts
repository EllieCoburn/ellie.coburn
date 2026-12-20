/**
 * Direct contact options. Nothing here is published until Ellie confirms it.
 *
 * To publish: fill in the value AND set `published: true`.
 * - email: a professional address, e.g. "hello@yourdomain.com"
 * - phone: E.164 format for links, e.g. "+16195550123", plus a display format
 *
 * Never use Yalla contact details. See CONTENT_GUIDE.md §3.
 */
export const contact = {
  // Confirmed by Ellie, 2026-12-20.
  email: { value: "hello@elliecoburn.com", published: true },
  phone: { value: "+16198761089", display: "619.876.1089", published: true },
  /** Text messages use the phone number above. */
  allowText: true,
  allowCall: true,
  instagram: { handle: "", url: "", published: false },
};

export function publicContact() {
  const email = contact.email.published && contact.email.value ? contact.email.value : null;
  const phone = contact.phone.published && contact.phone.value ? contact.phone.value : null;
  return {
    email,
    emailHref: email ? `mailto:${email}` : null,
    phoneDisplay: phone ? contact.phone.display || phone : null,
    smsHref: phone && contact.allowText ? `sms:${phone}` : null,
    telHref: phone && contact.allowCall ? `tel:${phone}` : null,
    instagramUrl:
      contact.instagram.published && contact.instagram.url ? contact.instagram.url : null,
    instagramHandle: contact.instagram.published ? contact.instagram.handle : null,
  };
}

export type PublicContact = ReturnType<typeof publicContact>;
