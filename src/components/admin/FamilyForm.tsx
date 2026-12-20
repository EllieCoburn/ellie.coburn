import type { families } from "@/server/db/schema";
import { Area, Check, Select, Text } from "./fields";

type Family = typeof families.$inferSelect;

/** The household's details, billing preferences, notifications and contract terms. */
export function FamilyFields({ f }: { f?: Family }) {
  const t = f?.terms ?? {};
  return (
    <>
      <div className="form-grid form-grid--2">
        <Text label="Family name" name="displayName" required defaultValue={f?.displayName} hint={`Shown to the family as "the ${f?.displayName || "Rivera"} family".`} />
        <Select
          label="Preferred contact"
          name="preferredContact"
          defaultValue={f?.preferredContact ?? "email"}
          options={[
            { value: "email", label: "Email" },
            { value: "text", label: "Text message" },
            { value: "phone", label: "Phone call" },
          ]}
        />
        <Area label="Service address" name="serviceAddress" defaultValue={f?.serviceAddress ?? ""} />
        <Area label="Billing address" name="billingAddress" hint="Leave blank to use the service address on invoices." defaultValue={f?.billingAddress ?? ""} />
        <Text label="Agreement start" name="agreementStart" type="date" defaultValue={f?.agreementStart ?? ""} />
        <Text label="Agreement end" name="agreementEnd" type="date" defaultValue={f?.agreementEnd ?? ""} />
        <Text label="Payment terms (days after issue)" name="paymentTermsDays" type="number" min={0} max={90} defaultValue={f?.paymentTermsDays ?? 7} />
        <Select
          label="Billing frequency"
          name="billingFrequency"
          defaultValue={f?.billingFrequency ?? "weekly"}
          options={[
            { value: "weekly", label: "Weekly" },
            { value: "biweekly", label: "Every two weeks" },
            { value: "monthly", label: "Monthly" },
            { value: "per_service", label: "After each service" },
            { value: "custom", label: "Custom" },
          ]}
        />
      </div>
      <fieldset className="fieldset">
        <legend>Billing and notifications</legend>
        <Check label="Apply prepaid credit to new invoices automatically" name="autoApplyCredit" defaultChecked={f?.autoApplyCredit ?? true} />
        <Check label="Email schedule confirmations, changes and cancellations" name="notifyAppointments" defaultChecked={f?.notifyAppointments ?? true} />
        <Check label="Email appointment reminders" name="sendReminders" defaultChecked={f?.sendReminders ?? true} />
        <Check label="Email invoices when I send them" name="emailInvoices" defaultChecked={f?.emailInvoices ?? true} hint="Invoices are never sent automatically." />
      </fieldset>
      <fieldset className="fieldset">
        <legend>Agreement terms (for reference while billing; never applied automatically)</legend>
        <div className="form-grid form-grid--2">
          <Text label="Minimum booking (hours)" name="termsMinimumHours" inputMode="decimal" defaultValue={t.minimumMinutes ? String(t.minimumMinutes / 60) : ""} />
          <Text label="Rest period" name="termsRest" defaultValue={t.restPeriod ?? ""} />
          <Text label="Extended hours" name="termsExtended" defaultValue={t.extendedHours ?? ""} />
          <Text label="Cancellation" name="termsCancellation" defaultValue={t.cancellation ?? ""} />
          <Area label="Other terms" name="termsOther" className="span-all" defaultValue={t.other ?? ""} />
        </div>
      </fieldset>
    </>
  );
}
