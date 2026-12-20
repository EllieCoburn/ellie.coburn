import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/server/db";
import { requirePortal } from "@/server/auth/session";
import { familyBlocks, pastBlocks } from "@/server/portal/data";
import { calendarState } from "@/components/portal/calendar";
import { Agenda, CalendarBar, Month, Week, type CalEvent } from "@/components/portal/CalendarViews";
import { publicContact } from "@/content/contact";

export const metadata: Metadata = { title: "Calendar" };

export default async function PortalCalendar({ searchParams }: { searchParams: Promise<{ view?: string; date?: string; history?: string }> }) {
  const ctx = await requirePortal("calendar");
  const q = await searchParams;
  const db = getDb();
  const c = publicContact();
  const contact = c.emailHref ? (
    <p className="muted mt-8">
      To add, move or cancel support,{" "}
      <a className="link" href={`${c.emailHref}?subject=${encodeURIComponent("Scheduling")}`}>
        contact Ellie about scheduling
      </a>
      .
    </p>
  ) : null;

  if (q.history) {
    const past = await pastBlocks(db, ctx.familyId, new Date(), 200);
    return (
      <>
        <div className="page-head">
          <div>
            <Link href="/portal/calendar" className="crumb link">
              Calendar
            </Link>
            <h1>Past Support</h1>
          </div>
        </div>
        <Agenda events={past.map(toEvent)} today="" emptyText="No past support yet." />
      </>
    );
  }

  const state = calendarState(q.view, q.date, ["agenda", "week", "month"]);
  const blocks = await familyBlocks(db, ctx.familyId, state.start, state.end);
  const events = blocks.filter((b) => state.view !== "agenda" || b.scheduleStatus !== "cancelled").map(toEvent);
  return (
    <>
      <div className="page-head">
        <h1>Calendar</h1>
        <div className="page-head__actions">
          <Link href="/portal/calendar?history=1" className="link">
            Past Support
          </Link>
          {/* A file download from a route handler, not a page: a plain link is right here. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/portal/files/ics" className="link">
            Add Upcoming to My Calendar
          </a>
        </div>
      </div>
      <CalendarBar state={state} base="/portal/calendar" views={["agenda", "week", "month"]} />
      {state.view === "month" ? (
        <Month events={events} state={state} emptyText="Nothing scheduled this month." />
      ) : state.view === "week" ? (
        <Week events={events} state={state} />
      ) : (
        <Agenda events={events} today={state.today} emptyText="Nothing scheduled in these six weeks." />
      )}
      {contact}
    </>
  );
}

function toEvent(b: Awaited<ReturnType<typeof familyBlocks>>[number]): CalEvent {
  return { id: b.id, startsAt: b.startsAt, endsAt: b.endsAt, timezone: b.timezone, title: b.service, sub: b.location, href: `/portal/calendar/${b.id}`, status: b.scheduleStatus };
}
