import "server-only";

/**
 * The portal database. Production uses Neon PostgreSQL (DATABASE_URL, a project in
 * Ellie's own Neon account, never Yalla's). Local development and tests can use PGlite,
 * an in-process PostgreSQL, with DATABASE_URL=pglite:memory or pglite:./.data/portal.
 *
 * Every query is parameterized. Never build SQL from user input.
 */
export interface Queryable {
  query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<T[]>;
}

export interface Db extends Queryable {
  /** Runs `fn` in one transaction; rolls back if it throws. */
  tx<T>(fn: (q: Queryable) => Promise<T>): Promise<T>;
  /** Runs a script of several statements without parameters (migrations only). */
  exec(sql: string): Promise<void>;
}

let current: Promise<Db> | null = null;

export class DatabaseNotConfigured extends Error {
  constructor() {
    super("DATABASE_URL is not set");
  }
}

export function databaseConfigured(env: NodeJS.ProcessEnv = process.env) {
  return Boolean(env.DATABASE_URL?.trim());
}

export function getDb(): Promise<Db> {
  if (!current) {
    const url = process.env.DATABASE_URL?.trim();
    if (!url) return Promise.reject(new DatabaseNotConfigured());
    current = url.startsWith("pglite:") ? openPglite(url.slice("pglite:".length)) : openNeon(url);
    current.catch(() => {
      current = null;
    });
  }
  return current;
}

/** Tests: use this database instead of DATABASE_URL. */
export function setDbForTests(db: Db | null) {
  current = db ? Promise.resolve(db) : null;
}

async function openNeon(connectionString: string): Promise<Db> {
  const { Pool } = await import("@neondatabase/serverless");
  const pool = new Pool({ connectionString, max: 5 });
  const run = async <T>(client: { query: (t: string, p?: unknown[]) => Promise<{ rows: unknown[] }> }, text: string, params?: unknown[]) =>
    (await client.query(text, params)).rows as T[];
  return {
    query: (text, params) => run(pool, text, params),
    exec: async (sql) => {
      await pool.query(sql);
    },
    tx: async (fn) => {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const result = await fn({ query: (text, params) => run(client, text, params) });
        await client.query("COMMIT");
        return result;
      } catch (error) {
        await client.query("ROLLBACK").catch(() => {});
        throw error;
      } finally {
        client.release();
      }
    },
  };
}

/** Wraps a PGlite instance (tests and local development). */
export async function openPglite(dataDir = "memory", migrate = true): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  const pg = new PGlite(dataDir === "memory" ? undefined : dataDir);
  let chain: Promise<unknown> = Promise.resolve();
  // PGlite has one connection: serialize transactions so they never interleave.
  const serial = <T>(fn: () => Promise<T>) => {
    const next = chain.then(fn, fn);
    chain = next.catch(() => {});
    return next;
  };
  const db: Db = {
    query: async (text, params) => (await pg.query(text, params as unknown[])).rows as never,
    exec: async (sql) => {
      await pg.exec(sql);
    },
    tx: (fn) =>
      serial(() =>
        pg.transaction(async (t) =>
          fn({ query: async (text, params) => (await t.query(text, params as unknown[])).rows as never }),
        ),
      ),
  };
  if (migrate) await runMigrations(db);
  return db;
}

export async function runMigrations(db: Db) {
  const { migrations } = await import("./migrations");
  await db.exec("CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())");
  const done = new Set((await db.query<{ name: string }>("SELECT name FROM schema_migrations")).map((r) => r.name));
  for (const m of migrations) {
    if (done.has(m.name)) continue;
    await db.exec(`BEGIN;\n${m.sql}\nINSERT INTO schema_migrations (name) VALUES ('${m.name.replace(/'/g, "")}');\nCOMMIT;`);
  }
}
