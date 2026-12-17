import type { Metadata } from "next";
import Image from "next/image";
import { ArrowDown, ArrowUpRight, Clock, ListChecks, MessageCircle, Send } from "lucide-react";
import { brand, forms, social } from "@/content/site";
import { Reveal } from "@/components/ui/reveal";
import { InstagramIcon } from "@/components/ui/instagram-icon";
import { GoogleFormEmbed } from "@/components/forms/google-form-embed";

export const metadata: Metadata = {
  title: "Apply for Coaching",
  description:
    "Apply for 1-1 personal training with Dylan, or send an enquiry about online coaching. Short application forms that go straight to Dylan.",
  alternates: { canonical: "/apply" },
};

const pt = forms.personalTraining;
const enq = forms.enquiry;

export default function ApplyPage() {
  return (
    <>
      <Hero />

      {/* FORM 1 — 1-1 Personal Training */}
      <section id={pt.id} aria-labelledby={`${pt.id}-title`} className="grain relative scroll-mt-16 bg-ink py-20 text-cream md:py-32">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-14">
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <Reveal>
                <p className="eyebrow text-olive-light">{pt.eyebrow}</p>
              </Reveal>
              <Reveal delay={80}>
                <h2 id={`${pt.id}-title`} className="font-display mt-6 text-display-sm">
                  {pt.title}
                </h2>
              </Reveal>
              <Reveal delay={140}>
                <p className="mt-6 text-lg leading-relaxed text-cream/70">{pt.intro}</p>
              </Reveal>
              <Reveal delay={200}>
                <FormMeta questions={pt.questions} tone="dark" />
              </Reveal>
              <Reveal delay={260}>
                <ol className="mt-10 space-y-5 border-t border-cream/10 pt-8 text-sm">
                  {[
                    "Complete the short application below.",
                    "Your answers go straight to Dylan.",
                    "If it looks like a good fit, Dylan will be in touch to arrange a consultation.",
                  ].map((t, i) => (
                    <li key={t} className="flex gap-4">
                      <span className="font-display w-6 shrink-0 text-lg leading-none text-olive-light">0{i + 1}</span>
                      <span className="text-cream/65">{t}</span>
                    </li>
                  ))}
                </ol>
              </Reveal>
            </div>
          </aside>
          <div className="lg:col-span-8">
            <Reveal variant="fade">
              <GoogleFormEmbed formKey="personalTraining" tone="dark" />
            </Reveal>
          </div>
        </div>
      </section>

      {/* FORM 2 — Enquiry / online coaching */}
      <section id={enq.id} aria-labelledby={`${enq.id}-title`} className="relative scroll-mt-16 bg-bone py-20 md:py-32">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="order-2 lg:order-1 lg:col-span-8">
            <Reveal variant="fade">
              <GoogleFormEmbed formKey="enquiry" tone="light" />
            </Reveal>
          </div>
          <aside className="order-1 lg:order-2 lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <Reveal>
                <p className="eyebrow text-olive">{enq.eyebrow}</p>
              </Reveal>
              <Reveal delay={80}>
                <h2 id={`${enq.id}-title`} className="font-display mt-6 text-display-sm">
                  {enq.title}
                </h2>
              </Reveal>
              <Reveal delay={140}>
                <p className="mt-6 text-lg leading-relaxed text-ink/70">{enq.intro}</p>
              </Reveal>
              <Reveal delay={200}>
                <FormMeta questions={enq.questions} tone="light" />
              </Reveal>
              <Reveal delay={260}>
                <div className="mt-10 rounded-[1.25rem] border border-ink/10 bg-cream p-6">
                  <p className="eyebrow text-ink/45">Prefer a quick message?</p>
                  <a
                    href={social.instagram.dm}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-track-location="apply_enquiry_dm"
                    className="group mt-4 flex items-center gap-3"
                  >
                    <span className="relative size-11 overflow-hidden rounded-full">
                      <Image src={brand.avatar.src} alt="" fill sizes="44px" className="object-cover" />
                    </span>
                    <span className="flex-1 text-sm">
                      <span className="block font-semibold">Message Dylan on Instagram</span>
                      <span className="text-ink/55">{social.instagram.handle}</span>
                    </span>
                    <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                  </a>
                </div>
              </Reveal>
            </div>
          </aside>
        </div>
      </section>

      <Contact />
    </>
  );
}

/* -------------------------------------------------------------------------- */

