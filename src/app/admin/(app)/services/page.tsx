import type { Metadata } from "next";
import { getDb } from "@/server/db";
import { activeServices } from "@/server/admin/queries";
import { formatUsd } from "@/server/core/money";
import { Area, Select, Text, dollars } from "@/components/admin/fields";
import { Notices, type SP } from "@/components/portal/Notices";
import { loadCatalog, moveService, saveService, setServiceArchived } from "../../actions";

export const metadata: Metadata = { title: "Services" };

const UNITS = [
  { value: "hour", label: "Per hour" },
  { value: "session", label: "Per session" },
  { value: "overnight", label: "Per overnight" },
  { value: "day", label: "Per day" },
  { value: "flat", label: "Flat fee" },
  { value: "quantity", label: "Per item" },
  { value: "package", label: "Per arrangement" },
];
const TONES = [
  { value: "0", label: "Graphite" },
  { value: "1", label: "Green" },
  { value: "2", label: "Gray" },
  { value: "3", label: "Dark gray" },
  { value: "4", label: "Dark green" },
  { value: "5", label: "Light gray" },
];
const unitWord = (u: string) => (u === "hour" ? "/hour" : u === "flat" ? " flat" : ` per ${u === "package" ? "arrangement" : u === "quantity" ? "item" : u}`);

type Svc = Awaited<ReturnType<typeof activeServices>>[number];

function ServiceForm({ s }: { s?: Svc }) {
  const k = s?.id ?? "new";
  return (
    <form action={saveService} className="form mt-6">
      {s ? <input type="hidden" name="serviceId" value={s.id} /> : null}
      <div className="form-grid form-grid--4">
        <Text label="Name" name="name" id={`name-${k}`} required defaultValue={s?.name} className="span-2" autoComplete="off" />
        <Text label="Standard rate ($)" name="rate" id={`rate-${k}`} inputMode="decimal" required defaultValue={dollars(s?.defaultRateCents ?? null)} autoComplete="off" />
        <Select label="Billed" name="unit" id={`unit-${k}`} defaultValue={s?.unit ?? "hour"} options={UNITS} />
        <Text label="Minimum (hours)" name="minimumHours" id={`min-${k}`} inputMode="decimal" defaultValue={s?.minimumMinutes ? String(s.minimumMinutes / 60) : ""} autoComplete="off" />
        <Select label="Calendar color" name="tone" id={`tone-${k}`} defaultValue={String(s?.tone ?? 0)} options={TONES} />
      </div>
      <Area label="Description" name="description" id={`desc-${k}`} rows={2} defaultValue={s?.description ?? ""} hint="Only you see this." />
      <div className="form-actions">
        <button type="submit" className="btn btn--primary btn--small">
          Save
        </button>
      </div>
    </form>
  );
}

export default async function AdminServices({ searchParams }: { searchParams: SP }) {
  const q = await searchParams;
  const all = await activeServices(getDb(), true);
  const live = all.filter((s) => !s.archivedAt);
  const archived = all.filter((s) => s.archivedAt);
  return (
    <>
      <Notices q={q} />
      <div className="page-head">
        <h1>Services</h1>
      </div>
      <p className="muted" style={{ maxWidth: "40em" }}>
        Standard rates used when you schedule support. A family rate overrides one for that family, and a single support block or invoice line can override
        it again. Changing a rate never changes an invoice already issued.
      </p>
      {!all.length ? (
        <form action={loadCatalog} className="form-actions mt-6">
          <button type="submit" className="btn btn--primary">
            Add My Services and Approved Rates
          </button>
        </form>
      ) : null}
      <ul className="rows mt-6">
        {live.map((s, i) => (
          <li key={s.id} className="row" style={{ gridTemplateColumns: "1fr" }}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 8 }}>
              <div className={`tone-${s.tone}`} style={{ borderLeft: "3px solid var(--tone)", paddingLeft: 12 }}>
                <p className="row__title">{s.name}</p>
                <p className="row__meta">
                  {s.defaultRateCents ? `${formatUsd(s.defaultRateCents)}${unitWord(s.unit)}` : "Arranged individually"}
                  {s.minimumMinutes ? ` · ${s.minimumMinutes / 60}-hour minimum` : ""}
                </p>
              </div>
              <div className="line__tools">
                <form action={moveService}>
                  <input type="hidden" name="serviceId" value={s.id} />
                  <input type="hidden" name="dir" value="up" />
                  <button type="submit" className="icon-btn" disabled={i === 0} aria-label={`Move ${s.name} up`}>
                    ↑
                  </button>
                </form>
                <form action={moveService}>
                  <input type="hidden" name="serviceId" value={s.id} />
                  <input type="hidden" name="dir" value="down" />
                  <button type="submit" className="icon-btn" disabled={i === live.length - 1} aria-label={`Move ${s.name} down`}>
                    ↓
                  </button>
                </form>
                <form action={setServiceArchived}>
                  <input type="hidden" name="serviceId" value={s.id} />
                  <input type="hidden" name="archive" value="1" />
                  <button type="submit" className="link-button">
                    Archive<span className="sr-only"> {s.name}</span>
                  </button>
                </form>
              </div>
            </div>
            <details>
              <summary className="link-button">Edit {s.name}</summary>
              <ServiceForm s={s} />
            </details>
          </li>
        ))}
      </ul>
      <details className="panel mt-8">
        <summary>Add a Service</summary>
        <div className="panel__body">
          <ServiceForm />
        </div>
      </details>
      {archived.length ? (
        <section className="block mt-8">
          <div className="block__head">
            <h2>Archived</h2>
          </div>
          <ul className="rows">
            {archived.map((s) => (
              <li key={s.id} className="row">
                <div className="row__main">
                  <p className="row__title">{s.name}</p>
                </div>
                <form action={setServiceArchived} className="row__side">
                  <input type="hidden" name="serviceId" value={s.id} />
                  <input type="hidden" name="archive" value="0" />
                  <button type="submit" className="link-button">
                    Restore<span className="sr-only"> {s.name}</span>
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
