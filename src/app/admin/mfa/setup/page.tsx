import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AuthFrame } from "@/components/portal/AuthFrame";
import { getAdminSession } from "@/server/auth/session";
import { decrypt, otpauthUrl } from "@/server/auth/crypto";
import { confirmTotpSetup, startTotpSetup } from "../../auth-actions";

export const metadata: Metadata = { title: "Set Up Verification" };

export default async function AdminMfaSetup({ searchParams }: { searchParams: Promise<{ step?: string; error?: string }> }) {
  const s = await getAdminSession();
  if (!s) redirect("/admin/login");
  const q = await searchParams;

  if (q.step === "codes") {
    const raw = (await cookies()).get("ec_codes")?.value;
    const codes = raw ? raw.split(",") : [];
    return (
      <AuthFrame area="Administration" home="/admin">
        <h1>Save Your Recovery Codes</h1>
        <p>
          If you lose your phone, each of these codes signs you in once. Save them somewhere safe, such as your password manager. They won&rsquo;t be shown
          again.
        </p>
        {codes.length ? (
          <div className="codes" aria-label="Recovery codes">
            {codes.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </div>
        ) : (
          <p className="muted">The codes were shown once and are no longer available here.</p>
        )}
        <Link href="/admin" className="btn btn--primary">
          I&rsquo;ve Saved Them
        </Link>
      </AuthFrame>
    );
  }

  if (s.user.totpEnabledAt) redirect(s.mfaVerified ? "/admin" : "/admin/mfa");

  if (q.step === "scan" && s.user.totpSecretEnc) {
    const secret = decrypt(s.user.totpSecretEnc);
    const url = otpauthUrl(secret, s.user.email);
    return (
      <AuthFrame area="Administration" home="/admin">
        <h1>Add Ellie Coburn to Your Authenticator</h1>
        <p>
          On your iPhone, tap the link below to add a verification code to Passwords (or use any authenticator app). On another device, enter the setup key
          by hand.
        </p>
        <p>
          <a href={url} className="btn btn--secondary">
            Add Verification Code
          </a>
        </p>
        <p className="muted">
          Setup key: <span style={{ fontFamily: "ui-monospace, monospace", wordBreak: "break-all" }}>{secret.match(/.{1,4}/g)!.join(" ")}</span>
        </p>
        {q.error ? (
          <div className="notice notice--error" role="alert">
            <p style={{ margin: 0 }}>
              <strong>Error: </strong>That code didn&rsquo;t match. Check the time on your phone and enter the newest code.
            </p>
          </div>
        ) : null}
        <form action={confirmTotpSetup} className="form mt-8">
          <div className="field">
            <label className="field__label" htmlFor="code">
              Enter the six-digit code it shows
            </label>
            <input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" required className="field__input field__input--short" />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn--primary">
              Confirm
            </button>
          </div>
        </form>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame area="Administration" home="/admin">
      <h1>Set Up Two-Step Verification</h1>
      <p>The administration area holds family schedules and billing, so each sign-in also asks for a code from an authenticator on your phone.</p>
      <form action={startTotpSetup}>
        <button type="submit" className="btn btn--primary">
          Begin Setup
        </button>
      </form>
    </AuthFrame>
  );
}
