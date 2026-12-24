import "server-only";
import { createServiceClient } from "@/lib/supabase/admin";
import { env } from "@/lib/env";
import { firstName } from "@/lib/format";
import { renderEmailHtml, renderEmailText, renderNotification, type NotificationPayload } from "./templates";
import { sendEmail } from "./channels";
import { GYM_NAME } from "@/lib/brand";

const MAX_ATTEMPTS = 5;

/**
 * Deliver queued notifications. Safe to call concurrently (rows are claimed
 * with SKIP LOCKED) and from anywhere on the server: after server actions,
 * from the Stripe webhook and from the scheduled cron.
 */
export async function dispatchNotifications(limit = 50) {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY && !process.env.SUPABASE_SECRET_KEY) return { sent: 0, failed: 0, skipped: 0 };
  const db = createServiceClient();
  const { data: rows, error } = await db.rpc("claim_notifications", { p_limit: limit, p_channel: "email" });
  if (error) throw error;
  if (!rows?.length) return { sent: 0, failed: 0, skipped: 0 };

  const [{ data: settings }, { data: profiles }] = await Promise.all([
    db.from("gym_settings").select("gym_name, instagram_url").eq("id", 1).maybeSingle(),
    db.from("profiles").select("id, email, full_name").in("id", [...new Set(rows.map((r) => r.user_id).filter((v): v is string => !!v))]),
  ]);
  const people = new Map((profiles ?? []).map((p) => [p.id, p]));
  const result = { sent: 0, failed: 0, skipped: 0 };

  for (const n of rows) {
    const person = n.user_id ? people.get(n.user_id) : null;
    if (!person?.email) {
      await db.from("notifications").update({ status: "skipped", last_error: "No email address" }).eq("id", n.id);
      result.skipped++;
      continue;
    }
    const ctx = { firstName: firstName(person.full_name), siteUrl: env.siteUrl, gymName: settings?.gym_name ?? GYM_NAME };
    try {
      const rendered = renderNotification(n.type, n.payload as NotificationPayload, ctx);
      const out = await sendEmail({
        to: person.email,
        subject: rendered.subject,
        html: renderEmailHtml(rendered, { ...ctx, instagramUrl: settings?.instagram_url }),
        text: renderEmailText(rendered, ctx),
      });
      await db.from("notifications").update({
        status: out.status, sent_at: out.status === "sent" ? new Date().toISOString() : null, last_error: out.detail ?? null,
      }).eq("id", n.id);
      result[out.status === "sent" ? "sent" : "skipped"]++;
    } catch (e) {
      const retry = n.attempts < MAX_ATTEMPTS;
      await db.from("notifications").update({
        status: retry ? "pending" : "failed",
        last_error: (e as Error).message.slice(0, 500),
        scheduled_for: new Date(Date.now() + 2 ** n.attempts * 60_000).toISOString(),
      }).eq("id", n.id);
      result.failed++;
    }
  }
  return result;
}
