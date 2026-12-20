import type { Metadata } from "next";
import Link from "next/link";
import { FamilyFields } from "@/components/admin/FamilyForm";
import { Text } from "@/components/admin/fields";
import { Notices, type SP } from "@/components/portal/Notices";
import { createFamily } from "../../../actions";

export const metadata: Metadata = { title: "Add Family" };

export default async function NewFamily({ searchParams }: { searchParams: SP }) {
  const q = await searchParams;
  return (
    <>
      <Notices q={q} />
      <div className="page-head">
        <div>
          <Link href="/admin/families" className="crumb link">
            Families
          </Link>
          <h1>Add Family</h1>
        </div>
      </div>
      <form action={createFamily} className="form">
        <fieldset className="fieldset">
          <legend>Primary adult</legend>
          <div className="form-grid form-grid--3">
            <Text label="Name" name="adultName" autoComplete="off" />
            <Text label="Email" name="adultEmail" type="email" autoComplete="off" />
            <Text label="Phone" name="adultPhone" type="tel" autoComplete="off" />
          </div>
          <p className="hint">You can invite them to the family portal from the family&rsquo;s Account Access tab.</p>
        </fieldset>
        <FamilyFields />
        <div className="form-actions">
          <button type="submit" className="btn btn--primary">
            Add Family
          </button>
        </div>
      </form>
    </>
  );
}
