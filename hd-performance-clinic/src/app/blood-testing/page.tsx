import type { Metadata } from "next";
import Image from "next/image";
import { AlertTriangle, ArrowUpRight, Check, Droplet, Plus } from "lucide-react";
import { bloodBrand, categories, process, trtXl } from "@/content/blood";
import { site } from "@/content/site";
import { BiomarkerExplorer } from "@/components/biomarker-explorer";
import { ButtonLink, Eyebrow, Page, Reveal, Tbc } from "@/components/ui";
import { Marquee } from "@/components/sections";

export const metadata: Metadata = {
  title: "Blood Testing & Health Screening",
  description:
    "The Advanced TRT XL Blood Test from HD Blood Clinic: 64 biomarkers across hormones, full blood count, liver and kidney health, lipids, metabolic health, vitamins and minerals, thyroid and more.",
};

const faqs: { q: string; a: React.ReactNode }[] = [
  {
    q: "Does a blood test give me a diagnosis?",
    a: "No. A blood test gives you information about the markers measured at the time your sample was taken. It doesn't diagnose a condition on its own. Results should always be interpreted by an appropriately qualified professional, alongside your symptoms and history.",
  },
  {
    q: "Who is the Advanced TRT XL test for?",
    a: "HD Blood Clinic describes it as its most comprehensive TRT test, giving a detailed insight into hormones, health, metabolic function and overall wellbeing. If you're unsure whether it suits you, ask before booking and you'll be guided.",
  },
  {
    q: "Do I need to prepare or fast before the test?",
    a: (
      <>
        Some markers, such as triglycerides, glucose and cortisol, can be affected by food or the time of day.
        Preparation guidance will be given when you book. <Tbc>Preparation &amp; timing guidance</Tbc>
      </>
    ),
  },
  {
    q: "How and when do I get my results?",
    a: <Tbc>Results delivery method &amp; turnaround time</Tbc>,
  },
  {
    q: "What should I do if a result is outside the expected range?",
    a: "Discuss it with an appropriately qualified healthcare professional, such as your GP. If you feel unwell or have symptoms that concern you, don't wait for a test: contact your GP or NHS 111.",
  },
  {
    q: "How do I book?",
    a: "Send a message on Instagram or use the enquiry form. You'll be guided through the next steps.",
  },
];

