import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { env, serverEnv } from "@/lib/env";

/**
 * Service-role client. Bypasses RLS — only for trusted server code
 * (Stripe webhooks, notification dispatch, auth admin). Never import from
 * client components.
 */
export function createServiceClient() {
  const key = serverEnv().supabaseServiceKey;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not configured");
  return createClient<Database>(env.supabaseUrl, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
