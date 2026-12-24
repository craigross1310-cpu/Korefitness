import type { ReactNode } from "react";
import { getGymSettings } from "@/lib/data/public";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { DemoBadge } from "./demo-badge";

export const DEFAULT_INSTAGRAM = "https://www.instagram.com/korefitnessglasgow/";

/** Shell for the public website's inner pages: dark title band, content, footer. */
export async function PublicPage({ eyebrow, title, intro, children, aside }: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
}) {
  const settings = await getGymSettings();
  const ig = settings?.instagram_url ?? DEFAULT_INSTAGRAM;
  return (
    <>
      <DemoBadge />
      <div className="relative">
        <SiteHeader instagramUrl={ig} />
        <section className="bg-charcoal pb-14 pt-32 text-white sm:pb-20 sm:pt-40">
          <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow text-white/50 animate-fade-up">{eyebrow}</p>
              <h1 className="mt-4 font-display text-[38px] font-semibold uppercase leading-[0.98] sm:text-[60px] animate-fade-up [animation-delay:60ms]">{title}</h1>
              {intro && <div className="mt-5 max-w-xl text-[16px] leading-relaxed text-white/65 sm:text-lg animate-fade-up [animation-delay:120ms]">{intro}</div>}
            </div>
            {aside && <div className="animate-fade-up [animation-delay:180ms]">{aside}</div>}
          </div>
        </section>
      </div>
      <main>{children}</main>
      <SiteFooter instagramUrl={ig} handle={settings?.instagram_handle ?? "korefitnessglasgow"} />
    </>
  );
}

/** Opening hours as stored in settings: one row per line, "Days: hours". */
export function OpeningHours({ text, dark }: { text: string | null | undefined; dark?: boolean }) {
  const rows = (text ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
  if (!rows.length) return null;
  return (
    <dl className="space-y-2 text-[15px]">
      {rows.map((r) => {
        const i = r.indexOf(":");
        const [days, hours] = i > 0 ? [r.slice(0, i), r.slice(i + 1).trim()] : [r, ""];
        return (
          <div key={r} className="flex justify-between gap-4">
            <dt className={dark ? "text-white/60" : "text-mute"}>{days}</dt>
            <dd className="tabular font-medium">{hours}</dd>
          </div>
        );
      })}
    </dl>
  );
}
