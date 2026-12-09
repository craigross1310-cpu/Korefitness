import Link from "next/link";
import { ArrowRight, CalendarCheck2, CreditCard, UserPlus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getActivePlans, getGymSettings } from "@/lib/data/public";
import { WEEKDAYS, trimTime } from "@/lib/format";
import { KoreLogo, InstagramIcon } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { PlanCard } from "@/components/member/plan-card";
import { ContactLinks } from "@/components/member/contact-card";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { DemoBadge } from "@/components/site/demo-badge";

async function getWeeklyTimes() {
  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10);
  const { data } = await supabase
    .from("class_schedules")
    .select("weekday, start_time, capacity, effective_from, effective_until")
    .eq("is_active", true)
    .or(`effective_until.is.null,effective_until.gte.${today}`)
    .order("start_time");
  const byDay = new Map<number, { time: string; capacity: number }[]>();
  for (const s of data ?? []) {
    const list = byDay.get(s.weekday) ?? [];
    if (!list.some((x) => x.time === trimTime(s.start_time))) list.push({ time: trimTime(s.start_time), capacity: s.capacity });
    byDay.set(s.weekday, list);
  }
  return byDay;
}

export default async function HomePage() {
  const [settings, plans, times] = await Promise.all([getGymSettings(), getActivePlans(), getWeeklyTimes()]);
  const ig = settings?.instagram_url ?? "https://www.instagram.com/korefitnessglasgow/";
  const handle = settings?.instagram_handle ?? "korefitnessglasgow";

  return (
    <>
      <DemoBadge />
      <SiteHeader instagramUrl={ig} />
      <main>
        {/* Hero */}
        <section className="relative flex min-h-[88dvh] items-end overflow-hidden bg-charcoal pb-14 pt-32 text-white sm:items-center sm:pb-0">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,rgba(255,255,255,0.07),transparent_55%)]" />
          <KoreLogo className="pointer-events-none absolute -right-[10%] bottom-[8%] h-[38vw] max-h-[420px] text-white/[0.035]" title="" />
          <div className="relative mx-auto w-full max-w-6xl px-5 sm:px-8">
            <p className="eyebrow text-white/50 animate-fade-up">Glasgow · Small group training</p>
            <h1 className="mt-5 max-w-4xl font-display text-[44px] font-semibold uppercase leading-[0.95] sm:text-[76px] animate-fade-up [animation-delay:80ms]">
              Train with
              <br />
              purpose.
            </h1>
            <p className="mt-6 max-w-lg text-[16px] leading-relaxed text-white/65 sm:text-lg animate-fade-up [animation-delay:160ms]">
              {settings?.tagline ?? "Coached classes with capped numbers."} Book your sessions, manage your membership and stay consistent — all from the KORE app.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row animate-fade-up [animation-delay:240ms]">
              <ButtonLink href="/#memberships" variant="inverse" size="lg">View memberships <ArrowRight className="size-4" /></ButtonLink>
              <ButtonLink href="/login" variant="outline-inverse" size="lg">Member sign in</ButtonLink>
            </div>
            <a href={ig} target="_blank" rel="noreferrer" className="mt-10 inline-flex items-center gap-2 text-sm text-white/55 transition hover:text-white">
              <InstagramIcon className="size-4" /> Follow @{handle}
            </a>
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
          <p className="eyebrow">How it works</p>
          <h2 className="mt-3 max-w-xl font-display text-3xl font-semibold uppercase leading-tight sm:text-4xl">From sign-up to your first session in minutes.</h2>
          <ol className="mt-12 grid gap-4 sm:grid-cols-3">
            {[
              { icon: UserPlus, title: "Choose a membership", body: "Three monthly plans. Pick the one that fits how often you train." },
              { icon: CreditCard, title: "Pay securely", body: "Card payments through Stripe. Rolling monthly — cancel any time." },
              { icon: CalendarCheck2, title: "Book your classes", body: "See live spaces, book in a tap, and get instant confirmation." },
            ].map((s, i) => (
              <li key={s.title} className="rounded-3xl bg-white p-7 ring-1 ring-line shadow-soft">
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-2xl bg-ink text-white"><s.icon className="size-5" strokeWidth={1.7} /></span>
                  <span className="font-display text-sm font-semibold text-ash">0{i + 1}</span>
                </div>
                <h3 className="mt-6 text-lg font-semibold tracking-tight">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-mute">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Memberships */}
        <section id="memberships" className="scroll-mt-10 bg-bone/60 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow">Memberships</p>
                <h2 className="mt-3 font-display text-3xl font-semibold uppercase leading-tight sm:text-4xl">Find your rhythm.</h2>
              </div>
              <p className="max-w-sm text-[15px] text-mute">Monthly rolling memberships. Your plan decides which days you can book — upgrade whenever you&apos;re ready.</p>
            </div>
            <div className="mt-12 grid gap-5 lg:grid-cols-3">
              {plans.map((p) => (
                <PlanCard
                  key={p.id}
                  plan={p}
                  cta={<ButtonLink href={`/signup?plan=${p.slug}`} size="lg" variant={p.is_featured ? "inverse" : "primary"} className="w-full">Join {p.name}</ButtonLink>}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Timetable */}
        <section id="timetable" className="mx-auto max-w-6xl scroll-mt-10 px-5 py-20 sm:px-8 sm:py-28">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Weekly timetable</p>
              <h2 className="mt-3 font-display text-3xl font-semibold uppercase leading-tight sm:text-4xl">Early starts. Evening options.</h2>
            </div>
            <Link href="/classes" className="flex items-center gap-1.5 text-sm font-medium text-mute hover:text-ink">See live availability <ArrowRight className="size-4" /></Link>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {WEEKDAYS.map((d) => {
              const list = times.get(d.iso) ?? [];
              return (
                <div key={d.iso} className={list.length ? "rounded-2xl bg-white p-4 ring-1 ring-line shadow-soft" : "rounded-2xl border border-dashed border-sand p-4"}>
                  <p className="eyebrow">{d.long}</p>
                  <ul className="mt-3 space-y-1.5">
                    {list.length ? (
                      list.map((t) => (
                        <li key={t.time} className="flex items-baseline justify-between">
                          <span className="tabular font-display text-lg font-semibold">{t.time}</span>
                          <span className="text-[11px] text-ash">{t.capacity} max</span>
                        </li>
                      ))
                    ) : (
                      <li className="text-sm text-ash">Rest day</li>
                    )}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        {/* Contact */}
        <section className="bg-charcoal py-20 text-white sm:py-28">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-2">
            <div>
              <p className="eyebrow text-white/45">Get in touch</p>
              <h2 className="mt-3 font-display text-3xl font-semibold uppercase leading-tight sm:text-4xl">Come and train with us.</h2>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/60">{settings?.about}</p>
              <ButtonLink href={ig} target="_blank" rel="noreferrer" variant="inverse" size="lg" className="mt-8">
                <InstagramIcon className="size-4" /> Follow on Instagram
              </ButtonLink>
            </div>
            <div className="rounded-3xl bg-white/[0.04] p-6 ring-1 ring-white/10 sm:p-8">
              <ContactLinks settings={settings} dark />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter instagramUrl={ig} handle={handle} />
    </>
  );
}
