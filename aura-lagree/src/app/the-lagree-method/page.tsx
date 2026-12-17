import type { Metadata } from "next";
import { PageTransition } from "@/components/page-transition";
import { PageHero } from "@/components/page-hero";
import { ButtonLink } from "@/components/button";
import { Reveal, RevealLines, ParallaxImage } from "@/components/reveal";
import { SectionLabel } from "@/components/section-label";
import { TempoDiagram } from "@/components/tempo-diagram";
import { FirstClassJourney, type JourneyStep } from "@/components/first-class-journey";
import { CtaBand } from "@/components/cta-band";
import { gripSocks, policies } from "@/data/studio";

export const metadata: Metadata = {
  title: "The Lagree Method",
  description:
    "What is Lagree? A high intensity, low impact strength and endurance workout on the Megaformer, built on time under tension. How it differs from Pilates and gym training, and what to expect in your first class.",
  alternates: { canonical: "/the-lagree-method" },
};

const principles = [
  "High intensity",
  "Low impact",
  "Time under tension",
  "Controlled movement",
  "Muscular endurance",
  "Core strength",
  "Full-body conditioning",
];

const pillars = [
  {
    n: "01",
    title: "Time under tension",
    body: "Slow, controlled movements keep muscles working throughout each exercise. There's no momentum and no resting at the top of a rep: the load stays on from the first count to the last.",
  },
  {
    n: "02",
    title: "Low impact, high intensity",
    body: "A demanding workout without traditional high-impact movements. Expect your heart rate to climb to around 150bpm, with no jumping and no pounding on your joints.",
  },
  {
    n: "03",
    title: "Full-body conditioning",
    body: "Develop strength, muscular endurance, stability and core control. Every class works the whole body, with the core engaged from start to finish.",
  },
  {
    n: "04",
    title: "Control & precision",
    body: "Technique, control and movement quality are central to the method. Instructors observe constantly and offer hands-on corrections to keep your form and alignment right.",
  },
];

const comparison: { label: string; pilates: string; gym: string; lagree: string }[] = [
  {
    label: "Primary intention",
    pilates: "Mobility, posture, rehabilitation and core control.",
    gym: "Building strength and muscle, typically with free weights or machines.",
    lagree: "Strength and muscular endurance: the studio describes results similar to strength training with weights.",
  },
  {
    label: "Equipment",
    pilates: "Mat, or a reformer with spring resistance.",
    gym: "Barbells, dumbbells, cables and resistance machines.",
    lagree: "A specialist Lagree machine with stronger resistance than a reformer.",
  },
  {
    label: "Tempo",
    pilates: "Flowing, breath-led movement.",
    gym: "Sets of repetitions, with rest between sets.",
    lagree: "Slow and continuous, keeping muscles under tension throughout.",
  },
  {
    label: "Impact on joints",
    pilates: "Low.",
    gym: "Varies with the exercise and the load lifted.",
    lagree: "Low impact, high intensity: tough on muscles, gentle on joints.",
  },
  {
    label: "Training principles",
    pilates: "Control, alignment and breath.",
    gym: "Progressive overload over time.",
    lagree: "Body-building techniques, including time under tension and progressive overload.",
  },
  {
    label: "Session format",
    pilates: "Varies by studio.",
    gym: "Self-directed or with a trainer; length varies.",
    lagree: "45 minutes, continuous, instructor-led, capped at 12 at Aura.",
  },
];

const steps: JourneyStep[] = [
  {
    time: "−10 min",
    title: "Arrive at the studio",
    body: "Find us at 100 Carnegie Road, Hillington: the main door faces directly onto the street and there's plenty of on-street parking. Arrive at least 10 minutes before class.",
    tip: `Grip socks are essential and you can't take part without them. Forgot yours? Buy a pair at the studio: ${gripSocks.options.map((o) => `${o.name.toLowerCase()} ${o.price}`).join(", ")}.`,
  },
  {
    time: "−8 min",
    title: "Meet your instructor",
    body: "Let your instructor know it's your first class, and mention any injuries or if you're pregnant. They'll tailor cues and modifications for you.",
    tip: "Store your things in the lockers. The changing rooms have showers and hairdryers for afterwards.",
  },
  {
    time: "−5 min",
    title: "Get familiar with the Megaformer",
    body: "Your instructor shows you the machine: the moving carriage, the platforms at each end, the handles and the springs that set the resistance.",
  },
  {
    time: "00:00",
    title: "Understand the movements",
    body: "The door is locked and class begins. Movements are slow and deliberate, so even small ranges of motion are demanding. In Foundations, transitions between movements are slower, with extra guidance.",
    tip: policies.lateArrival,
  },
  {
    time: "00:15",
    title: "Follow instructor guidance",
    body: "Listen to the cues, work at your level and take a break when you need it. Expect clear instruction and hands-on corrections to your form and alignment.",
  },
  {
    time: "00:45",
    title: "Complete the session",
    body: "Forty-five minutes, full body, done. Expect to shake, sweat and feel the burn the following day. Then shower, dry your hair and get on with your day.",
    tip: "Ready for more? The studio recommends 2–3 classes a week for the best results.",
  },
];

