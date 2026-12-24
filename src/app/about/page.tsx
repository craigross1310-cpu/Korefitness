import type { Metadata } from "next";
import { ArrowRight, Apple, ClipboardCheck, Dumbbell, Users } from "lucide-react";
import { addressLines, getClassTypes, getGymSettings, mapsLink } from "@/lib/data/public";
import { ButtonLink } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { OpeningHours, PublicPage } from "@/components/site/public-page";

export const metadata: Metadata = { title: "About", description: "About Kore Fitness & Nutrition and our coaches." };

/** Coaches. Kept in code until the gym sends bios and photos. */
const COACHES = [{ name: "Kevin O'Connor", role: "Owner & coach" }];

const OFFER = [
  { icon: Users, title: "Coached group sessions", body: "Large group training, small group PT and a Saturday conditioning class. Every session is coached." },
  { icon: Dumbbell, title: "Online training plan", body: "Every membership comes with an online plan to follow alongside your sessions." },
  { icon: ClipboardCheck, title: "Regular check-ins", body: "Check in with your coach so you stay on track and keep progressing." },
  { icon: Apple, title: "Nutrition support", body: "Small Group Training members get access to a registered dietitian." },
];

export default async function AboutPage() {
  const [settings, types] = await Promise.all([getGymSettings(), getClassTypes()]);
  const address = addressLines(settings);
  const maps = mapsLink(settings);
  return (
    <PublicPage eyebrow="About" title={<>Training and<br />nutrition, coached.</>} intro={settings?.about}>
      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
        <p className="eyebrow">What you get</p>
        <h2 className="mt-3 font-display text-3xl font-semibold uppercase leading-tight">More than a class</h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {OFFER.map((o) => (
            <li key={o.title} className="rounded-3xl bg-white p-6 ring-1 ring-line shadow-soft">
              <span className="grid size-11 place-items-center rounded-2xl bg-ink text-white"><o.icon className="size-5" strokeWidth={1.7} /></span>
              <h3 className="mt-5 font-semibold tracking-tight">{o.title}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-mute">{o.body}</p>
            </li>
          ))}
        </ul>
        {types.length > 0 && (
          <p className="mt-8 text-[14px] text-mute">Sessions: {types.map((t) => t.name).join(" · ")}. <a href="/timetable" className="font-medium text-ink underline underline-offset-4">See the timetable</a></p>
        )}
      </section>

      <section id="coaches" className="scroll-mt-10 bg-bone/60 py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="eyebrow">Coaches</p>
          <h2 className="mt-3 font-display text-3xl font-semibold uppercase leading-tight">Who&apos;ll be coaching you</h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {COACHES.map((c) => (
              <li key={c.name} className="flex items-center gap-4 rounded-3xl bg-white p-6 ring-1 ring-line shadow-soft">
                <Avatar name={c.name} className="size-14 text-lg" />
                <div>
                  <p className="text-lg font-semibold tracking-tight">{c.name}</p>
                  <p className="text-[14px] text-mute">{c.role}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-2">
        <div className="rounded-3xl bg-white p-6 ring-1 ring-line shadow-soft sm:p-8">
          <p className="eyebrow">Find us</p>
          <h2 className="mt-2 font-display text-2xl font-semibold uppercase">{settings?.city || "Glasgow"}</h2>
          {address.length > 0 && <address className="mt-4 not-italic leading-relaxed text-graphite">{address.map((l) => <span key={l} className="block">{l}</span>)}</address>}
          {maps && <ButtonLink href={maps} target="_blank" rel="noreferrer" className="mt-6">Get directions</ButtonLink>}
        </div>
        {settings?.opening_hours && (
          <div className="rounded-3xl bg-charcoal p-6 text-white sm:p-8">
            <p className="eyebrow text-white/45">Opening hours</p>
            <div className="mt-5"><OpeningHours text={settings.opening_hours} dark /></div>
            <ButtonLink href="/contact" variant="inverse" className="mt-8">Get in touch <ArrowRight className="size-4" /></ButtonLink>
          </div>
        )}
      </section>
    </PublicPage>
  );
}
