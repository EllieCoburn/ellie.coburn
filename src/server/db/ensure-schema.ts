/**
 * Applies pending migrations when the server starts (instrumentation.ts), so a newly
 * connected database is ready without anyone running a command. Runs only where the
 * build would: Preview deployments, and Production when MIGRATE_ON_DEPLOY=true.
 * Migrations are additive and never drop or reset data. An advisory lock keeps two
 * instances starting at once from applying the same migration twice.
 */
import path from "node:path";

export function shouldMigrateAtStartup(env: NodeJS.ProcessEnv = process.env) {
  const url = env.DATABASE_URL?.trim() || env.LIVE_DATABASE_URL?.trim();
  if (!url) return false;
  return env.VERCEL_ENV === "preview" || env.MIGRATE_ON_DEPLOY === "true";
}

export async function ensureSchema(env: NodeJS.ProcessEnv = process.env) {
  if (!shouldMigrateAtStartup(env)) return;
  const url = (env.DATABASE_URL?.trim() || env.LIVE_DATABASE_URL?.trim())!;
  const { Pool } = await import("pg");
  const { drizzle } = await import("drizzle-orm/node-postgres");
  const { migrate } = await import("drizzle-orm/node-postgres/migrator");
  const pool = new Pool({ connectionString: url, max: 1, ssl: /sslmode=require|neon\.tech/.test(url) ? { rejectUnauthorized: true } : undefined });
  const client = await pool.connect();
  try {
    await client.query("select pg_advisory_lock(727071)");
    await migrate(drizzle(client), { migrationsFolder: path.join(process.cwd(), "drizzle") });
  } finally {
    await client.query("select pg_advisory_unlock(727071)").catch(() => {});
    client.release();
    await pool.end();
  }
}
