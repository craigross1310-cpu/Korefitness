/**
 * Local demo data: an owner account, a demo member and a set of members with
 * bookings and payments so every screen has something to show.
 *
 *   npx tsx scripts/seed-demo.ts
 *
 * Refuses to run against anything but a local Supabase unless FORCE_SEED=1.
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";

for (const line of readFileSync(".env.local", "utf8").split("\n")) {
  const m = line.match(/^([A-Z_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, "");
}
const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const key = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY)!;
if (!/127\.0\.0\.1|localhost/.test(url) && process.env.FORCE_SEED !== "1") {
  console.error("Refusing to seed a non-local database. Set FORCE_SEED=1 to override.");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });

const FIRST = ["Aisha", "Callum", "Eilidh", "Fraser", "Isla", "Jamie", "Kirsty", "Lewis", "Morven", "Niall", "Rory", "Skye", "Euan", "Hannah", "Ross", "Megan", "Ewan", "Lucy", "Andrew", "Freya"];
const LAST = ["MacLeod", "Campbell", "Stewart", "Robertson", "Murray", "Reid", "Fraser", "Ross", "Morrison", "Kerr", "Grant", "Hamilton", "Scott", "Paterson", "Watson", "Young", "Mitchell", "Gray", "Hughes", "Wallace"];

async function user(email: string, password: string, full_name: string) {
  const { data: list } = await db.auth.admin.listUsers({ perPage: 1000 });
  const existing = list?.users.find((u) => u.email === email);
  if (existing) return existing.id;
  const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name } });
  if (error) throw error;
  return data.user.id;
}

async function main() {
  const { data: plans } = await db.from("membership_plans").select("id, slug, price_pence");
  const plan = (slug: string) => plans!.find((p) => p.slug === slug)!;

  const adminId = await user("owner@kore.test", "KoreOwner123!", "KORE Owner");
  await db.from("profiles").update({ role: "admin", phone: "07700 900000" }).eq("id", adminId);

  const memberId = await user("member@kore.test", "KoreMember123!", "Jamie Robertson");
  await db.from("profiles").update({ phone: "07700 900123" }).eq("id", memberId);
  const { data: hasSub } = await db.from("subscriptions").select("id").eq("user_id", memberId).limit(1);
  if (!hasSub?.length) {
    await db.from("subscriptions").insert({ user_id: memberId, plan_id: plan("kore-four").id, status: "active", provider: "manual", price_pence: 10000, started_at: new Date(Date.now() - 86400e3 * 120).toISOString(), current_period_end: new Date(Date.now() + 86400e3 * 18).toISOString() });
  }

  const slugs = ["kore-unlimited", "kore-unlimited", "kore-four", "kore-three", "kore-four", "kore-three"];
  const ids: string[] = [];
  for (let i = 0; i < 20; i++) {
    const name = `${FIRST[i]} ${LAST[i]}`;
    const id = await user(`${FIRST[i].toLowerCase()}.${LAST[i].toLowerCase()}@kore.test`, "KoreMember123!", name);
    ids.push(id);
    const { data: s } = await db.from("subscriptions").select("id").eq("user_id", id).limit(1);
    if (!s?.length) {
      const p = plan(slugs[i % slugs.length]);
      const status = i === 7 ? "past_due" : i === 13 ? "canceled" : "active";
      const { data: sub } = await db.from("subscriptions").insert({ user_id: id, plan_id: p.id, status, provider: "manual", price_pence: p.price_pence, started_at: new Date(Date.now() - 86400e3 * (20 + i * 9)).toISOString(), cancel_at_period_end: i === 4 }).select("id").single();
      for (let m = 0; m < 3; m++) {
        await db.from("payments").insert({ user_id: id, subscription_id: sub!.id, amount_pence: p.price_pence, status: i === 7 && m === 0 ? "failed" : "paid", description: "Monthly membership", billing_reason: m === 2 ? "subscription_create" : "subscription_cycle", paid_at: new Date(Date.now() - 86400e3 * (2 + m * 30 + i)).toISOString(), created_at: new Date(Date.now() - 86400e3 * (2 + m * 30 + i)).toISOString() });
      }
    }
  }

  // Past sessions with attendance (for history and charts)
  const { data: cls } = await db.from("classes").select("id").limit(1).single();
  for (let d = 1; d <= 42; d++) {
    const day = new Date(Date.now() - d * 86400e3);
    const iso = day.getUTCDay() === 0 ? 7 : day.getUTCDay();
    const times = iso === 6 ? ["08:30"] : iso === 7 ? [] : iso === 2 || iso === 4 ? ["05:45", "06:45", "18:00"] : ["05:45", "06:45"];
    for (const t of times) {
      const dateKey = day.toISOString().slice(0, 10);
      const starts = new Date(`${dateKey}T${t}:00Z`);
      const { data: exists } = await db.from("class_sessions").select("id").eq("session_date", dateKey).eq("starts_at", starts.toISOString()).maybeSingle();
      if (exists) continue;
      const cap = iso === 6 ? 30 : 16;
      const { data: sess } = await db.from("class_sessions").insert({ class_id: cls!.id, session_date: dateKey, starts_at: starts.toISOString(), ends_at: new Date(starts.getTime() + 45 * 60e3).toISOString(), capacity: cap }).select("id").single();
      const n = Math.min(ids.length, Math.floor(cap * (0.45 + ((d * 7 + t.length) % 5) / 10)));
      const people = [...ids].sort(() => Math.random() - 0.5).slice(0, n);
      if (d < 21 && Math.random() > 0.4) people.push(memberId);
      await db.from("bookings").insert(people.map((u, k) => ({ session_id: sess!.id, user_id: u, status: k % 9 === 0 ? "no_show" : "attended", booked_at: new Date(starts.getTime() - 86400e3 * 2).toISOString() })));
    }
  }

  // Upcoming bookings via the real booking function rules (service role bypasses auth.uid, so insert directly for eligible members)
  await db.rpc("generate_sessions", { p_days: 28 });
  const { data: upcoming } = await db.from("class_sessions").select("id, capacity, starts_at, session_date").gt("starts_at", new Date().toISOString()).order("starts_at").limit(14);
  for (const [i, s] of (upcoming ?? []).entries()) {
    const target = i === 1 ? s.capacity : Math.floor(s.capacity * (0.3 + (i % 4) * 0.15));
    const { count } = await db.from("bookings").select("id", { count: "exact", head: true }).eq("session_id", s.id);
    if (count) continue;
    const pool = ids.filter((_, k) => k !== 7 && k !== 13);
    const rows = pool.slice(0, Math.min(target, pool.length)).map((u) => ({ session_id: s.id, user_id: u, source: "admin" }));
    if (rows.length) await db.from("bookings").insert(rows);
  }
  await db.from("notifications").update({ status: "skipped" }).eq("status", "pending");

  console.log("Demo data ready.\n  Owner:  owner@kore.test / KoreOwner123!\n  Member: member@kore.test / KoreMember123!");
}

main().catch((e) => { console.error(e); process.exit(1); });
