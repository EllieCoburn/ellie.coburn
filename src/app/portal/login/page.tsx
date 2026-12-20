import type { Metadata } from "next";
import { AuthFrame } from "@/components/portal/AuthFrame";
import { publicContact } from "@/content/contact";
import { requestPortalLink } from "../actions";

export const metadata: Metadata = { title: "Sign In" };

const ERRORS: Record<string, string> = {
  email: "Enter the email address Ellie has on file for you.",
  expired: "That sign-in link has expired or was already used. Request a new one below.",
  invite: "That invitation has expired or was already used. Request a sign-in link below, or ask Ellie to send a new invitation.",
  unavailable: "The family portal isn't available yet.",
};

export default async function PortalLogin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  const c = publicContact();
  return (
    <AuthFrame area="Family Portal" home="/portal">
      <h1>Sign In</h1>
      {q.sent ? (
        <div className="notice" role="status">
          <p style={{ margin: 0 }}>
            If that address has access to a family portal, a sign-in link is on its way. It works once and expires in 15 minutes.
          </p>
        </div>
      ) : null}
      {q.signedout ? (
        <div className="notice" role="status">
          <p style={{ margin: 0 }}>You&rsquo;re signed out.</p>
        </div>
      ) : null}
      {q.error && ERRORS[q.error] ? (
        <div className="notice notice--error" role="alert">
          <p style={{ margin: 0 }}>
            <strong>Error: </strong>
            {ERRORS[q.error]}
          </p>
        </div>
      ) : null}
      <p>The family portal is by invitation. Enter your email address and I&rsquo;ll send you a link to sign in. There&rsquo;s no password.</p>
      <form action={requestPortalLink} className="form">
        <div className="field">
          <label className="field__label" htmlFor="email">
            Email address
          </label>
          <input id="email" name="email" type="email" autoComplete="email" required className="field__input" />
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn--primary">
            Send Sign-In Link
          </button>
        </div>
      </form>
      {c.email && c.emailHref ? (
        <p className="muted mt-8">
          Need help? Email{" "}
          <a className="link" href={c.emailHref}>
            {c.email}
          </a>
          .
        </p>
      ) : null}
    </AuthFrame>
  );
}
