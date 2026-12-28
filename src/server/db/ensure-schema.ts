/**
 * Applies pending migrations from the server itself, so a newly connected database is
 * ready without anyone running a command. Runs only where the build would: Preview
 * deployments, and Production when MIGRATE_ON_DEPLOY=true. The SQL is embedded in the
 * code (migrations.generated.ts), so nothing is read from disk. Migrations are additive
 * and never drop or reset data. Uses drizzle's own bookkeeping (drizzle.__drizzle_migrations),
 * so `npm run db:migrate` and this agree, and an advisory lock keeps two instances from
 * applying the same migration at once.
 */
import { migrations } from "./migrations.generated";

function urlFrom(env: NodeJS.ProcessEnv) {
  return env.DATABASE_URL?.trim() || env.LIVE_DATABASE_URL?.trim() || "";
}

export function shouldMigrateAtStartup(env: NodeJS.ProcessEnv = process.env) {
  if (!urlFrom(env)) return false;
  return env.VERCEL_ENV === "preview" || /^\s*(true|yes|1)\s*$/i.test(env.MIGRATE_ON_DEPLOY ?? "");
}

let running: Promise<void> | null = null;

/**
 * `force` is for a request that found the tables missing (Postgres 42P01): a database
 * without them holds nothing that creating them could disturb, so the setting isn't
 * required then. Migrations only ever add.
 */
export function ensureSchema(env: NodeJS.ProcessEnv = process.env, opts: { force?: boolean } = {}): Promise<void> {
  if (!urlFrom(env)) return Promise.resolve();
  if (!opts.force && !shouldMigrateAtStartup(env)) return Promise.resolve();
  running ??= apply(urlFrom(env)).catch((e) => {
    running = null; // try again on the next request
    throw e;
  });
  return running;
}

async function apply(url: string) {
  const { Pool } = await import("pg");
  const { drizzle } = await import("drizzle-orm/node-postgres");
  const pool = new Pool({ connectionString: url, max: 1, ssl: /sslmode=require|neon\.tech/.test(url) ? { rejectUnauthorized: true } : undefined });
  const client = await pool.connect();
  try {
    await client.query("select pg_advisory_lock(727071)");
    const db = drizzle(client) as unknown as { dialect: { migrate: (m: unknown, s: unknown, c: object) => Promise<void> }; session: unknown };
    await db.dialect.migrate(migrations, db.session, {});
  } finally {
    await client.query("select pg_advisory_unlock(727071)").catch(() => {});
    client.release();
    await pool.end();
  }
}

/** A short, safe reference for an error: a Postgres or network code, never details. */
export function errorRef(e: unknown): string {
  const x = e as { code?: unknown; cause?: { code?: unknown }; name?: unknown };
  const code = x?.cause?.code ?? x?.code ?? x?.name ?? "unknown";
  return String(code).replace(/[^A-Za-z0-9_]/g, "").slice(0, 24) || "unknown";
}
