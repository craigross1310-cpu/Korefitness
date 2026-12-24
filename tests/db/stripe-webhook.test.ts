/**
 * Stripe webhook handling against the real local database, with a stubbed
 * Stripe client (no network). Covers checkout, renewals, failed payments
 * blocking booking, recovery, plan changes, cancellation, idempotency and
 * out-of-order delivery.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";
import type Stripe from "stripe";
import { randomUUID } from "node:crypto";
import type { Database } from "@/lib/database.types";
import { handleStripeEvent } from "@/lib/billing/webhook";
import { CLASS, cleanup, createSession, createUser, rpc, sql } from "./helpers";

try { process.loadEnvFile(".env.local"); } catch {}

const db = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321",
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } },
);

const PRICE_FOUR = `price_test_four_${randomUUID().slice(0, 6)}`;
const PRICE_UNLIMITED = `price_test_unl_${randomUUID().slice(0, 6)}`;
const now = Math.floor(Date.now() / 1000);

/** In-memory stand-in for stripe.subscriptions.retrieve. */
const remote = new Map<string, Stripe.Subscription>();
const stripe = {
  subscriptions: {
    retrieve: async (id: string) => {
      const s = remote.get(id);
      if (!s) throw new Error(`No such subscription ${id}`);
      return s;
    },
  },
};

function makeSub(o: { id: string; customer: string; userId: string; price: string; amount: number; status: Stripe.Subscription.Status; cancelAtPeriodEnd?: boolean }) {
  const sub = {
    id: o.id,
    object: "subscription",
    customer: o.customer,
    status: o.status,
    metadata: { user_id: o.userId },
    cancel_at_period_end: o.cancelAtPeriodEnd ?? false,
    cancel_at: null,
    canceled_at: o.status === "canceled" ? now : null,
    ended_at: o.status === "canceled" ? now : null,
    start_date: now - 86400,
    items: { data: [{ price: { id: o.price, unit_amount: o.amount }, current_period_start: now - 86400, current_period_end: now + 29 * 86400 }] },
  } as unknown as Stripe.Subscription;
  remote.set(o.id, sub);
  return sub;
}

function makeInvoice(o: { id: string; subId: string; customer: string; amount: number; reason?: string }) {
  return {
    id: o.id,
    object: "invoice",
    customer: o.customer,
    currency: "gbp",
    amount_due: o.amount,
    amount_paid: o.amount,
    billing_reason: o.reason ?? "subscription_cycle",
    parent: { subscription_details: { subscription: o.subId, metadata: {} } },
    lines: { data: [{ description: "Membership", period: { start: now, end: now + 30 * 86400 } }] },
    status_transitions: { paid_at: now },
    period_start: now,
    period_end: now + 30 * 86400,
    next_payment_attempt: now + 30 * 86400,
  } as unknown as Stripe.Invoice;
}

const event = (type: string, object: unknown, id = `evt_${randomUUID()}`) =>
  ({ id, type, data: { object } }) as unknown as Stripe.Event;

const subRow = async (stripeId: string) =>
  (await sql<{ status: string; slug: string; price_pence: number; cancel_at_period_end: boolean }>(
    `select s.status, p.slug, s.price_pence, s.cancel_at_period_end from subscriptions s join membership_plans p on p.id = s.plan_id where s.stripe_subscription_id = $1`,
    [stripeId],
  ))[0];

let member: { id: string };
let monday: string;
const CUS = `cus_test_${randomUUID().slice(0, 8)}`;
const SUB = `sub_test_${randomUUID().slice(0, 8)}`;

beforeAll(async () => {
  await sql(
    `insert into plan_prices (plan_id, stripe_price_id, amount_pence)
     select id, $2, price_pence from membership_plans where slug = $1`,
    ["kore-four", PRICE_FOUR],
  );
  await sql(
    `insert into plan_prices (plan_id, stripe_price_id, amount_pence)
     select id, $2, price_pence from membership_plans where slug = $1`,
    ["kore-unlimited", PRICE_UNLIMITED],
  );
  member = await createUser({ name: "Stripe Member" });
  monday = await createSession({ weekday: 1, weeksAhead: 1 });
});

afterAll(async () => {
  await sql(`delete from plan_prices where stripe_price_id = any($1)`, [[PRICE_FOUR, PRICE_UNLIMITED]]);
  await sql(`delete from stripe_events where id like 'evt_%'`);
  await cleanup();
});

