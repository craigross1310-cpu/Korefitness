import { requireProfile } from "@/lib/auth";
import { getGymSettings } from "@/lib/data/public";
import { TopBar } from "@/components/member/top-bar";
import { BottomNav } from "@/components/member/nav";
import { getFeatures } from "@/lib/tier";
import { DemoBadge } from "@/components/site/demo-badge";

export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  const [profile, settings] = await Promise.all([requireProfile(), getGymSettings()]);
  const { goals } = getFeatures();
  return (
    <div className="min-h-dvh pb-28 md:pb-16">
      <DemoBadge />
      <TopBar
        name={profile.full_name || profile.email}
        isAdmin={profile.role === "admin"}
        instagramUrl={settings?.instagram_url ?? "https://www.instagram.com/korefitnessglasgow/"}
        goals={goals}
      />
      <main className="mx-auto max-w-6xl px-5 pt-6 sm:px-8 sm:pt-10">{children}</main>
      <BottomNav goals={goals} />
    </div>
  );
}
