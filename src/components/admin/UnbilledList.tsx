import Link from "next/link";
import { formatUsd } from "@/server/core/money";
import { formatDayShort, formatTime } from "@/server/core/time";
import type { unbilledBlocks } from "@/server/billing/blocks";

type Item = Awaited<ReturnType<typeof unbilledBlocks>>[number] & { familyName?: string; serviceName?: string };

/** Completed, unbilled support as a checklist, each row linking to its block. */
export function UnbilledList({ items, showFamily = false }: { items: Item[]; showFamily?: boolean }) {
  return (
    <ul className="rows">
      {items.map(({ block: b, segments, familyName, serviceName }) => {
        const total = segments.reduce((n, s) => n + s.amountCents, 0);
        const start = b.actualStartsAt ?? b.startsAt, end = b.actualEndsAt ?? b.endsAt;
        return (
          <li key={b.id} className="row">
            <label className="row__main" style={{ display: "flex", gap: 12, alignItems: "flex-start", cursor: "pointer" }}>
              <input type="checkbox" name="blockIds" value={b.id} defaultChecked className="row__check" />
              <span>
                <span className="row__title" style={{ display: "block" }}>
                  {showFamily && familyName ? `${familyName} · ` : ""}
                  {formatDayShort(start, b.timezone)}, {formatTime(start, b.timezone)} – {formatTime(end, b.timezone)}
                </span>
                <span className="row__meta">
                  {b.customServiceName || serviceName || "Support"} · {segments.length} line{segments.length === 1 ? "" : "s"}
                </span>
              </span>
            </label>
            <div className="row__side">
              <p className="tabular">{formatUsd(total)}</p>
              <Link href={`/admin/calendar/${b.id}`} className="link row__meta">
                Review<span className="sr-only"> support on {formatDayShort(start, b.timezone)}</span>
              </Link>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
