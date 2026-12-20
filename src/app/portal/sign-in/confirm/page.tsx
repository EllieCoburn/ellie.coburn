import type { Metadata } from "next";
import Link from "next/link";
import { confirmSignIn } from "../../actions";

export const metadata: Metadata = { title: "Family Portal Sign In | Ellie Coburn", referrer: "no-referrer" };

/**
 * The page a sign-in or invitation link opens. Signing in takes a button press, so an
 * email security scanner that follows the link can't use it up.
 */
export default async function ConfirmSignIn({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <section className="wrap portal">
      <div className="portal__head">
        <h1 className="t-page">Family Portal</h1>
      </div>
      {token ? (
        <form action={confirmSignIn} className="stack-form">
          <input type="hidden" name="token" value={token} />
          <p className="t-lead-sm">Welcome. Continue to sign in to your family portal on this device.</p>
          <div>
            <button type="submit" className="btn btn--primary">
              Continue to Your Portal
            </button>
          </div>
        </form>
      ) : (
        <p>
          This link is incomplete. <Link href="/portal/sign-in" className="link">Request a new sign-in link</Link>.
        </p>
      )}
    </section>
  );
}
