import type { Metadata } from "next";
import { AuthFrame } from "@/components/portal/AuthFrame";
import { verifyPortalLink } from "../actions";

export const metadata: Metadata = { title: "Sign In", referrer: "no-referrer" };

/**
 * The emailed link opens this page; signing in takes a deliberate tap, so mail
 * scanners that open links can't use up the single-use token.
 */
export default async function PortalVerify({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <AuthFrame area="Family Portal" home="/portal">
      <h1>Welcome Back</h1>
      <p>Continue to your family portal.</p>
      <form action={verifyPortalLink}>
        <input type="hidden" name="token" value={token ?? ""} />
        <button type="submit" className="btn btn--primary">
          Continue to the Family Portal
        </button>
      </form>
    </AuthFrame>
  );
}
