import { describe, expect, it } from "vitest";
import { freshDb } from "./helpers/db";

describe("database migrations", () => {
  it("create the portal schema and run only once", async () => {
    const db = await freshDb();
    const tables = await db.query<{ table_name: string }>(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY 1",
    );
    expect(tables.map((t) => t.table_name)).toEqual(
      expect.arrayContaining(["families", "invoices", "payments", "ledger_entries", "stripe_events", "user_sessions"]),
    );
    const { runMigrations } = await import("@/lib/db");
    await runMigrations(db);
    const applied = await db.query("SELECT name FROM schema_migrations");
    expect(applied).toHaveLength(1);
  });

  it("rolls back a failed transaction", async () => {
    const db = await freshDb();
    await expect(
      db.tx(async (q) => {
        await q.query("INSERT INTO families (display_name) VALUES ($1)", ["Rollback"]);
        throw new Error("boom");
      }),
    ).rejects.toThrow("boom");
    expect(await db.query("SELECT * FROM families")).toHaveLength(0);
  });
});
