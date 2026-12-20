import type { Metadata } from "next";
import { and, eq, isNull } from "drizzle-orm";
import { getDb } from "@/server/db";
import { familyMembers } from "@/server/db/schema";
import { requirePortal } from "@/server/auth/session";
import { publicContact } from "@/content/contact";
import { signOutPortal } from "../../actions";

export const metadata: Metadata = { title: "Account" };

const ACCESS = {
  full: "Calendar and billing",
  calendar: "Calendar only",
  billing: "Billing only",
} as const;

export default async function PortalAccount() {
  const ctx = await requirePortal();
  const adults = await getDb()
    .select({ id: familyMembers.id, name: familyMembers.name, access: familyMembers.access, accepted: familyMembers.acceptedAt })
    .from(familyMembers)
    .where(and(eq(familyMembers.familyId, ctx.familyId), isNull(familyMembers.revokedAt)));
  const others = adults.filter((a) => a.id !== ctx.memberId && a.access !== "none");
  const c = publicContact();
  return (
    <>
      <div className="page-head">
        <h1>Account</h1>
      </div>
      <dl className="details">
        <div>
          <dt>Name</dt>
          <dd>{ctx.userName}</dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd>{ctx.email}</dd>
        </div>
        <div>
          <dt>Family</dt>
          <dd>{ctx.familyName} family</dd>
        </div>
        <div>
          <dt>Your access</dt>
          <dd>{ACCESS[ctx.access]}</dd>
        </div>
        {others.length ? (
          <div>
            <dt>Other adults</dt>
            <dd>{others.map((o) => o.name).join("\n")}</dd>
          </div>
        ) : null}
      </dl>
      <p className="mt-8" style={{ maxWidth: "40em" }}>
        To update your contact details or addresses, change who has access, or add another adult,{" "}
        {c.emailHref ? (
          <a className="link" href={c.emailHref}>
            email Ellie
          </a>
        ) : (
          "contact Ellie"
        )}
        .
      </p>
      <form action={signOutPortal} className="mt-8">
        <button type="submit" className="btn btn--secondary">
          Sign Out
        </button>
      </form>
    </>
  );
}
