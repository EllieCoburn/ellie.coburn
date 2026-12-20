import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/server/db";
import { requirePortal } from "@/server/auth/session";
import { familyBlock } from "@/server/portal/data";
import { whenText } from "@/components/portal/when";
import { ScheduleStatus } from "@/components/portal/Status";
import { publicContact } from "@/content/contact";

export const metadata: Metadata = { title: "Support Details" };

export default async function PortalBlock({ params }: { params: Promise<{ id: string }> }) {
  const ctx = await requirePortal("calendar");
  const { id } = await params;
  const b = await familyBlock(getDb(), ctx.familyId, id);
  if (!b) notFound();
  const w = whenText(b.startsAt, b.endsAt, b.timezone);
  const c = publicContact();
  return (
    <>
      <div className="page-head">
        <div>
          <Link href="/portal/calendar" className="crumb link">
            Calendar
          </Link>
          <h1>{w.day}</h1>
        </div>
        {b.scheduleStatus === "confirmed" ? (
          <div className="page-head__actions">
            <a href={`/portal/files/ics/${b.id}`} className="btn btn--secondary btn--small">
              Add to Calendar
            </a>
          </div>
        ) : null}
      </div>
      <dl className="details">
        <div>
          <dt>Time</dt>
          <dd>
            {w.time} ({w.duration})
          </dd>
        </div>
        <div>
          <dt>Service</dt>
          <dd>{b.service}</dd>
        </div>
        {b.location ? (
          <div>
            <dt>Location</dt>
            <dd>{b.location}</dd>
          </div>
        ) : null}
        {b.familyNotes ? (
          <div>
            <dt>Notes</dt>
            <dd>{b.familyNotes}</dd>
          </div>
        ) : null}
        <div>
          <dt>Status</dt>
          <dd>
            <ScheduleStatus status={b.scheduleStatus} />
          </dd>
        </div>
      </dl>
      {c.emailHref && b.scheduleStatus !== "cancelled" && b.scheduleStatus !== "completed" ? (
        <p className="muted mt-8">
          Need to change this?{" "}
          <a className="link" href={`${c.emailHref}?subject=${encodeURIComponent(`Scheduling: ${w.day}`)}`}>
            Contact Ellie about scheduling
          </a>
          .
        </p>
      ) : null}
    </>
  );
}
