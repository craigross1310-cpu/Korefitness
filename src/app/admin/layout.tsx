import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { AdminMobileBar, AdminSidebar } from "@/components/admin/nav";

export const metadata: Metadata = { title: { default: "Owner dashboard", template: "%s · KORE Admin" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const name = admin.full_name || "Owner";
  return (
    <div className="min-h-dvh bg-paper">
      <AdminSidebar name={name} email={admin.email} />
      <AdminMobileBar name={name} email={admin.email} />
      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">{children}</div>
      </main>
    </div>
  );
}
