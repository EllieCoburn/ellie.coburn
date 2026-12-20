import type { Metadata } from "next";
import { and, eq, isNull } from "drizzle-orm";
import { getDb } from "@/server/db";
import { familyMembers } from "@/server/db/schema";
import { requirePortal } from "@/server/auth/session";
import { canSeeBilling } from "@/server/auth/core";
import { familyRateList } from "@/server/portal/data";
import { formatUsd } from "@/server/core/money";
import { publicContact } from "@/content/contact";
import { signOutPortal } from "../../actions";

export const metadata: Metadata = { title: "Account" };

const PER: Record<string, string> = {
  hour: "per hour",
  session: "per session",
  day: "per day",
  overnight: "per overnight",
  quantity: "each",
  flat: "flat fee",
  package: "per arrangement",
};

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
  const rates = canSeeBilling(ctx.access) ? await familyRateList(getDb(), ctx.familyId) : [];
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
      {rates.length ? (
        <section className="block mt-8" aria-labelledby="rates-h">
          <div className="block__head">
            <h2 id="rates-h">Your Rates</h2>
          </div>
          <ul className="rows">
            {rates.map((r) => (
              <li key={r.id} className="row">
                <div className="row__main">
                  <p className="row__title">{r.service}</p>
                  {r.discountPercent ? (
                    <p className="row__meta">
                      Standard rate {formatUsd(r.standardCents)} {PER[r.unit] ?? ""} · Preferential pricing {r.discountPercent}%
                    </p>
                  ) : null}
                </div>
                <div className="row__side">
                  <p className="tabular">{formatUsd(r.rateCents)}</p>
                  <p className="row__meta">{PER[r.unit] ?? ""}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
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
