import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { renderEmailHtml, renderEmailText, renderNotification } from "./templates";

const ctx = { firstName: "Jamie", siteUrl: "https://kore.example", gymName: "KORE Fitness" };
const sql = readdirSync(path.join(process.cwd(), "supabase/migrations"))
  .map((f) => readFileSync(path.join(process.cwd(), "supabase/migrations", f), "utf8"))
  .join("\n");
const types = new Set([...sql.matchAll(/enqueue_notification\(\s*[\w.()]+\s*,\s*'([a-z_]+)'/g)].map((m) => m[1]));
// Types chosen with `case … then 'a' else 'b' end` inside the call.
for (const m of sql.matchAll(/enqueue_notification\(\s*[\w.()]+\s*,\s*case ([^\n]+) end/g)) {
  for (const t of m[1].matchAll(/(?:then|else) '([a-z_]+)'/g)) types.add(t[1]);
}
types.add("subscription_renewal_upcoming"); // queued from the Stripe webhook

const payload = { class_name: "KORE Class", date_label: "Monday 14 December", time_label: "05:45", plan_name: "KORE Four", amount_pence: 10000, currency: "gbp" };

describe("notification templates", () => {
  it("covers every notification type the database queues", () => {
    expect(types.size).toBeGreaterThanOrEqual(17);
    for (const t of types) expect(renderNotification(t, payload, ctx).heading, t).not.toBe("Account update");
  });
  it("includes class, day and time in booking emails", () => {
    const r = renderNotification("booking_confirmed", payload, ctx);
    expect(r.subject).toContain("Monday 14 December at 05:45");
    expect(r.cta?.url).toBe("https://kore.example/bookings");
  });
  it("tells members about a payment failure and how to fix it", () => {
    const r = renderNotification("payment_failed", payload, ctx);
    expect(r.lines.join(" ")).toMatch(/£100/);
    expect(r.cta?.url).toContain("/membership");
  });
  it("escapes member-supplied text in HTML", () => {
    const html = renderEmailHtml(renderNotification("booking_cancelled", { ...payload, cancelled_by: "admin", reason: "<script>x</script>" }, ctx), { ...ctx, firstName: "<b>" });
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<b>");
  });
  it("renders a plain-text alternative", () => {
    const text = renderEmailText(renderNotification("class_cancelled", payload, ctx), ctx);
    expect(text.startsWith("Hi Jamie,")).toBe(true);
    expect(text).not.toMatch(/\n\n\n/);
  });
});
