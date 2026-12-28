import "server-only";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

/**
 * Database access. Production and development use node-postgres against DATABASE_URL
 * (any Postgres host: Neon, Vercel Postgres, Supabase, RDS…). Tests inject an embedded
 * PGlite instance with `setDb`.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Db = PgDatabase<PgQueryResultHKT, typeof schema, any>;
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
export type DbOrTx = Db | Tx;

let instance: Db | null = null;

export function setDb(db: Db | null) {
  instance = db;
}

/**
 * The connection string. DATABASE_URL, or LIVE_DATABASE_URL: the name Vercel gives it
 * when the live Neon database is connected with the connection name "LIVE" (needed
 * because the test database already uses DATABASE_URL in Preview).
 */
export function databaseUrl(env: NodeJS.ProcessEnv = process.env) {
  return env.DATABASE_URL?.trim() || env.LIVE_DATABASE_URL?.trim() || "";
}

export function isDatabaseConfigured() {
  return Boolean(instance || databaseUrl());
}

export function getDb(): Db {
  if (instance) return instance;
  const url = databaseUrl();
  if (!url) throw new Error("DATABASE_URL is not configured");
  // Loaded lazily so the public site builds and runs without a database.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { Pool } = require("pg") as typeof import("pg");
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { drizzle } = require("drizzle-orm/node-postgres") as typeof import("drizzle-orm/node-postgres");
  const pool = new Pool({ connectionString: url, max: 5, ssl: /sslmode=require|neon\.tech/.test(url) ? { rejectUnauthorized: true } : undefined });
  instance = drizzle(pool, { schema }) as unknown as Db;
  return instance;
}

export { schema };
