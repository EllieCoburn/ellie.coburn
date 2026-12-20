import { redirect } from "next/navigation";
import { Notice } from "@/components/portal/Notice";
import { getDb } from "@/lib/db";
import { currentAdmin } from "@/lib/auth/next";
import { beginMfaEnrollment } from "@/lib/auth/service";
import { otpauthUri } from "@/lib/auth/totp";
import { verifyCode } from "../actions";

const ERRORS: Record<string, string> = {
  invalid_code: "That code didn't match. Codes change every 30 seconds; please try the current one.",
  rate_limited: "Too many attempts. Please wait a few minutes and try again.",
};

/**
 * Second step of administration sign-in. The first time, it shows the setup key for an
 * authenticator app; afterwards it asks for the current code (or a recovery code).
 */
export default async function AdminVerify({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin/sign-in");
  if (admin.mfaVerified) redirect("/admin");
  const { error } = await searchParams;
  const db = await getDb();
  const secret = admin.mfaEnrolled ? null : await db.tx((q) => beginMfaEnrollment(q, admin.adminId));
  const grouped = secret?.match(/.{1,4}/g)?.join(" ");

  return (
    <section className="wrap portal">
      <div className="portal__head">
        <h1 className="t-page">{secret ? "Set Up Your Authenticator" : "Authenticator Code"}</h1>
      </div>
      {error && ERRORS[error] && <Notice tone="error" title={ERRORS[error]} />}

      {secret && (
        <div className="portal-section">
          <p>
            Administration needs a second step: a six-digit code from an authenticator app such as 1Password, Google Authenticator or Microsoft Authenticator.
            In the app, add an account by entering this setup key (time-based), or open the link on the phone that has the app.
          </p>
          <p className="setup-key" aria-label="Setup key">{grouped}</p>
          <p>
            <a className="link" href={otpauthUri(admin.email, secret)}>Open in Authenticator App</a>
          </p>
        </div>
      )}

      <form action={verifyCode} className="stack-form portal-section">
        <div className="field">
          <label className="field__label" htmlFor="code">{secret ? "The six-digit code the app now shows" : "Code"}</label>
          {!secret && <p className="hint" id="code-hint">The six-digit code from your authenticator app, or one of your recovery codes.</p>}
          <input
            className="field__input field__input--short"
            id="code"
            name="code"
            autoComplete="one-time-code"
            inputMode={secret ? "numeric" : "text"}
            required
            maxLength={20}
            aria-describedby={secret ? undefined : "code-hint"}
          />
        </div>
        <div>
          <button type="submit" className="btn btn--primary">Verify</button>
        </div>
      </form>
    </section>
  );
}
