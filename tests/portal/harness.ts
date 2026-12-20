import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "@/server/db/schema";
import { setDb, type Db } from "@/server/db";

process.env.AUTH_SECRET ??= "test-secret-test-secret-test-secret-0123";
process.env.EMAIL_DELIVERY = "log";

/** A fresh in-memory Postgres with the real migrations applied. */
export async function freshDb(): Promise<Db> {
  const client = new PGlite();
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: "./drizzle" });
  setDb(db as unknown as Db);
  return db as unknown as Db;
}

export const TODAY = "2027-01-15";

export async function seedBasics(db: Db) {
  const [svc] = await db
    .insert(schema.services)
    .values([
      { name: "Daytime Postpartum Care", defaultRateCents: 5500, unit: "hour", sortOrder: 0 },
      { name: "Overnight Newborn Care", defaultRateCents: 6200, unit: "hour", sortOrder: 1 },
      { name: "Consultation", defaultRateCents: 12500, unit: "session", sortOrder: 2 },
    ])
    .returning();
  const all = await db.select().from(schema.services);
  const [fam] = await db.insert(schema.families).values({ displayName: "Avery" }).returning();
  const [user] = await db.insert(schema.users).values({ email: "sam@example.test", name: "Sam Avery", role: "family" }).returning();
  const [m] = await db.insert(schema.familyMembers).values({ familyId: fam.id, name: "Sam Avery", email: "sam@example.test", isPrimary: true, access: "full", userId: user.id, acceptedAt: new Date() }).returning();
  return { svc, services: all, family: fam, member: m, user };
}
