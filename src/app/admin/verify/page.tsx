import type { Metadata } from "next";
import { AuthFrame } from "@/components/portal/AuthFrame";
import { verifyAdminLink } from "../auth-actions";

export const metadata: Metadata = { title: "Sign In", referrer: "no-referrer" };

export default async function AdminVerify({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <AuthFrame area="Administration" home="/admin">
      <h1>Continue Signing In</h1>
      <p>Next, you&rsquo;ll confirm a code from your authenticator app.</p>
      <form action={verifyAdminLink}>
        <input type="hidden" name="token" value={token ?? ""} />
        <button type="submit" className="btn btn--primary">
          Continue
        </button>
      </form>
    </AuthFrame>
  );
}