function Hero() {
  return (
    <section className="relative overflow-hidden bg-cream pt-36 pb-16 md:pt-44 md:pb-24">
      <div className="container-x">
        <div className="max-w-5xl">
          <p className="hero-fade eyebrow text-olive">Apply / Contact</p>
          <h1 className="font-display text-display-lg mt-8">
            <span className="block overflow-hidden pb-[0.04em]">
              <span className="hero-line block" style={{ "--line": 1 } as React.CSSProperties}>
                Take the
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.04em]">
              <span className="hero-line block" style={{ "--line": 2 } as React.CSSProperties}>
                first <span className="font-accent text-olive">step.</span>
              </span>
            </span>
          </h1>
          <p className="hero-fade mt-8 max-w-2xl text-lg leading-relaxed text-ink/70" style={{ "--line": 3 } as React.CSSProperties}>
            Two ways to start. Apply for 1-1 personal training if you&apos;re ready to go, or send an enquiry about
            online coaching if you&apos;d like to find out more first. Both forms go straight to Dylan.
          </p>
        </div>

        <div className="hero-fade mt-14 grid gap-4 md:grid-cols-2" style={{ "--line": 4 } as React.CSSProperties}>
          <RouteCard
            href={`#${pt.id}`}
            number="01"
            title={pt.title}
            body="Ready to commit? Tell Dylan about your goals and apply to train with him."
            icon={<Send className="size-5" aria-hidden />}
            dark
            track="route_personal_training"
          />
          <RouteCard
            href={`#${enq.id}`}
            number="02"
            title={enq.title}
            body="Got questions about online coaching? Start the conversation."
            icon={<MessageCircle className="size-5" aria-hidden />}
            track="route_enquiry"
          />
        </div>
      </div>
    </section>
  );
}

function RouteCard({
  href,
  number,
  title,
  body,
  icon,
  dark,
  track,
}: {
  href: string;
  number: string;
  title: string;
  body: string;
  icon: React.ReactNode;
  dark?: boolean;
  track: string;
}) {
  return (
    <a
      href={href}
      data-track={track}
      data-track-location="apply_hero"
      className={
        dark
          ? "group relative flex items-start gap-6 overflow-hidden rounded-[1.5rem] bg-ink p-7 text-cream transition-transform duration-500 ease-out-expo hover:-translate-y-1 md:p-9"
          : "group relative flex items-start gap-6 overflow-hidden rounded-[1.5rem] border border-ink/15 bg-paper p-7 transition-transform duration-500 ease-out-expo hover:-translate-y-1 md:p-9"
      }
    >
      <span
        className={
          dark
            ? "grid size-12 shrink-0 place-items-center rounded-full bg-olive text-cream"
            : "grid size-12 shrink-0 place-items-center rounded-full bg-ink text-cream"
        }
      >
        {icon}
      </span>
      <span className="flex-1">
        <span className={dark ? "eyebrow text-olive-light" : "eyebrow text-olive"}>Route {number}</span>
        <span className="font-display mt-3 block text-[clamp(1.6rem,2.4vw,2.1rem)] leading-none">{title}</span>
        <span className={dark ? "mt-3 block text-sm text-cream/60" : "mt-3 block text-sm text-ink/60"}>{body}</span>
      </span>
      <ArrowDown
        className="mt-1 size-5 shrink-0 opacity-50 transition-transform duration-500 group-hover:translate-y-1 group-hover:opacity-100"
        aria-hidden
      />
    </a>
  );
}

function FormMeta({ questions, tone }: { questions: number; tone: "dark" | "light" }) {
  const muted = tone === "dark" ? "text-cream/55" : "text-ink/55";
  return (
    <ul className={`mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm ${muted}`}>
      <li className="flex items-center gap-2">
        <Clock className="size-4" aria-hidden /> About 5 minutes
      </li>
      <li className="flex items-center gap-2">
        <ListChecks className="size-4" aria-hidden /> {questions} questions
      </li>
    </ul>
  );
}

function Contact() {
  return (
    <section className="bg-cream py-20 md:py-28">
      <div className="container-x">
        <div className="grid gap-10 rounded-[1.75rem] border border-ink/10 bg-paper p-8 md:p-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="eyebrow text-olive">Contact</p>
            <h2 className="font-display mt-5 text-display-sm">Other ways to reach Dylan.</h2>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            <li>
              <a
                href={social.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                data-track-location="apply_contact"
                className="group flex h-full items-center gap-4 rounded-2xl bg-ink p-5 text-cream"
              >
                <span className="grid size-11 place-items-center rounded-full bg-cream/10">
                  <InstagramIcon className="size-5" />
                </span>
                <span className="flex-1 text-sm">
                  <span className="block font-semibold">Instagram</span>
                  <span className="text-cream/60">{social.instagram.handle}</span>
                </span>
                <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
              </a>
            </li>
            <li>
              <a
                href={social.linktree.url}
                target="_blank"
                rel="noopener noreferrer"
                data-track="linktree"
                data-track-location="apply_contact"
                className="group flex h-full items-center gap-4 rounded-2xl border border-ink/10 bg-cream p-5"
              >
                <span className="grid size-11 place-items-center rounded-full bg-ink text-cream">
                  <ArrowUpRight className="size-5" aria-hidden />
                </span>
                <span className="flex-1 text-sm">
                  <span className="block font-semibold">All links</span>
                  <span className="text-ink/60">{social.linktree.label}</span>
                </span>
                <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
