import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Search, UserPlus, Users } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import { PageHeader } from "@/components/ui/page-header";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { membershipStatus } from "@/components/member/membership-status";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Members" };

const FILTERS = [
  ["all", "All"], ["active", "Active"], ["attention", "Payment issues"], ["none", "No membership"], ["suspended", "Suspended"],
] as const;

export default async function MembersPage({ searchParams }: PageProps<"/admin/members">) {
  await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const filter = typeof sp.filter === "string" ? sp.filter : "all";
  const supabase = await createClient();

  let req = supabase
    .from("profiles")
    .select("id, full_name, email, phone, status, role, created_at, subscriptions(status, cancel_at_period_end, created_at, provider, membership_plans(name))")
    .order("full_name")
    .limit(500);
  const safe = q.replace(/[%,()]/g, "");
  if (safe) req = req.or(`full_name.ilike.%${safe}%,email.ilike.%${safe}%,phone.ilike.%${safe}%`);
  const { data } = await req;

  type SubLite = { status: string; cancel_at_period_end: boolean; created_at: string; provider: string; membership_plans: { name: string } | null };
  const rows = (data ?? []).map((p) => {
    const subs = (p.subscriptions as SubLite[]).sort((a, b) => b.created_at.localeCompare(a.created_at));
    const rank = (s: SubLite) => (["active", "trialing"].includes(s.status) ? 0 : ["past_due", "unpaid", "incomplete"].includes(s.status) ? 1 : 2);
    const sub = [...subs].sort((a, b) => rank(a) - rank(b))[0] ?? null;
    return { ...p, sub };
  });
  const filtered = rows.filter((r) => {
    const live = r.sub && ["active", "trialing"].includes(r.sub.status);
    switch (filter) {
      case "active": return live && r.status === "active";
      case "attention": return r.sub && ["past_due", "unpaid", "incomplete"].includes(r.sub.status);
      case "none": return !r.sub || !["active", "trialing", "past_due", "unpaid", "incomplete"].includes(r.sub.status);
      case "suspended": return r.status === "suspended";
      default: return true;
    }
  });

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Members" title="Members" description={`${rows.length} registered`} action={<ButtonLink href="/admin/members/new" size="sm"><UserPlus className="size-4" /> Add member</ButtonLink>} />

      <form className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ash" />
          <input name="q" defaultValue={q} placeholder="Search by name, email or phone" aria-label="Search members"
            className="h-12 w-full rounded-full bg-white pl-11 pr-4 text-[15px] ring-1 ring-line placeholder:text-ash focus:outline-none focus:ring-2 focus:ring-ink" />
          <input type="hidden" name="filter" value={filter} />
        </div>
      </form>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {FILTERS.map(([key, label]) => (
          <Link key={key} href={`/admin/members?filter=${key}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
            className={cn("shrink-0 rounded-full px-4 py-2 text-[13px] font-medium ring-1 transition", filter === key ? "bg-ink text-white ring-ink" : "bg-white text-mute ring-line hover:text-ink")}>
            {label}
          </Link>
        ))}
      </div>

      {filtered.length ? (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl bg-white ring-1 ring-line">
          {filtered.map((m) => {
            const st = m.sub ? membershipStatus(m.sub) : null;
            return (
              <li key={m.id}>
                <Link href={`/admin/members/${m.id}`} className="flex items-center gap-3.5 px-4 py-3.5 transition hover:bg-paper sm:px-5">
                  <Avatar name={m.full_name || m.email} />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 truncate text-[14px] font-medium">
                      {m.full_name || "—"} {m.role === "admin" && <Badge tone="dark">Owner</Badge>}
                    </p>
                    <p className="truncate text-[13px] text-mute">{m.email}</p>
                  </div>
                  <div className="hidden w-40 text-[13px] md:block">
                    <p className="font-medium">{m.sub?.membership_plans?.name ?? "—"}</p>
                    <p className="text-[12px] text-mute">Joined {formatDate(m.created_at)}</p>
                  </div>
                  <div className="flex w-32 flex-col items-end gap-1">
                    {m.status === "suspended" ? <Badge tone="bad">Suspended</Badge> : st ? <Badge tone={st.tone}>{st.label}</Badge> : <Badge tone="outline">No plan</Badge>}
                    <span className="text-[12px] text-mute md:hidden">{m.sub?.membership_plans?.name}</span>
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-ash" />
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState icon={Users} title="No members found" description={q ? `Nothing matches “${q}”.` : "No members in this group yet."} />
      )}
    </div>
  );
}
