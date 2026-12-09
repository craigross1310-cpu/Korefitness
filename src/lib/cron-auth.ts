import { timingSafeEqual } from "node:crypto";
import { serverEnv } from "@/lib/env";

/** Vercel Cron (and Supabase DB webhooks) send `Authorization: Bearer <CRON_SECRET>`. */
export function isAuthorisedCron(request: Request) {
  const secret = serverEnv().cronSecret;
  if (!secret) return false;
  const header = request.headers.get("authorization") ?? "";
  const expected = `Bearer ${secret}`;
  const a = Buffer.from(header);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