describe("Stripe webhooks", () => {
  it("checkout completion creates an active membership and links the customer", async () => {
    makeSub({ id: SUB, customer: CUS, userId: member.id, price: PRICE_FOUR, amount: 10000, status: "active" });
    await handleStripeEvent(event("checkout.session.completed", { mode: "subscription", subscription: SUB, customer: CUS }), { db, stripe });

    expect(await subRow(SUB)).toMatchObject({ status: "active", slug: "kore-four", price_pence: 10000 });
    const [p] = await sql<{ stripe_customer_id: string }>(`select stripe_customer_id from profiles where id = $1`, [member.id]);
    expect(p.stripe_customer_id).toBe(CUS);
    const types = await sql<{ type: string }>(`select type from notifications where user_id = $1`, [member.id]);
    expect(types.map((t) => t.type)).toContain("membership_activated");
  });

  it("records the first payment and sends a confirmation", async () => {
    await handleStripeEvent(
      event("invoice.paid", makeInvoice({ id: `in_${randomUUID()}`, subId: SUB, customer: CUS, amount: 10000, reason: "subscription_create" })),
      { db, stripe },
    );
    const pays = await sql<{ status: string; amount_pence: number }>(`select status, amount_pence from payments where user_id = $1`, [member.id]);
    expect(pays).toEqual([{ status: "paid", amount_pence: 10000 }]);
    expect((await rpc(member.id, "book_session", [monday])).ok).toBe(true);
  });

  it("ignores re-delivered events", async () => {
    const inv = makeInvoice({ id: `in_${randomUUID()}`, subId: SUB, customer: CUS, amount: 10000 });
    const e = event("invoice.paid", inv);
    expect(await handleStripeEvent(e, { db, stripe })).toEqual({ duplicate: false });
    expect(await handleStripeEvent(e, { db, stripe })).toEqual({ duplicate: true });
    const [{ n }] = await sql<{ n: number }>(`select count(*)::int n from payments where stripe_invoice_id = $1`, [inv.id]);
    expect(n).toBe(1);
  });

  it("a failed payment marks the membership past due, notifies and blocks booking", async () => {
    makeSub({ id: SUB, customer: CUS, userId: member.id, price: PRICE_FOUR, amount: 10000, status: "past_due" });
    await handleStripeEvent(event("invoice.payment_failed", makeInvoice({ id: `in_${randomUUID()}`, subId: SUB, customer: CUS, amount: 10000 })), { db, stripe });

    expect((await subRow(SUB)).status).toBe("past_due");
    const failed = await sql(`select 1 from payments where user_id = $1 and status = 'failed'`, [member.id]);
    expect(failed).toHaveLength(1);
    const notes = await sql<{ type: string }>(`select type from notifications where user_id = $1 and type = 'payment_failed'`, [member.id]);
    expect(notes.length).toBeGreaterThan(0);

    const friday = await createSession({ weekday: 5, weeksAhead: 1 });
    const r = await rpc(member.id, "book_session", [friday]);
    expect(r.ok).toBe(false);
    expect(!r.ok && r.error).toContain("payment_issue");
  });

  it("a successful retry restores booking", async () => {
    makeSub({ id: SUB, customer: CUS, userId: member.id, price: PRICE_FOUR, amount: 10000, status: "active" });
    await handleStripeEvent(event("invoice.paid", makeInvoice({ id: `in_${randomUUID()}`, subId: SUB, customer: CUS, amount: 10000 })), { db, stripe });
    expect((await subRow(SUB)).status).toBe("active");
    const friday = await createSession({ weekday: 5, weeksAhead: 1, hour: "13:00" });
    expect((await rpc(member.id, "book_session", [friday])).ok).toBe(true);
  });

  it("upgrading to Small Group Training unlocks small group PT", async () => {
    const tuesday = await createSession({ weekday: 2, weeksAhead: 1, classId: CLASS.pt });
    const before = await rpc(member.id, "book_session", [tuesday]);
    expect(!before.ok && before.error).toContain("not_included_in_plan");

    const sub = makeSub({ id: SUB, customer: CUS, userId: member.id, price: PRICE_UNLIMITED, amount: 12500, status: "active" });
    await handleStripeEvent(event("customer.subscription.updated", sub), { db, stripe });
    expect(await subRow(SUB)).toMatchObject({ slug: "kore-unlimited", price_pence: 12500 });
    expect((await rpc(member.id, "book_session", [tuesday])).ok).toBe(true);
  });

  it("uses the latest state from Stripe even when events arrive out of order", async () => {
    // Stripe already shows cancel-at-period-end; a stale 'updated' payload claims otherwise.
    makeSub({ id: SUB, customer: CUS, userId: member.id, price: PRICE_UNLIMITED, amount: 12500, status: "active", cancelAtPeriodEnd: true });
    const stale = { id: SUB, status: "active", cancel_at_period_end: false };
    await handleStripeEvent(event("customer.subscription.updated", stale), { db, stripe });
    expect((await subRow(SUB)).cancel_at_period_end).toBe(true);
  });

  it("sends a renewal reminder once per period", async () => {
    const inv = makeInvoice({ id: `upcoming_${randomUUID()}`, subId: SUB, customer: CUS, amount: 12500 });
    await handleStripeEvent(event("invoice.upcoming", inv), { db, stripe });
    await handleStripeEvent(event("invoice.upcoming", inv), { db, stripe });
    const rows = await sql(`select 1 from notifications where user_id = $1 and type = 'subscription_renewal_upcoming'`, [member.id]);
    expect(rows).toHaveLength(1);
  });

  it("cancellation ends access to booking", async () => {
    const sub = makeSub({ id: SUB, customer: CUS, userId: member.id, price: PRICE_UNLIMITED, amount: 12500, status: "canceled" });
    await handleStripeEvent(event("customer.subscription.deleted", sub), { db, stripe });
    expect((await subRow(SUB)).status).toBe("canceled");
    const wednesday = await createSession({ weekday: 3, weeksAhead: 1 });
    const r = await rpc(member.id, "book_session", [wednesday]);
    expect(!r.ok && r.error).toContain("no_active_membership");
  });

  it("an unknown price fails loudly so Stripe retries, and isn't marked processed", async () => {
    const other = await createUser({ name: "Unknown Price" });
    const id = `sub_test_${randomUUID().slice(0, 8)}`;
    const sub = makeSub({ id, customer: `cus_${randomUUID().slice(0, 8)}`, userId: other.id, price: "price_unknown", amount: 999, status: "active" });
    const e = event("customer.subscription.created", sub);
    await expect(handleStripeEvent(e, { db, stripe })).rejects.toThrow(/Cannot map subscription/);
    const [row] = await sql<{ processed_at: Date | null }>(`select processed_at from stripe_events where id = $1`, [e.id]);
    expect(row.processed_at).toBeNull();
  });
});
