import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { dispatchNotifications } from "@/lib/notifications/dispatch";
import { isAuthorisedCron } from "@/lib/cron-auth";

/** Daily housekeeping: top up future sessions and flush the notification queue. */
export async function GET(request: Request) {
  if (!isAuthorisedCron(request)) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  const db = createServiceClient();
  const { data: generated, error } = await db.rpc("generate_sessions", { p_days: undefined });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const notifications = await dispatchNotifications(200);
  return NextResponse.json({ generated, notifications });
}
