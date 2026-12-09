/**
 * Loads the demo data (supabase/demo/seed.sql) into the local database:
 * an owner, a demo member and 48 sample members with history, goals and check-ins.
 *
 *   npm run seed:demo
 *
 * Refuses to run against anything but a local database unless FORCE_SEED=1.
 */
import { readFileSync } from "node:fs";
import pg from "pg";

const url = process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:54322/postgres";
if (!/127\.0\.0\.1|localhost/.test(url) && process.env.FORCE_SEED !== "1") {
  console.error("Refusing to seed a non-local database. Set FORCE_SEED=1 to override.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: url });
client.on("notice", (n) => console.log(n.message));
await client.connect();
try {
  await client.query(readFileSync(new URL("../supabase/demo/seed.sql", import.meta.url), "utf8"));
} finally {
  await client.end();
}
