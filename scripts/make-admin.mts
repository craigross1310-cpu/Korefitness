/**
 * Give an existing account owner (admin) access.
 *
 *   npm run make-admin -- owner@example.com
 *
 * The person must have signed up first. Uses NEXT_PUBLIC_SUPABASE_URL and
 * SUPABASE_SERVICE_ROLE_KEY from the environment or .env.local. Run with
 * --revoke to turn an admin back into a member.
 */
import { createClient } from "@supabase/supabase-js";
import { existsSync, readFileSync } from "node:fs";

if (existsSync(".env.local")) {
  for (const line of readFileSync(".env.local", "utf8").split("\n")) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, "");
  }
}

const args = process.argv.slice(2);
const revoke = args.includes("--revoke");
const email = args.find((a) => !a.startsWith("--"))?.trim().toLowerCase();
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;

if (!email) {
  console.error("Usage: npm run make-admin -- someone@example.com [--revoke]");
  process.exit(1);
}
if (!url || !key) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first.");
  process.exit(1);
}

const db = createClient(url, key, { auth: { persistSession: false } });
const { data: profile, error } = await db.from("profiles").select("id, full_name, role").ilike("email", email).maybeSingle();
if (error) throw error;
if (!profile) {
  console.error(`No account found for ${email}. Ask them to sign up at /signup first.`);
  process.exit(1);
}
const role = revoke ? "member" : "admin";
const { error: upd } = await db.from("profiles").update({ role }).eq("id", profile.id);
if (upd) throw upd;
console.log(`${profile.full_name || email} is now ${role === "admin" ? "an owner (admin)" : "a member"}.`);
