import { Area, Check, Select, Text, dollars } from "./fields";

type Svc = { id: string; name: string };
export type BlockDefaults = {
  serviceId?: string | null;
  customServiceName?: string | null;
  date?: string;
  startTime?: string;
  endTime?: string;
  scheduleStatus?: string;
  location?: string | null;
  familyNotes?: string | null;
  privateNotes?: string | null;
  rateOverrideCents?: number | null;
  flatFeeCents?: number | null;
};

/** The fields shared by scheduling and editing a support block. */
export function BlockFields({ services, d = {} }: { services: Svc[]; d?: BlockDefaults }) {
  return (
    <>
      <div className="form-grid form-grid--2">
        <Select
          label="Service"
          name="serviceId"
          defaultValue={d.serviceId ?? (d.customServiceName ? "" : services[0]?.id)}
          options={[...services.map((s) => ({ value: s.id, label: s.name })), { value: "", label: "Other (name it below)" }]}
        />
        <Text label="Other service name" name="customServiceName" hint="Only when the service is Other." defaultValue={d.customServiceName ?? ""} autoComplete="off" />
      </div>
      <div className="form-grid form-grid--4">
        <Text label="Date" name="date" type="date" required defaultValue={d.date} />
        <Text label="Start" name="startTime" type="time" required defaultValue={d.startTime ?? "09:00"} />
        <Text label="End" name="endTime" type="time" required defaultValue={d.endTime ?? "13:00"} hint="Earlier than the start means the next morning." />
        <Select
          label="Status"
          name="scheduleStatus"
          defaultValue={d.scheduleStatus === "tentative" ? "tentative" : "confirmed"}
          options={[
            { value: "confirmed", label: "Confirmed" },
            { value: "tentative", label: "Tentative" },
          ]}
        />
      </div>
      <Text label="Location" name="location" hint="The family sees this." defaultValue={d.location ?? ""} autoComplete="off" />
      <Area label="Note for the family" name="familyNotes" rows={2} hint="Shown in the portal and in calendar files." defaultValue={d.familyNotes ?? ""} />
      <Area label="Private note" name="privateNotes" rows={2} hint="Only you see this." defaultValue={d.privateNotes ?? ""} />
      <details className="panel">
        <summary>Rate for This Support</summary>
        <div className="panel__body form-grid form-grid--2">
          <Text label="Hourly rate override ($)" name="rateOverride" inputMode="decimal" hint="Leave blank for the family or standard rate." defaultValue={dollars(d.rateOverrideCents)} autoComplete="off" />
          <Text label="Flat fee ($)" name="flatFee" inputMode="decimal" hint="Bills one fixed amount instead of hours." defaultValue={dollars(d.flatFeeCents)} autoComplete="off" />
        </div>
      </details>
      <Check label="Schedule anyway if it overlaps other support" name="allowOverlap" />
    </>
  );
}
