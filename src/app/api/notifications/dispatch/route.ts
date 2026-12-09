import { NextResponse } from "next/server";
import { dispatchNotifications } from "@/lib/notifications/dispatch";
import { isAuthorisedCron } from "@/lib/cron-auth";

/**
 * Flushes the notification outbox. Point a Supabase Database Webhook
 * (table: notifications, event: INSERT) at this URL with the header
 * `Authorization: Bearer <CRON_SECRET>` for instant delivery of every
 * database-triggered notification.
 */
export async function POST(request: Request) {
  if (!isAuthorisedCron(request)) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  return NextResponse.json(await dispatchNotifications(100));
}

export const GET = POST;
