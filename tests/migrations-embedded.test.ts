import { describe, it, expect } from "vitest";
import { migrations } from "@/server/db/migrations.generated";
// @ts-expect-error plain ESM script without types
import { readMigrations } from "../scripts/embed-migrations.mjs";

describe("embedded migrations", () => {
  it("match ./drizzle (run `node scripts/embed-migrations.mjs` after generating)", () => {
    expect(migrations).toEqual(readMigrations());
  });
});
