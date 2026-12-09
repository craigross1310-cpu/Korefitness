import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { AdminMobileBar, AdminSidebar } from "@/components/admin/nav";
import { createClient } from "@/lib/supabase/server";
import { getFeatures } from "@/lib/tier";
import { DemoBadge } from "@/components/site/demo-badge";

export const metadata: Metadata = { title: { default: "Owner dashboard", template: "%s · KORE Admin" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const name = admin.full_name || "Owner";
  const { goals, insights } = getFeatures();
  let checkInsWaiting = 0;
  if (goals) {
    const supabase = await createClient();
    const { count } = await supabase.from("check_ins").select("id", { count: "exact", head: true }).is("coach_reply", null);
    checkInsWaiting = count ?? 0;
  }
  const features = { goals, insights, checkInsWaiting };
  return (
    <div className="min-h-dvh bg-paper">
      <AdminSidebar name={name} email={admin.email} features={features} />
      <AdminMobileBar name={name} email={admin.email} features={features} />
      <main className="lg:pl-64">
        <DemoBadge />
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">{children}</div>
      </main>
    </div>
  );
}
