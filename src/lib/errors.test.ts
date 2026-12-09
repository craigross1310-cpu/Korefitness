import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { friendlyError } from "./errors";

const migrations = readdirSync(path.join(process.cwd(), "supabase/migrations"))
  .filter((f) => f.endsWith(".sql"))
  .map((f) => readFileSync(path.join(process.cwd(), "supabase/migrations", f), "utf8"))
  .join("\n");

describe("friendlyError", () => {
  it("has member-friendly copy for every error code the database raises", () => {
    const raised = new Set([...migrations.matchAll(/raise exception '([a-z_]+)'/g)].map((m) => m[1]));
    // Codes returned by booking_ineligibility_reason and re-raised dynamically.
    for (const m of migrations.matchAll(/return '([a-z_]+)';/g)) raised.add(m[1]);
    expect(raised.size).toBeGreaterThan(15);
    const generic = "Something went wrong. Please try again.";
    for (const code of raised) expect(friendlyError({ message: code }), code).not.toBe(generic);
  });
  it("maps the unique-index race to 'already booked'", () => {
    expect(friendlyError({ message: 'duplicate key value violates unique constraint "bookings_one_live_per_member"' })).toMatch(/already booked/);
  });
  it("never leaks raw database errors", () => {
    expect(friendlyError({ message: 'relation "secret_table" does not exist' })).toBe("Something went wrong. Please try again.");
  });
});