export default function BloodTestingPage() {
  const groups = categories.length;
  return (
    <Page>
      <div className="bg-[#070707] text-white">
        {/* ============================================================ HERO */}
        <section className="relative isolate overflow-hidden">
          <div aria-hidden className="grid-lines absolute inset-0 [mask-image:radial-gradient(ellipse_at_70%_30%,black,transparent_70%)]" />
          <div aria-hidden className="absolute top-0 right-0 h-full w-full max-w-4xl bg-[radial-gradient(closest-side,rgb(225_57_47/0.28),transparent)] blur-2xl" />
          <div className="absolute top-24 right-0 hidden aspect-square w-[34rem] lg:block xl:w-[40rem]" aria-hidden>
            <Image
              src="/images/blood-atmosphere.jpg"
              alt=""
              fill
              sizes="40rem"
              className="object-cover opacity-70 [mask-image:radial-gradient(closest-side,black_40%,transparent)] animate-fade"
              style={{ animationDelay: "300ms" }}
            />
          </div>

          <div className="container-x relative z-10 pt-36 pb-24 lg:pt-44 lg:pb-32">
            <div className="flex items-center gap-5 animate-rise">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/hd-blood-clinic-logo.jpg"
                alt="HD Blood Clinic: Know your blood, know your body"
                width={320}
                height={330}
                className="w-24 rounded-xl sm:w-28"
              />
              <div className="border-l border-white/15 pl-5">
                <p className="eyebrow text-white/50">Blood testing &amp; health screening</p>
                <p className="mt-2 text-sm text-white/70">Testing delivered through {bloodBrand.name}</p>
              </div>
            </div>

            <h1 className="display mt-12 text-[clamp(4.5rem,12.5vw,12.5rem)]">
              <span className="block animate-rise" style={{ animationDelay: "120ms" }}>{bloodBrand.motto[0]}</span>
              <span className="block text-blood animate-rise" style={{ animationDelay: "220ms" }}>{bloodBrand.motto[1]}</span>
            </h1>

            <div className="mt-10 grid gap-10 lg:grid-cols-12">
              <p className="max-w-xl text-lg leading-relaxed text-white/70 animate-rise lg:col-span-6" style={{ animationDelay: "320ms" }}>
                Treatment works on what you can feel. Blood testing offers insight into what you can&rsquo;t, with a
                detailed look at your hormones, health, metabolic function and overall wellbeing.
              </p>
              <div className="flex flex-wrap items-start gap-3 animate-rise lg:col-span-6 lg:justify-end" style={{ animationDelay: "420ms" }}>
                <ButtonLink href="#package" variant="blood" icon={false}>
                  View the test
                </ButtonLink>
                <ButtonLink href="/contact?service=advanced-trt-xl" variant="outline-light">
                  Enquire now
                </ButtonLink>
              </div>
            </div>

            <dl className="mt-20 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-4">
              {[
                { k: `${trtXl.biomarkers}`, l: "Biomarkers" },
                { k: `${groups}`, l: "Health areas" },
                { k: "16", l: "Hormone markers" },
                { k: "1", l: "Comprehensive panel" },
              ].map((s, i) => (
                <div key={s.l} className="flex flex-col-reverse gap-2 bg-[#0b0b0b] p-6 animate-rise lg:p-8" style={{ animationDelay: `${500 + i * 80}ms` }}>
                  <dt className="eyebrow text-white/50">{s.l}</dt>
                  <dd className="display text-6xl lg:text-7xl">{s.k}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <Marquee
          tone="blood"
          lines={["Know your blood", "Know your body", `${trtXl.biomarkers} biomarkers`, "Hormones", "Health", "Metabolic function", "Overall wellbeing"]}
        />

        {/* ========================================================= PACKAGE */}
        <section id="package" className="py-24 lg:py-32" aria-labelledby="package-heading">
          <div className="container-x">
            <Reveal>
              <Eyebrow className="text-blood">Testing packages</Eyebrow>
            </Reveal>
            <div className="mt-10 grid gap-5 lg:grid-cols-12">
              <Reveal className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1a0605] via-[#0e0404] to-[#070707] p-8 ring-1 ring-blood/30 lg:col-span-8 lg:p-12">
                <div aria-hidden className="absolute -top-24 -right-24 size-80 rounded-full bg-blood/20 blur-3xl" />
                <div className="relative">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-blood px-3 py-1 text-[0.65rem] font-bold tracking-[0.2em] uppercase">
                      Most comprehensive
                    </span>
                    <span className="rounded-full border border-white/15 px-3 py-1 text-[0.65rem] font-semibold tracking-[0.2em] text-white/70 uppercase">
                      {bloodBrand.name}
                    </span>
                  </div>
                  <p className="eyebrow mt-10 text-white/50">Advanced</p>
                  <h2 id="package-heading" className="display mt-2 text-[clamp(4rem,10vw,8.5rem)]">
                    TRT <span className="text-blood">XL</span>
                  </h2>
                  <p className="display mt-1 text-3xl tracking-[0.2em] text-white/60">Blood test</p>
                  <p className="mt-8 max-w-xl text-lg leading-relaxed text-white/75">{trtXl.summary}</p>

                  <ul className="mt-10 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                    {categories.map((c) => (
                      <li key={c.id} className="flex items-center justify-between gap-3 border-b border-white/10 pb-3 text-sm">
                        <span className="flex items-center gap-2.5 text-white/80">
                          <Check className="size-3.5 text-blood" strokeWidth={3} aria-hidden />
                          {c.name}
                        </span>
                        <span className="text-white/40 tabular-nums">{c.count}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>

              <Reveal delay={120} className="flex flex-col justify-between gap-10 rounded-[2rem] bg-white p-8 text-ink lg:col-span-4 lg:p-10">
                <div>
                  <p className="eyebrow text-smoke">Biomarkers</p>
                  <p className="display mt-2 text-[9rem] leading-[0.8]">
                    {trtXl.biomarkers}
                  </p>
                  <p className="mt-4 text-sm text-smoke">Measured from one blood sample.</p>
                </div>
                <div className="space-y-5">
                  <div className="border-t border-ink/10 pt-5">
                    <p className="eyebrow text-smoke">Price</p>
                    <p className="mt-3">
                      {trtXl.price ? (
                        <span className="display text-5xl">£{trtXl.price}</span>
                      ) : (
                        <Tbc>Price on request</Tbc>
                      )}
                    </p>
                  </div>
                  <ButtonLink href="/contact?service=advanced-trt-xl" variant="blood" className="w-full">
                    Enquire about this test
                  </ButtonLink>
                  <a
                    href="#biomarkers"
                    className="flex items-center justify-center gap-2 text-sm font-semibold text-smoke hover:text-ink"
                  >
                    See all {trtXl.biomarkers} biomarkers <ArrowUpRight className="size-4 rotate-90" aria-hidden />
                  </a>
                </div>
              </Reveal>
            </div>

            <Reveal delay={160} className="mt-5 flex flex-col items-start justify-between gap-4 rounded-[1.5rem] border border-dashed border-white/15 p-6 text-sm text-white/60 sm:flex-row sm:items-center lg:px-10">
              <p className="flex items-center gap-3">
                <Plus className="size-4" aria-hidden />
                Further testing packages from {bloodBrand.name}
              </p>
              <Tbc>Other packages, biomarkers &amp; prices</Tbc>
            </Reveal>
          </div>
        </section>

        {/* ====================================================== EXPLORER */}
        <section id="biomarkers" className="border-t border-white/10 py-24 lg:py-32" aria-labelledby="explorer-heading">
          <div className="container-x">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <Reveal>
                  <Eyebrow className="text-blood">Inside the panel</Eyebrow>
                </Reveal>
                <Reveal delay={80}>
                  <h2 id="explorer-heading" className="display mt-6 text-[clamp(3.25rem,7vw,7rem)]">
                    Explore every
                    <br />
                    biomarker.
                  </h2>
                </Reveal>
              </div>
              <Reveal delay={140} as="p" className="text-sm leading-relaxed text-white/55 lg:col-span-5">
                Choose a health area, or search, then select any marker for a plain-English note on what it is.
                Category groupings are as listed by {bloodBrand.name}; some markers appear in more than one area.
                These notes are general information, not reference ranges or interpretation.
              </Reveal>
            </div>
            <Reveal delay={120} className="mt-14">
              <BiomarkerExplorer categories={categories} />
            </Reveal>
          </div>
        </section>

        {/* ======================================================= PROCESS */}
        <section className="border-t border-white/10 py-24 lg:py-32" aria-labelledby="process-heading">
          <div className="container-x">
            <Reveal>
              <Eyebrow className="text-blood">How it works</Eyebrow>
            </Reveal>
            <Reveal delay={80}>
              <h2 id="process-heading" className="display mt-6 text-[clamp(3.25rem,7vw,7rem)]">
                The testing process
              </h2>
            </Reveal>

            <ol className="relative mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              <span aria-hidden className="absolute top-8 right-8 left-8 hidden h-px bg-gradient-to-r from-blood via-blood/40 to-transparent lg:block" />
              {process.map((step, i) => (
                <Reveal as="li" key={step.title} delay={i * 110} className="relative">
                  <span className="relative z-10 grid size-16 place-items-center rounded-full border border-blood/50 bg-[#070707]">
                    {i === 1 ? (
                      <Droplet className="size-6 text-blood" strokeWidth={1.5} aria-hidden />
                    ) : (
                      <span className="display text-2xl text-blood">0{i + 1}</span>
                    )}
                  </span>
                  <h3 className="display mt-8 text-4xl">{step.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/65">{step.body}</p>
                  {step.pending && (
                    <p className="mt-4 text-white/80">
                      <Tbc>{step.pending}</Tbc>
                    </p>
                  )}
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* ===================================================== IMPORTANT */}
        <section className="py-12 lg:py-16">
          <div className="container-x">
            <Reveal className="grid gap-8 rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 lg:grid-cols-12 lg:p-12">
              <div className="lg:col-span-4">
                <span className="grid size-12 place-items-center rounded-full bg-tbc/15 text-tbc">
                  <AlertTriangle className="size-5" aria-hidden />
                </span>
                <h2 className="display mt-6 text-4xl">Important information</h2>
              </div>
              <ul className="space-y-4 text-sm leading-relaxed text-white/70 lg:col-span-8">
                {[
                  "Blood testing provides information about the markers measured. It is not a diagnosis, and it does not on its own confirm or rule out any condition.",
                  "Results should be reviewed and interpreted by an appropriately qualified healthcare professional, in the context of your symptoms, history and any medication.",
                  "A blood test does not guarantee any change in your health or performance.",
                  "Testing does not replace your GP. If you are unwell or have symptoms that concern you, contact your GP or NHS 111. In an emergency, call 999.",
                ].map((t) => (
                  <li key={t} className="flex gap-3">
                    <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-blood" />
                    {t}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        {/* =========================================================== FAQ */}
        <section className="py-24 lg:py-32" aria-labelledby="faq-heading">
          <div className="container-x grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Reveal>
                <Eyebrow className="text-blood">Questions</Eyebrow>
              </Reveal>
              <Reveal delay={80}>
                <h2 id="faq-heading" className="display mt-6 text-6xl lg:text-7xl">
                  Blood testing FAQs
                </h2>
              </Reveal>
            </div>
            <div className="divide-y divide-white/10 border-y border-white/10 lg:col-span-8">
              {faqs.map((f, i) => (
                <details key={f.q} className="group" open={i === 0}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-lg font-medium transition-colors hover:text-white/80">
                    {f.q}
                    <span className="grid size-10 shrink-0 place-items-center rounded-full border border-white/15 transition-all duration-500 group-open:rotate-45 group-open:border-blood group-open:bg-blood">
                      <Plus className="size-4" aria-hidden />
                    </span>
                  </summary>
                  <div className="max-w-2xl pb-7 leading-relaxed text-white/65">{f.a}</div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* =========================================================== CTA */}
        <section className="relative overflow-hidden border-t border-white/10 py-28 lg:py-36">
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-full bg-[radial-gradient(60%_70%_at_50%_100%,rgb(225_57_47/0.3),transparent)]" />
          <div className="container-x relative text-center">
            <Reveal>
              <h2 className="display text-[clamp(4rem,11vw,10rem)]">
                Know your <span className="text-blood">blood.</span>
              </h2>
            </Reveal>
            <Reveal delay={100} as="p" className="mx-auto mt-6 max-w-lg text-lg text-white/70">
              Enquire about the Advanced TRT XL Blood Test and you&rsquo;ll be guided through the next steps.
            </Reveal>
            <Reveal delay={180} className="mt-10 flex flex-wrap justify-center gap-3">
              <ButtonLink href="/contact?service=advanced-trt-xl" variant="blood">
                Enquire about testing
              </ButtonLink>
              <ButtonLink href={site.instagram.dmUrl} external variant="outline-light">
                Message on Instagram
              </ButtonLink>
            </Reveal>
          </div>
        </section>
      </div>
    </Page>
  );
}
