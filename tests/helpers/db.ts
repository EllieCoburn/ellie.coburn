import { openPglite, setDbForTests, type Db } from "@/lib/db";

/** A fresh, migrated in-memory PostgreSQL for one test file. */
export async function freshDb(): Promise<Db> {
  const db = await openPglite("memory");
  setDbForTests(db);
  return db;
}
