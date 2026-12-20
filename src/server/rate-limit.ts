import "server-only";
import { sql } from "drizzle-orm";
import type { DbOrTx } from "./db";
import { rateLimits } from "./db/schema";

/**
 * Fixed-window limiter stored in Postgres, so limits hold across serverless instances.
 * Keys are hashed by callers when they contain email addresses.
 */
export async function hitLimit(db: DbOrTx, key: string, limit: number, windowSeconds: number, now = new Date()): Promise<boolean> {
  const windowStart = new Date(Math.floor(now.getTime() / (windowSeconds * 1000)) * windowSeconds * 1000);
  const [row] = await db
    .insert(rateLimits)
    .values({ key, windowStart, count: 1 })
    .onConflictDoUpdate({ target: [rateLimits.key, rateLimits.windowStart], set: { count: sql`${rateLimits.count} + 1` } })
    .returning({ count: rateLimits.count });
  if (Math.random() < 0.02) await db.delete(rateLimits).where(sql`${rateLimits.windowStart} < now() - interval '2 days'`);
  return row.count <= limit;
}
