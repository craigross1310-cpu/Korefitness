import { Pool, type PoolClient } from "pg";
import { randomUUID } from "node:crypto";

export const DB_URL =
  process.env.TEST_DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:54322/postgres";

export const pool = new Pool({ connectionString: DB_URL, max: 40 });

export const PLAN = {
  unlimited: "kore-unlimited",
  four: "kore-four",
  three: "kore-three",
} as const;

/** Class types (see the Kore set-up migration). */
export const CLASS = {
  large: "00000000-0000-4000-8000-000000000001",
  pt: "00000000-0000-4000-8000-000000000002",
  saturday: "00000000-0000-4000-8000-000000000003",
} as const;

const created: string[] = [];
const createdSessions: string[] = [];

/** Run SQL as the service/superuser (bypasses RLS). */
export async function sql<T = Record<string, unknown>>(text: string, params: unknown[] = []) {
  const res = await pool.query(text, params);
  return res.rows as T[];
}

/** Run a callback as a signed-in Supabase user (RLS applies). */
export async function asUser<T>(userId: string | null, fn: (c: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("begin");
    if (userId) {
      await client.query("set local role authenticated");
      await client.query("select set_config('request.jwt.claims', $1, true)", [
        JSON.stringify({ sub: userId, role: "authenticated" }),
      ]);
    } else {
      await client.query("set local role anon");
      await client.query("select set_config('request.jwt.claims', $1, true)", [
        JSON.stringify({ role: "anon" }),
      ]);
    }
    const out = await fn(client);
    await client.query("commit");
    return out;
  } catch (e) {
    await client.query("rollback").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

/** Call an RPC as a user and return either the result or the error message. */
export async function rpc(userId: string | null, fn: string, args: unknown[] = []) {
  const placeholders = args.map((_, i) => `$${i + 1}`).join(", ");
  try {
    const rows = await asUser(userId, (c) =>
      c.query(`select * from public.${fn}(${placeholders})`, args).then((r) => r.rows),
    );
    return { ok: true as const, rows };
  } catch (e) {
    return { ok: false as const, error: (e as Error).message };
  }
}

export async function createUser(opts: { name?: string; plan?: string | null; admin?: boolean; status?: string } = {}) {
  const id = randomUUID();
  const email = `test-${id.slice(0, 8)}@kore.test`;
  await sql(
    `insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_user_meta_data, created_at, updated_at)
     values ($1, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', $2, '', now(), $3, now(), now())`,
    [id, email, JSON.stringify({ full_name: opts.name ?? "Test Member" })],
  );
  created.push(id);
  if (opts.admin) await sql(`update profiles set role = 'admin' where id = $1`, [id]);
  if (opts.status) await sql(`update profiles set status = $2 where id = $1`, [id, opts.status]);
  if (opts.plan) {
    await sql(
      `insert into subscriptions (user_id, plan_id, status, provider, price_pence)
       select $1, id, $3::subscription_status, 'manual', price_pence from membership_plans where slug = $2`,
      [id, opts.plan, "active"],
    );
  }
  return { id, email };
}

/**
 * A one-off session on the next given ISO weekday (1-7), N weeks ahead. With
 * `sameWeek`, the day is taken from the Monday–Sunday week N weeks after this
 * one instead, so several sessions land in one calendar week.
 */
export async function createSession(opts: { weekday: number; capacity?: number; weeksAhead?: number; hour?: string; classId?: string; sameWeek?: boolean }) {
  const rows = await sql<{ id: string }>(
    `with d as (
       select case when $6::boolean
                then public.london_week_start() + 7 * $3::int + ($1::int - 1)
                else ((now() at time zone 'Europe/London')::date
                      + ((($1::int - extract(isodow from (now() at time zone 'Europe/London'))::int + 7) % 7) + 7 * $3::int))
              end as day
     )
     insert into class_sessions (class_id, session_date, starts_at, ends_at, capacity, is_one_off, title)
     select $5::uuid, d.day,
            (d.day + $4::time) at time zone 'Europe/London',
            (d.day + $4::time + interval '45 minutes') at time zone 'Europe/London',
            $2, true, 'Test session'
       from d
     returning id`,
    [opts.weekday, opts.capacity ?? 16, opts.weeksAhead ?? 1, opts.hour ?? "12:00", opts.classId ?? CLASS.large, opts.sameWeek ?? false],
  );
  createdSessions.push(rows[0].id);
  return rows[0].id;
}

export async function session(id: string) {
  const [s] = await sql<{ booked_count: number; waitlist_count: number; capacity: number; status: string; starts_at: Date }>(
    `select booked_count, waitlist_count, capacity, status, starts_at from class_sessions where id = $1`,
    [id],
  );
  return s;
}

export async function cleanup() {
  if (createdSessions.length) await sql(`delete from class_sessions where id = any($1)`, [createdSessions]);
  if (created.length) {
    await sql(`delete from payments where user_id = any($1)`, [created]);
    await sql(`delete from auth.users where id = any($1)`, [created]);
  }
  created.length = 0;
  createdSessions.length = 0;
}
