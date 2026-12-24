import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/database.types";
import { getFeatures, isDemo } from "@/lib/tier";

const MEMBER_PATHS = ["/dashboard", "/classes", "/membership", "/bookings", "/profile", "/progress"];
const AUTH_PATHS = ["/login", "/signup"];
/** Pages that only exist in some packages (pages also check, this makes it a real 404). */
const GATED: Array<[string, "goals" | "insights"]> = [
  ["/progress", "goals"],
  ["/admin/check-ins", "goals"],
  ["/admin/insights", "insights"],
];

/** Refreshes the Supabase session cookie and does optimistic route guarding. */
export async function updateSession(request: NextRequest) {
  const gated = GATED.find(([p]) => request.nextUrl.pathname === p || request.nextUrl.pathname.startsWith(p + "/"));
  // The package comparison page is a sales page for the demo sites only.
  const demoOnly = request.nextUrl.pathname === "/packages" && !isDemo();
  if (demoOnly || (gated && !getFeatures()[gated[1]])) {
    return NextResponse.rewrite(new URL("/not-in-this-package", request.url), { status: 404 });
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  // Do not run code between createServerClient and getClaims().
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);
  const path = request.nextUrl.pathname;

  const needsAuth = path.startsWith("/admin") || MEMBER_PATHS.some((p) => path === p || path.startsWith(p + "/"));
  if (needsAuth && !signedIn) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(path + request.nextUrl.search)}`;
    return copyCookies(response, NextResponse.redirect(url));
  }

  if (signedIn && AUTH_PATHS.includes(path)) {
    const next = request.nextUrl.searchParams.get("next");
    const target = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
    return copyCookies(response, NextResponse.redirect(new URL(target, request.url)));
  }

  return response;
}

function copyCookies(from: NextResponse, to: NextResponse) {
  from.cookies.getAll().forEach((c) => to.cookies.set(c));
  return to;
}
