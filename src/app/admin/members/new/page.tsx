import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatMoney } from "@/lib/format";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody } from "@/components/ui/card";
import { NewMemberForm } from "./new-member-form";

export const metadata: Metadata = { title: "Add member" };

export default async function NewMemberPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data: plans } = await supabase.from("membership_plans").select("id, name, price_pence, currency").order("sort_order");
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href="/admin/members" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-mute hover:text-ink"><ArrowLeft className="size-4" /> Members</Link>
      <PageHeader eyebrow="Members" title="Add a member" description="They'll get an email inviting them to set a password and access the app." />
      <Card><CardBody className="sm:p-7"><NewMemberForm plans={(plans ?? []).map((p) => ({ id: p.id, label: `${p.name} — ${formatMoney(p.price_pence, p.currency, { compact: true })}/mo` }))} /></CardBody></Card>
    </div>
  );
}
