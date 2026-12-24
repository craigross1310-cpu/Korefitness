import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquareText } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { requireFeature } from "@/lib/tier";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { CheckInCard, CHECK_IN_SELECT, type AdminCheckIn } from "@/components/admin/check-in-card";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Check-ins" };

export default async function CheckInsPage({ searchParams }: PageProps<"/admin/check-ins">) {
  requireFeature("goals");
  await requireAdmin();
  const sp = await searchParams;
  const tab = sp.tab === "all" ? "all" : "waiting";
  const supabase = await createClient();
  let q = supabase.from("check_ins").select(CHECK_IN_SELECT).order("created_at", { ascending: tab === "waiting" }).limit(60);
  if (tab === "waiting") q = q.is("coach_reply", null);
  const [{ data }, { count: waiting }] = await Promise.all([
    q,
    supabase.from("check_ins").select("id", { count: "exact", head: true }).is("coach_reply", null),
  ]);
  const list = (data ?? []) as unknown as AdminCheckIn[];

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Coaching" title="Check-ins" description="Members check in every Sunday with steps, protein, water, sessions and goal progress. A short reply goes a long way." />
      <div className="inline-flex rounded-full bg-white p-1 ring-1 ring-line">
        {([["waiting", `Needs reply${waiting ? ` · ${waiting}` : ""}`], ["all", "All recent"]] as const).map(([t, label]) => (
          <Link key={t} href={`/admin/check-ins?tab=${t}`} className={cn("rounded-full px-4 py-2 text-[13px] font-medium", tab === t ? "bg-ink text-white" : "text-mute hover:text-ink")}>{label}</Link>
        ))}
      </div>
      {list.length ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {list.map((c) => <CheckInCard key={c.id} c={c} />)}
        </div>
      ) : (
        <EmptyState icon={MessageSquareText} title={tab === "waiting" ? "All caught up" : "No check-ins yet"} description={tab === "waiting" ? "Every check-in has a reply." : "Members' weekly check-ins will appear here."} />
      )}
    </div>
  );
}
