import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthFrame } from "@/components/portal/AuthFrame";
import { getAdminSession } from "@/server/auth/session";
import { signOutAdmin, submitMfa } from "../auth-actions";

export const metadata: Metadata = { title: "Verification Code" };

export default async function AdminMfa({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const s = await getAdminSession();
  if (!s) redirect("/admin/login");
  if (!s.user.totpEnabledAt) redirect("/admin/mfa/setup");
  if (s.mfaVerified) redirect("/admin");
  const { error } = await searchParams;
  return (
    <AuthFrame area="Administration" home="/admin">
      <h1>Verification Code</h1>
      {error ? (
        <div className="notice notice--error" role="alert">
          <p style={{ margin: 0 }}>
            <strong>Error: </strong>
            {error === "locked" ? "Too many attempts. Wait 15 minutes and try again." : "That code didn't work. Enter the current code, or one of your recovery codes."}
          </p>
        </div>
      ) : null}
      <p>Enter the six-digit code from your authenticator app, or a recovery code.</p>
      <form action={submitMfa} className="form">
        <div className="field">
          <label className="field__label" htmlFor="code">
            Code
          </label>
          <input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" required className="field__input field__input--short" autoFocus />
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn--primary">
            Verify
          </button>
        </div>
      </form>
      <form action={signOutAdmin} className="mt-8">
        <button type="submit" className="link-button muted">
          Sign Out
        </button>
      </form>
    </AuthFrame>
  );
}
