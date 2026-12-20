import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/server/db";
import { activeServices, familyOptions } from "@/server/admin/queries";
import { isValidDate, todayLocal } from "@/server/core/time";
import { isUuid } from "@/server/portal/data";
import { BlockFields } from "@/components/admin/BlockFields";
import { Check, Select, Text } from "@/components/admin/fields";
import { Notices, type SP } from "@/components/portal/Notices";
import { createBlock } from "../../../actions";

export const metadata: Metadata = { title: "Schedule Support" };

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default async function NewBlock({ searchParams }: { searchParams: SP }) {
  const q = await searchParams;
  const db = getDb();
  const [fams, svcs] = await Promise.all([familyOptions(db), activeServices(db)]);
  const date = isValidDate(q.date) ? q.date : todayLocal();
  const family = isUuid(q.family) ? q.family : "";
  return (
    <>
      <Notices q={q} />
      <div className="page-head">
        <div>
          <Link href={`/admin/calendar?date=${date}`} className="crumb link">
            Calendar
          </Link>
          <h1>Schedule Support</h1>
        </div>
      </div>
      {fams.length ? (
        <form action={createBlock} className="form">
          <Select label="Family" name="familyId" required defaultValue={family} options={[{ value: "", label: "Choose a family" }, ...fams.map((f) => ({ value: f.id, label: f.name }))]} />
          <BlockFields services={svcs} d={{ date }} />
          <fieldset className="fieldset">
            <legend>Repeat</legend>
            <Check label="Repeat this support" name="repeat" />
            <div className="weekday-picks" role="group" aria-label="Days of the week">
              {DAYS.map((d, i) => (
                <label key={d} className="check check--inline">
                  <input type="checkbox" name="weekdays" value={i + 1} aria-label={DAY_NAMES[i]} />
                  <span aria-hidden="true">{d}</span>
                </label>
              ))}
            </div>
            <div className="form-grid form-grid--2">
              <Select
                label="Every"
                name="interval"
                options={[
                  { value: "1", label: "Week" },
                  { value: "2", label: "Other week" },
                  { value: "3", label: "Three weeks" },
                  { value: "4", label: "Four weeks" },
                ]}
              />
              <Text label="Until" name="until" type="date" />
            </div>
          </fieldset>
          <Check label="Email the family that this is scheduled" name="notify" hint="Only for confirmed support, and only to adults with calendar access." />
          <div className="form-actions">
            <button type="submit" className="btn btn--primary">
              Schedule
            </button>
          </div>
        </form>
      ) : (
        <p className="block__note">
          Add a family first. <Link href="/admin/families/new" className="link">Add Family</Link>
        </p>
      )}
    </>
  );
}