export default function MethodPage() {
  return (
    <PageTransition>
      <PageHero
        index="01"
        label="The Lagree Method"
        lines={["Meet the method", "that changes", <>the way you <span className="serif-accent text-glow">train.</span></>]}
        intro="Lagree is a high intensity, low impact muscular strength and endurance workout, built on body-building techniques and controlled resistance."
        image="/images/instructor-step.jpg"
        alt="An Aura Lagree instructor stepping onto a Megaformer beneath the studio lettering"
        imagePosition="center 40%"
      />

      {/* What is Lagree */}
      <section className="bg-ivory text-ink">
        <div className="mx-auto grid max-w-[1600px] gap-16 px-5 py-24 md:px-10 md:py-36 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionLabel index="02">What is Lagree?</SectionLabel>
            <Reveal className="mt-10">
              <p className="text-[1.9rem] leading-[1.15] md:text-[2.6rem]">
                To some, Lagree may look like reformer Pilates. <span className="serif-accent text-umber">It is very different.</span>
              </p>
            </Reveal>
          </div>
          <div className="space-y-6 text-lg leading-relaxed text-ink/75 lg:col-span-6 lg:col-start-7">
            <Reveal>
              <p>
                Based on a specialist machine, the method places its emphasis on core strength, muscular endurance and full-body
                conditioning. Every movement is slow and controlled, so muscles work against constant resistance with nowhere to hide.
              </p>
            </Reveal>
            <Reveal delay={0.05}>
              <ul className="space-y-4 border-l border-umber/40 pl-6">
                <li>We use different equipment, with stronger resistance.</li>
                <li>We move with a different intention: strength and endurance, rather than mobility and rehabilitation.</li>
                <li>We use techniques based on body building, such as time under tension and progressive overload.</li>
                <li>The results are similar to strength training in a gym with weights.</li>
              </ul>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="text-sm text-ink/50">From the Aura Lagree Studio FAQ.</p>
            </Reveal>
            <Reveal delay={0.15} className="border-t border-ink/12 pt-8">
              <p className="display text-xl md:text-2xl">
                45 minutes. Full body. <span className="serif-accent text-umber">Total</span> focus.
              </p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {principles.map((p) => (
                  <li key={p} className="rounded-full border border-ink/15 px-4 py-2 text-sm text-ink/75">{p}</li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Four pillars */}
      <section className="bg-ink">
        <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-40">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <SectionLabel index="03">Four principles</SectionLabel>
              <RevealLines className="display mt-10 text-[2.4rem] sm:text-6xl lg:text-[4.8rem]" lines={["Slow is", <><span className="serif-accent text-glow">strong.</span></>]} />
            </div>
          </div>
          <div className="mt-16 grid gap-px bg-ivory/10 md:mt-24 md:grid-cols-2">
            {pillars.map((p, i) => (
              <Reveal key={p.n} delay={(i % 2) * 0.1} className="group relative bg-ink p-8 md:p-14">
                <div className="flex items-start justify-between">
                  <span className="font-serif text-7xl italic leading-none text-champagne/80 md:text-8xl">{p.n}</span>
                  <span className="crosshair mt-3 text-ivory/30 transition-transform duration-700 group-hover:rotate-90" aria-hidden />
                </div>
                <h3 className="display mt-12 text-2xl md:text-3xl">{p.title}</h3>
                <p className="mt-5 max-w-md leading-relaxed text-ivory/65">{p.body}</p>
              </Reveal>
            ))}
          </div>
          <div className="mt-24 grid gap-16 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <p className="eyebrow text-champagne">Time under tension, visualised</p>
              <p className="mt-6 text-2xl leading-snug text-ivory/85 md:text-3xl">
                Moving with momentum gives the muscle a break every rep. Lagree&apos;s slow count never does.
              </p>
            </Reveal>
            <div className="lg:col-span-6 lg:col-start-7">
              <TempoDiagram />
            </div>
          </div>
        </div>
      </section>

      {/* Comparison */}
      <section className="bg-paper text-ink">
        <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-36">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionLabel index="04">How it compares</SectionLabel>
              <RevealLines className="display mt-10 text-[2.2rem] sm:text-5xl lg:text-[4rem]" lines={["Pilates. The gym.", <>And <span className="serif-accent text-umber">Lagree.</span></>]} />
            </div>
            <Reveal delay={0.1} className="self-end lg:col-span-4 lg:col-start-9">
              <p className="leading-relaxed text-ink/60">
                A plain-English comparison of approaches. Every format has its place; this is about knowing what to expect.
              </p>
            </Reveal>
          </div>

          <div className="mt-16 md:mt-20">
            <div className="hidden grid-cols-12 gap-6 border-b border-ink pb-5 eyebrow md:grid">
              <span className="col-span-3 text-ink/40">&nbsp;</span>
              <span className="col-span-3 text-ink/55">Traditional Pilates</span>
              <span className="col-span-3 text-ink/55">Gym strength training</span>
              <span className="col-span-3 text-umber">Lagree at Aura</span>
            </div>
            <dl>
              {comparison.map((row, i) => (
                <Reveal key={row.label} delay={i * 0.04} className="grid gap-4 border-b border-ink/12 py-7 md:grid-cols-12 md:gap-6">
                  <dt className="display text-base md:col-span-3">{row.label}</dt>
                  <dd className="text-ink/60 md:col-span-3">
                    <span className="mb-1 block eyebrow text-ink/40 md:hidden">Traditional Pilates</span>
                    {row.pilates}
                  </dd>
                  <dd className="text-ink/60 md:col-span-3">
                    <span className="mb-1 block eyebrow text-ink/40 md:hidden">Gym strength training</span>
                    {row.gym}
                  </dd>
                  <dd className="relative bg-ink p-5 text-ivory md:col-span-3 md:-my-7 md:py-7">
                    <span className="mb-1 block eyebrow text-champagne md:hidden">Lagree at Aura</span>
                    {row.lagree}
                  </dd>
                </Reveal>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Image break */}
      <section className="bg-ink">
        <div className="mx-auto grid max-w-[1600px] gap-5 px-5 py-5 md:grid-cols-12 md:px-10">
          <ParallaxImage src="/images/class-in-session.jpg" alt="A full class at Aura Lagree" className="aspect-[4/5] md:col-span-5" sizes="(min-width:768px) 40vw, 100vw" />
          <div className="flex flex-col justify-end gap-5 md:col-span-7">
            <ParallaxImage src="/images/studio-wide.jpg" alt="The Aura Lagree studio with Megaformers lined up" className="aspect-[16/10]" sizes="(min-width:768px) 60vw, 100vw" />
            <Reveal className="p-2 md:p-6">
              <p className="max-w-lg text-2xl leading-snug md:text-3xl">
                &ldquo;Because it proves just how powerful <span className="serif-accent text-glow">slow movement</span> can be.&rdquo;
              </p>
              <p className="mt-4 eyebrow text-ivory/45">@auralagreestudio on Instagram</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* First class */}
      <section id="first-class" className="bg-bone text-ink">
        <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-36">
          <div className="mb-16 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionLabel index="05">Your first class</SectionLabel>
              <RevealLines className="display mt-10 text-[2.2rem] sm:text-5xl lg:text-[4.2rem]" lines={["What to expect", <>in your <span className="serif-accent text-umber">first class.</span></>]} />
            </div>
            <Reveal delay={0.1} className="self-end lg:col-span-4 lg:col-start-9">
              <ul className="space-y-3 text-[15px]">
                <li className="flex justify-between gap-6 border-b border-ink/12 pb-3"><span className="text-ink/55">Bring</span><span>Grip socks (essential)</span></li>
                <li className="flex justify-between gap-6 border-b border-ink/12 pb-3"><span className="text-ink/55">Arrive</span><span>At least 10 minutes early</span></li>
                <li className="flex justify-between gap-6 border-b border-ink/12 pb-3"><span className="text-ink/55">Late?</span><span>No entry once class starts</span></li>
                <li className="flex justify-between gap-6"><span className="text-ink/55">Helps if you can</span><span>Plank, lunge &amp; squat</span></li>
              </ul>
            </Reveal>
          </div>
          <FirstClassJourney steps={steps} />
          <Reveal className="mt-16 flex flex-wrap gap-3">
            <ButtonLink href="/classes#foundations" variant="ink">Start with Foundations</ButtonLink>
            <ButtonLink href="/pricing" variant="outline">Starter Trial: 3 classes £45</ButtonLink>
          </Reveal>
        </div>
      </section>

      <CtaBand
        lines={["Feel the", <><span className="serif-accent text-glow">shake</span> for</>, "yourself."]}
        body="Book a Foundations class and learn the method with slower transitions and extra guidance, while still getting an intense, effective workout."
        primary={{ href: "/timetable?class=foundations#schedule", label: "Find a Foundations class" }}
        image="/images/lunge-portrait.jpg"
        alt="A client holding a lunge on the Megaformer"
      />
    </PageTransition>
  );
}
