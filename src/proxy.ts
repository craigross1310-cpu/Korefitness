import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    // Everything except static files, images and the Stripe webhook (raw body, no session).
    "/((?!_next/static|_next/image|favicon.ico|brand/|api/stripe/webhook|api/cron|api/notifications|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
