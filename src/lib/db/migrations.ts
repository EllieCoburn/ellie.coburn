import "server-only";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * SQL migrations from db/migrations, in file-name order. Used by PGlite (tests and
 * local development). Neon is migrated with `node scripts/migrate.mjs`.
 */
const dir = join(process.cwd(), "db", "migrations");

export const migrations = readdirSync(dir)
  .filter((f) => /^\d{4}_[a-z0-9_]+\.sql$/.test(f))
  .sort()
  .map((name) => ({ name, sql: readFileSync(join(dir, name), "utf8") }));
