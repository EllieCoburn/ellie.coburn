/** Outcome messages for administration pages (?done= and ?error= codes). */
export const ADMIN_ERRORS: Record<string, string> = {
  duplicate_email: "That email address already belongs to a portal account.",
  mail_unavailable: "The email couldn't be sent. Email delivery isn't configured.",
  member_not_found: "That person wasn't found.",
  agreement_not_found: "That agreement wasn't found.",
  session_not_found: "That session wasn't found, or it has already been invoiced.",
  invoice_not_found: "That invoice wasn't found.",
  invoice_not_draft: "Only draft invoices can be edited.",
  invoice_not_open: "Only open invoices can be voided or paid.",
  invoice_has_payments: "This invoice has a payment received or in progress, so it can't be voided. Refund it in Stripe first.",
  invoice_empty: "Add at least one item before issuing.",
  arrangement_requires_prepaid_agreement: "A prepaid arrangement invoice needs a prepaid agreement.",
  advance_has_no_agreement: "An advance payment invoice isn't tied to an agreement.",
  not_services_invoice: "Sessions can only be added to a services invoice.",
  no_sessions: "No completed, uninvoiced sessions were found (or no rate applies to them).",
  invalid_amount: "Please enter a valid amount, no more than the amount due.",
  invalid_quantity: "Please enter a quantity such as 1 or 2.5.",
  invalid_hours: "Please enter hours such as 3 or 2.5.",
  invalid_discount: "Please enter a discount percentage such as 5 or 7.5.",
  invalid_date: "Please enter a valid date and time.",
  missing_services: "Choose at least one service.",
  rate_limited: "Too many attempts. Please wait a few minutes.",
  failed: "Something went wrong and nothing was changed. Please try again.",
};

export function adminError(code: string | undefined) {
  if (!code) return undefined;
  if (ADMIN_ERRORS[code]) return ADMIN_ERRORS[code];
  if (code.startsWith("missing_")) return "Please complete every required field.";
  if (code.startsWith("invalid_") || code.startsWith("too_long_")) return "One of the fields isn't valid. Please check it and try again.";
  return ADMIN_ERRORS.failed;
}

export const ADMIN_DONE: Record<string, string> = {
  "1": "Saved.",
  created: "Family created.",
  invited: "Invitation sent.",
  deleted: "Draft deleted.",
};
