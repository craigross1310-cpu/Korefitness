import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, LayoutDashboard, LogOut } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { getMembership } from "@/lib/data/member";
import { formatDate } from "@/lib/format";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { MembershipStatusBadge } from "@/components/member/membership-status";
import { DetailsForm, EmailForm, PasswordForm } from "./profile-forms";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const profile = await requireProfile("/profile");
  const membership = await getMembership(profile.id);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Profile" title="Your account" />

      <Card>
        <CardBody className="flex items-center gap-4 sm:p-6">
          <Avatar name={profile.full_name || profile.email} className="size-14 text-base" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-lg font-semibold tracking-tight">{profile.full_name || "KORE member"}</p>
            <p className="truncate text-sm text-mute">{profile.email}</p>
            <p className="mt-1 text-[12px] text-ash">Member since {formatDate(membership?.started_at ?? profile.created_at)}</p>
          </div>
        </CardBody>
        <Link href="/membership" className="flex items-center justify-between gap-3 border-t border-line px-5 py-4 transition hover:bg-paper sm:px-6">
          <div>
            <p className="text-[13px] text-mute">Membership</p>
            <p className="font-medium">{membership?.plan.name ?? "No membership"}</p>
          </div>
          <div className="flex items-center gap-2">
            {membership && <MembershipStatusBadge membership={membership} />}
            <ChevronRight className="size-4 text-mute" />
          </div>
        </Link>
        {profile.role === "admin" && (
          <Link href="/admin" className="flex items-center justify-between gap-3 border-t border-line px-5 py-4 transition hover:bg-paper sm:px-6">
            <span className="flex items-center gap-2 font-medium"><LayoutDashboard className="size-4" /> Owner dashboard</span>
            <ChevronRight className="size-4 text-mute" />
          </Link>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader title="Personal details" description="Keep your contact details up to date." />
          <CardBody><DetailsForm profile={profile} /></CardBody>
        </Card>
        <div className="space-y-6">
          <Card>
            <CardHeader title="Email address" description="Used to sign in and for booking emails." />
            <CardBody><EmailForm email={profile.email} /></CardBody>
          </Card>
          <Card>
            <CardHeader title="Password" />
            <CardBody><PasswordForm /></CardBody>
          </Card>
        </div>
      </div>

      <form action="/auth/signout" method="post">
        <button className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-4 text-sm font-medium text-bad ring-1 ring-line transition hover:bg-bad-soft">
          <LogOut className="size-4" /> Sign out
        </button>
      </form>
    </div>
  );
}
