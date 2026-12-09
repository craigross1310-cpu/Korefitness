import type { Metadata } from "next";
import { CheckCircle2, CircleDashed } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { serverEnv } from "@/lib/env";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { SettingsForm, SendNotificationsButton } from "./settings-form";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  await requireAdmin();
  const supabase = await createClient();
  const [{ data: settings }, { count: pending }, { count: failed }] = await Promise.all([
    supabase.from("gym_settings").select("*").eq("id", 1).single(),
    supabase.from("notifications").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("notifications").select("id", { count: "exact", head: true }).eq("status", "failed"),
  ]);
  const env = serverEnv();
  const checks = [
    ["Card payments (Stripe)", Boolean(env.stripeSecretKey)],
    ["Stripe webhook", Boolean(env.stripeWebhookSecret)],
    ["Email sending (Resend)", Boolean(env.resendApiKey)],
    ["Scheduled jobs", Boolean(env.cronSecret)],
  ] as const;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Settings" title="Gym settings" description="Contact details, booking rules and system status." />
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <SettingsForm settings={settings!} />
        <div className="space-y-6">
          <Card>
            <CardHeader title="System status" />
            <CardBody className="pt-3">
              <ul className="space-y-3 text-sm">
                {checks.map(([label, okay]) => (
                  <li key={label} className="flex items-center justify-between gap-3">
                    <span>{label}</span>
                    {okay ? <span className="flex items-center gap-1.5 text-ok"><CheckCircle2 className="size-4" /> Connected</span> : <span className="flex items-center gap-1.5 text-mute"><CircleDashed className="size-4" /> Not set up</span>}
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Email notifications" description="Sent automatically for bookings, changes and payments." />
            <CardBody className="space-y-3 pt-3 text-sm">
              <div className="flex justify-between"><span className="text-mute">Waiting to send</span><span className="tabular font-semibold">{pending ?? 0}</span></div>
              <div className="flex justify-between"><span className="text-mute">Failed</span><span className="tabular font-semibold">{failed ?? 0}</span></div>
              <SendNotificationsButton />
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
