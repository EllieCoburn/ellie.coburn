import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Notice } from "@/components/portal/Notice";
import { currentFamily } from "@/lib/auth/next";
import { requestSignIn } from "../actions";

export const metadata: Metadata = { title: "Family Portal Sign In | Ellie Coburn" };

const ERRORS: Record<string, string> = {
  rate_limited: "Too many sign-in requests. Please wait a few minutes and try again.",
  expired: "That sign-in link has expired or has already been used. Please request a new one.",
  unavailable: "Sign-in links can't be sent at the moment. Please try again later, or contact me directly.",
};

export default async function PortalSignIn({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  if (await currentFamily()) redirect("/portal");
  const sp = await searchParams;
  const error = sp.error ? ERRORS[sp.error] : undefined;

  return (
    <section className="wrap portal">
      <div className="portal__head">
        <h1 className="t-page">Family Portal</h1>
        <p className="t-lead-sm portal__meta">Invoices, payments, scheduled sessions and prepaid arrangements for the families I work with.</p>
      </div>

      {sp.sent && (
        <Notice title="Please check your email.">
          <p>If this address belongs to a family I work with, a sign-in link is on its way. It works once, for 15 minutes.</p>
        </Notice>
      )}
      {sp.signed_out && <Notice title="You're signed out." />}
      {error && <Notice tone="error" title={error} />}

      <form action={requestSignIn} className="stack-form">
        <div className="field">
          <label className="field__label" htmlFor="email">
            Email address
          </label>
          <p className="hint" id="email-hint">
            The address I invited to the portal. I&rsquo;ll email you a one-time sign-in link; there&rsquo;s no password.
          </p>
          <input className="field__input" id="email" name="email" type="email" autoComplete="email" required aria-describedby="email-hint" maxLength={254} />
        </div>
        <div>
          <button type="submit" className="btn btn--primary">
            Send Sign-In Link
          </button>
        </div>
      </form>
    </section>
  );
}
