/**
 * Vercel's build (Vercel runs the "vercel-build" script in place of "build").
 *
 * Applies database migrations before building, without anyone running a command:
 * - Preview deployments: whenever DATABASE_URL is set (the test database).
 * - Production: only when MIGRATE_ON_DEPLOY=true, which Ellie sets herself once she
 *   authorizes the live database (CLAUDE.md, Release boundaries).
 * Migrations are additive and never drop or reset data (scripts/db-migrate.mts).
 */
import { spawnSync } from "node:child_process";

// The live database may be connected under the name "LIVE" (LIVE_DATABASE_URL).
if (!process.env.DATABASE_URL && process.env.LIVE_DATABASE_URL) process.env.DATABASE_URL = process.env.LIVE_DATABASE_URL;
const env = process.env.VERCEL_ENV;
const hasDb = Boolean(process.env.DATABASE_URL);
const migrate = hasDb && (env === "preview" || (env === "production" && /^\s*(true|yes|1)\s*$/i.test(process.env.MIGRATE_ON_DEPLOY ?? "")));

function run(cmd, args) {
  const r = spawnSync(cmd, args, { stdio: "inherit", shell: process.platform === "win32" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

if (migrate) {
  console.log(`[build] Applying database migrations (${env}).`);
  run("npx", ["tsx", "scripts/db-migrate.mts"]);
} else {
  console.log(`[build] Skipping migrations (${env ?? "local"}${hasDb ? "" : ", no DATABASE_URL"}).`);
}
run("npx", ["next", "build"]);
