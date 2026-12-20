import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/server/db";
import { familiesList } from "@/server/admin/queries";
import { formatUsd } from "@/server/core/money";
import { formatDayShort, todayLocal } from "@/server/core/time";
import { Notices, type SP } from "@/components/portal/Notices";

export const metadata: Metadata = { title: "Families" };

export default async function AdminFamilies({ searchParams }: { searchParams: SP }) {
  const q = await searchParams;
  const archived = q.archived === "1";
  const list = await familiesList(getDb(), archived, todayLocal());
  return (
    <>
      <Notices q={q} />
      <div className="page-head">
        <h1>Families</h1>
        <div className="page-head__actions">
          <Link href="/admin/families/new" className="btn btn--primary btn--small">
            Add Family
          </Link>
        </div>
      </div>
      {q.credit ? <p className="notice">Choose a family, then open Payments and Credit to add prepaid credit.</p> : null}
      <div className="filters">
        <Link href="/admin/families" aria-current={!archived ? "true" : undefined}>
          Active
        </Link>
        <Link href="/admin/families?archived=1" aria-current={archived ? "true" : undefined}>
          Archived
        </Link>
      </div>
      {list.length ? (
        <ul className="rows">
          {list.map((f) => (
            <li key={f.id} className="row">
              <div className="row__main">
                <p className="row__title">
                  <Link href={`/admin/families/${f.id}${q.credit ? "?tab=payments" : ""}`}>{f.displayName}</Link>
                </p>
                <p className="row__meta">
                  {f.adults.join(", ") || "No adults added"}
                  {f.nextAt ? ` · Next ${formatDayShort(new Date(f.nextAt))}` : ""}
                </p>
              </div>
              <div className="row__side">
                {f.owedCents ? (
                  <p className="tabular" style={f.overdue ? { color: "var(--error)" } : undefined}>
                    {formatUsd(f.owedCents)} {f.overdue ? "overdue" : "due"}
                  </p>
                ) : null}
                {f.creditCents ? <p className="row__meta">{formatUsd(f.creditCents)} credit</p> : null}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="block__note">{archived ? "No archived families." : "No families yet."}</p>
      )}
    </>
  );
}
