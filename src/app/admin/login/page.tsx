import type { Metadata } from "next";
import { AuthFrame } from "@/components/portal/AuthFrame";
import { requestAdminLink } from "../auth-actions";

export const metadata: Metadata = { title: "Sign In" };

const ERRORS: Record<string, string> = {
  email: "Enter your email address.",
  expired: "That sign-in link has expired or was already used. Request a new one.",
  limited: "Several sign-in links were requested in the last 15 minutes, so no new one was sent. Use the newest link already in your inbox, or wait 15 minutes and try again.",
  unavailable: "Sign-in isn't available right now. Please try again in a few minutes.",
};

export default async function AdminLogin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  return (
    <AuthFrame area="Administration" home="/admin">
      <h1>Sign In</h1>
      {q.sent ? (
        <div className="notice" role="status">
          <p style={{ margin: 0 }}>If that address is an administrator, a sign-in link is on its way. It expires in 15 minutes.</p>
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
            {q.error === "unavailable" && q.ref && /^[A-Za-z0-9_]{1,24}$/.test(q.ref) ? ` (Reference: ${q.ref})` : null}
          </p>
        </div>
      ) : null}
      <form action={requestAdminLink} className="form">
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
    </AuthFrame>
  );
}
