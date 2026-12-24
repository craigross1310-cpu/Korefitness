import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { dispatchNotifications } from "@/lib/notifications/dispatch";
import { isAuthorisedCron } from "@/lib/cron-auth";
import { getFeatures } from "@/lib/tier";

/**
 * Sunday 4pm (UK): remind members who haven't checked in this week.
 * Scheduled in vercel.json at 16:00 UTC, which is 4pm in winter and 5pm in
 * summer, so it always lands inside the gym's 4pm – 8pm check-in window.
 */
export async function GET(request: Request) {
  if (!isAuthorisedCron(request)) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  if (!getFeatures().goals) return NextResponse.json({ skipped: "Check-ins aren't part of this package." });
  const db = createServiceClient();
  const { data: queued, error } = await db.rpc("enqueue_check_in_reminders");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const notifications = await dispatchNotifications(500);
  return NextResponse.json({ queued, notifications });
}
