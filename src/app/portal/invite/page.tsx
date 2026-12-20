import type { Metadata } from "next";
import Link from "next/link";
import { AuthFrame } from "@/components/portal/AuthFrame";
import { getDb, isDatabaseConfigured } from "@/server/db";
import { peekInvitation } from "@/server/auth/core";
import { acceptPortalInvitation } from "../actions";

export const metadata: Metadata = { title: "Your Invitation", referrer: "no-referrer" };

export default async function PortalInvite({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const invite = token && isDatabaseConfigured() ? await peekInvitation(getDb(), token) : null;
  if (!invite) {
    return (
      <AuthFrame area="Family Portal" home="/portal">
        <h1>This Invitation Has Expired</h1>
        <p>Invitations work once and expire after seven days. If you already accepted it, you can sign in with your email address.</p>
        <Link href="/portal/login" className="btn btn--primary">
          Sign In
        </Link>
      </AuthFrame>
    );
  }
  const first = invite.name.trim().split(/\s+/)[0];
  return (
    <AuthFrame area="Family Portal" home="/portal">
      <h1>Welcome, {first}</h1>
      <p>
        You&rsquo;ve been invited to the family portal for the {invite.familyName} family. You&rsquo;ll be able to see your support schedule and
        invoices in one place. Signing in later only takes your email address.
      </p>
      <form action={acceptPortalInvitation}>
        <input type="hidden" name="token" value={token} />
        <button type="submit" className="btn btn--primary">
          Accept Invitation
        </button>
      </form>
    </AuthFrame>
  );
}
