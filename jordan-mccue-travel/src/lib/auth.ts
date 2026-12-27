import "server-only";
import { cookies } from "next/headers";
import { isDemo } from "./config";
import { DEMO_COOKIE } from "./demo/login";
import { supabaseServer } from "./supabase/server";

/** The real check behind the dashboard; the proxy only does a quick first pass. */
export async function isSignedInAdmin(): Promise<boolean> {
  if (isDemo) return (await cookies()).get(DEMO_COOKIE)?.value === "1";
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return false;
  const { data: admin } = await supabase.rpc("is_admin");
  return admin === true;
}
