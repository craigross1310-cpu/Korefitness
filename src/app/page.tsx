import Link from "next/link";
import { ArrowRight, CalendarCheck2, CreditCard, UserPlus } from "lucide-react";
import { classNameMap, getActivePlans, getClassTypes, getGymSettings, getWeeklyTimetable } from "@/lib/data/public";
import { billingAdverb, formatMoney } from "@/lib/format";
import { noticeLabel } from "@/lib/billing/notice";
import { WeekGrid } from "@/components/site/week-grid";
import { OpeningHours } from "@/components/site/public-page";
import { KoreLogo, InstagramIcon } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { PlanCard } from "@/components/member/plan-card";
import { ContactLinks } from "@/components/member/contact-card";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { DemoBadge } from "@/components/site/demo-badge";

export default async function HomePage() {
  const [settings, plans, slots, types] = await Promise.all([getGymSettings(), getActivePlans(), getWeeklyTimetable(), getClassTypes()]);
  const names = classNameMap(types);
  const notice = noticeLabel(settings?.cancellation_notice_days ?? 0);
  const period = plans[0] ? billingAdverb(plans[0]) : "monthly";
  const drops = types.map((t) => t.drop_in_price_pence).filter((p): p is number => p != null);
  const minDropIn = drops.length ? Math.min(...drops) : null;
  const ig = settings?.instagram_url ?? "https://www.instagram.com/korefitnessglasgow/";
  const handle = settings?.instagram_handle ?? "korefitnessglasgow";

  return (
    <>
      <DemoBadge />
      <main>
        {/* Hero */}
        <section className="relative flex min-h-[88dvh] items-end overflow-hidden bg-charcoal pb-14 pt-32 text-white sm:items-center sm:pb-0">
          <SiteHeader instagramUrl={ig} />
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,rgba(255,255,255,0.07),transparent_55%)]" />
          <KoreLogo className="pointer-events-none absolute -right-[10%] bottom-[8%] h-[38vw] max-h-[420px] text-white/[0.035]" title="" />
          <div className="relative mx-auto w-full max-w-6xl px-5 sm:px-8">
            <p className="eyebrow text-white/50 animate-fade-up">Glasgow · Training &amp; nutrition</p>
            <h1 className="mt-5 max-w-4xl font-display text-[44px] font-semibold uppercase leading-[0.95] sm:text-[76px] animate-fade-up [animation-delay:80ms]">
              Train with
              <br />
              purpose.
            </h1>
            <p className="mt-6 max-w-lg text-[16px] leading-relaxed text-white/65 sm:text-lg animate-fade-up [animation-delay:160ms]">
              {settings?.tagline ?? "Coached classes with capped numbers."} Book your sessions, manage your membership and check in with your coach, all in one app.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row animate-fade-up [animation-delay:240ms]">
              <ButtonLink href="/memberships" variant="inverse" size="lg">View memberships <ArrowRight className="size-4" /></ButtonLink>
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
              { icon: UserPlus, title: "Choose a membership", body: "Every session, group training or any 3 sessions a week. Each includes an online training plan." },
              { icon: CreditCard, title: "Pay securely", body: `Card payments through Stripe, billed ${period}.${notice ? ` Cancel from your account with ${notice}.` : " Cancel any time."}` },
              { icon: CalendarCheck2, title: "Book your sessions", body: "See live spaces, book in a tap and join the waiting list when a session is full." },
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
              <div className="max-w-sm text-[15px] text-mute"><p>Rolling memberships, billed {period}.{minDropIn != null && ` Drop-ins from ${formatMoney(minDropIn, "gbp", { compact: true })}.`}</p><Link href="/memberships" className="mt-2 inline-flex items-center gap-1.5 font-medium text-ink hover:opacity-70">Full pricing &amp; drop-ins <ArrowRight className="size-4" /></Link></div>
            </div>
            <div className="mt-12 grid gap-5 lg:grid-cols-3">
              {plans.map((p) => (
                <PlanCard
                  key={p.id}
                  plan={p}
                  classNames={names}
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
              <h2 className="mt-3 font-display text-3xl font-semibold uppercase leading-tight sm:text-4xl">Early starts. Every week.</h2>
            </div>
            <Link href="/timetable" className="flex items-center gap-1.5 text-sm font-medium text-mute hover:text-ink">Full timetable <ArrowRight className="size-4" /></Link>
          </div>
          <div className="mt-12"><WeekGrid slots={slots} showCapacity={false} /></div>
        </section>

        {/* Contact */}
        <section className="bg-charcoal py-20 text-white sm:py-28">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-2">
            <div>
              <p className="eyebrow text-white/45">Get in touch</p>
              <h2 className="mt-3 font-display text-3xl font-semibold uppercase leading-tight sm:text-4xl">Come and train with us.</h2>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/60">{settings?.about}</p>
              {settings?.opening_hours && (
                <div className="mt-8 max-w-sm"><p className="eyebrow mb-3 text-white/45">Opening hours</p><OpeningHours text={settings.opening_hours} dark /></div>
              )}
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
