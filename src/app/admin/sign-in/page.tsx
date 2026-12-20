import { Notice } from "@/components/portal/Notice";
import { requestAdminSignIn } from "../actions";

const ERRORS: Record<string, string> = {
  rate_limited: "Too many sign-in requests. Please wait a few minutes and try again.",
  expired: "That sign-in link has expired or has already been used. Please request a new one.",
};

export default async function AdminSignIn({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  return (
    <section className="wrap portal">
      <div className="portal__head">
        <h1 className="t-page">Portal Administration</h1>
      </div>
      {sp.sent && <Notice title="If this address is an administrator, a sign-in link is on its way." />}
      {sp.signed_out && <Notice title="You're signed out." />}
      {sp.error && ERRORS[sp.error] && <Notice tone="error" title={ERRORS[sp.error]} />}
      <form action={requestAdminSignIn} className="stack-form">
        <div className="field">
          <label className="field__label" htmlFor="email">Email address</label>
          <input className="field__input" id="email" name="email" type="email" autoComplete="email" required maxLength={254} />
        </div>
        <div>
          <button type="submit" className="btn btn--primary">Send Sign-In Link</button>
        </div>
      </form>
    </section>
  );
}
