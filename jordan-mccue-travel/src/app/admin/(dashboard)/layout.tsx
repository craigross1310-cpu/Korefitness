import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/shell";
import { isSignedInAdmin } from "@/lib/auth";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  if (!(await isSignedInAdmin())) redirect("/admin/login");
  return <AdminShell>{children}</AdminShell>;
}
