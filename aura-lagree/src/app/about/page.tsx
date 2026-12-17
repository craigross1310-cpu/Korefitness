import type { Metadata } from "next";
import { ArrowUpRight, Mail, MapPin, Car, Camera } from "lucide-react";
import { PageTransition } from "@/components/page-transition";
import { PageHero } from "@/components/page-hero";
import { ButtonLink } from "@/components/button";
import { Reveal, RevealLines, ParallaxImage } from "@/components/reveal";
import { SectionLabel } from "@/components/section-label";
import { Accordion } from "@/components/accordion";
import { Marquee } from "@/components/marquee";
import { ExperienceScroller, type ExperienceItem } from "@/components/experience-scroller";
import { InstagramGallery } from "@/components/instagram-gallery";
import { faqs, team, testimonials } from "@/data/content";
import { booking, facilities, fullAddress, maps, policies, studio } from "@/data/studio";

export const metadata: Metadata = {
  title: "About & Contact",
  description:
    "Aura Lagree Studio, 100 Carnegie Road, Hillington, Glasgow G52 4JZ. Our story, our instructors, studio facilities, directions, parking and FAQs.",
  alternates: { canonical: "/about" },
};

const experience: ExperienceItem[] = [
  {
    title: "Small-group studio",
    stat: `Max ${studio.classCapacity} per class`,
    body: "Every class is capped at twelve, so your instructor sees every rep. Book your Megaformer, and it's yours for the next 45 minutes.",
    image: "/images/reserved.jpg",
    alt: "A Reserved sign on a Megaformer carriage",
  },
  {
    title: "The Megaformer",
    stat: "Specialist equipment",
    body: "Lagree is built around a specialist machine with stronger resistance than a Pilates reformer: a moving carriage, springs, cables and platforms that keep muscles loaded from every angle.",
    image: "/images/studio-wide.jpg",
    alt: "A row of Megaformers in the Aura Lagree studio",
  },
  {
    title: "Hands-on guidance",
    stat: "Expert instructors",
    body: "Experienced instructors observe every client, offering clear cues and hands-on corrections so your form and alignment stay right as the intensity rises.",
    image: "/images/lunge-portrait.jpg",
    alt: "A client holding a lunge on the Megaformer",
  },
  {
    title: "Slow. Controlled. Relentless.",
    stat: "The signature shake",
    body: "Movements are slow and deliberate, with no momentum to hide behind. Expect to shake, sweat and feel the burn the following day.",
    image: "/images/instructor-step.jpg",
    alt: "An instructor stepping onto a Megaformer",
  },
  {
    title: "A room that lifts you",
    stat: "Welcoming, whatever your level",
    body: "Warm light, good music and a genuinely warm welcome. First-timers and regulars train side by side, and instructors make sure everyone is looked after, whatever their level.",
    image: "/images/class-in-session.jpg",
    alt: "Clients smiling mid-class",
  },
];

const instructorMentions = testimonials
  .filter((t) => /Laura|Nikki|Sara/.test(t.quote))
  .slice(0, 3);

export default function AboutPage() {
  return (
    <PageTransition>
      <PageHero
        index="05"
        label="Studio & contact"
        lines={["More than", "a workout.", <>A place to find <span className="serif-accent text-glow">your strength.</span></>]}
        image="/images/lunge-portrait.jpg"
        alt="A client holding a lunge on a Megaformer beneath the Aura Lagree wall lettering"
        imagePosition="center 28%"
      />

      {/* Story */}
      <section className="bg-ivory text-ink">
        <div className="mx-auto grid max-w-[1600px] gap-16 px-5 py-24 md:px-10 md:py-40 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionLabel index="01">The Aura story</SectionLabel>
            <Reveal className="mt-10">
              <p className="text-[1.9rem] leading-[1.15] md:text-[2.8rem]">
                Aura was created to bring something new to Glasgow: the city&apos;s first studio dedicated entirely to <span className="serif-accent text-umber">Lagree.</span>
              </p>
            </Reveal>
            <Reveal delay={0.1} className="mt-10 space-y-6 text-lg leading-relaxed text-ink/75">
              <p>
                Inside the studio on Carnegie Road in Hillington, it&apos;s low light and quiet focus: a line of black Megaformers, warm wall
                lamps and the AURA LAGREE lettering across the wall.
              </p>
              <p>
                It&apos;s a place for people who want results without the pounding: a workout that is tough on muscles, gentle on joints, and over
                in 45 minutes.
              </p>
            </Reveal>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:col-span-5 lg:col-start-8">
            <ParallaxImage src="/images/lunge-portrait.jpg" alt="A client on the Megaformer" className="aspect-[3/5]" sizes="(min-width:1024px) 20vw, 50vw" imgClassName="object-[center_30%]" />
            <ParallaxImage src="/images/reserved.jpg" alt="A Reserved sign on a Megaformer" className="mt-20 aspect-[3/5]" sizes="(min-width:1024px) 20vw, 50vw" />
          </div>
        </div>
      </section>

      {/* The Aura experience (moved from the home page) */}
      <section id="experience" className="scroll-mt-20 bg-ink">
        <Marquee className="border-b border-ivory/10 py-8 display text-3xl text-ivory/15 md:text-5xl" items={["Slow is strong", "Control over momentum", "Tough on muscles", "Gentle on joints"]} />
        <div className="mx-auto max-w-[1600px] px-5 pt-24 md:px-10 md:pt-36">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionLabel index="02">The Aura experience</SectionLabel>
              <RevealLines
                className="display mt-10 text-[2.5rem] sm:text-6xl lg:text-[5rem]"
                lines={["Forty-five", "minutes that", <><span className="serif-accent text-glow">belong</span> to you.</>]}
              />
            </div>
            <Reveal delay={0.1} className="self-end lg:col-span-4 lg:col-start-9">
              <p className="text-lg leading-relaxed text-ivory/65">
                From the moment the door locks behind the last arrival, the room is yours: warm light, a Megaformer with your name on it, and
                an instructor who&apos;s watching every rep.
              </p>
            </Reveal>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-[1600px] px-5 pb-16 md:mt-20 md:px-10 md:pb-24">
          <ExperienceScroller items={experience} />
        </div>
      </section>

      {/* Team */}
      <section className="bg-paper text-ink">
        <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-36">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SectionLabel index="03">The instructors</SectionLabel>
              <RevealLines className="display mt-10 text-[2.4rem] sm:text-6xl" lines={["The team", <>on the <span className="serif-accent text-umber">floor.</span></>]} />
              <Reveal delay={0.1}>
                <p className="mt-8 max-w-sm leading-relaxed text-ink/60">
                  The instructors currently leading classes on the Aura timetable. Clients describe them as clear, motivating and hands-on.
                </p>
              </Reveal>
            </div>
            <ul className="lg:col-span-7">
              {team.map((name, i) => (
                <Reveal as="li" key={name} delay={i * 0.04} className="group flex items-baseline justify-between border-b border-ink/12 py-5">
                  <span className="display text-3xl transition-transform duration-700 ease-(--ease-aura) group-hover:translate-x-3 md:text-5xl">{name}</span>
                  <span className="text-xs tabular-nums text-ink/35">{String(i + 1).padStart(2, "0")}</span>
                </Reveal>
              ))}
            </ul>
          </div>
          <div className="mt-20 grid gap-4 md:grid-cols-3">
            {instructorMentions.map((t) => (
              <Reveal key={t.name + t.date} className="border-t border-ink pt-6">
                <p className="serif-accent text-2xl leading-snug">&ldquo;{t.highlight}&rdquo;</p>
                <p className="mt-4 text-sm leading-relaxed text-ink/60">{t.quote}</p>
                <p className="mt-4 eyebrow text-ink/40">{t.name} · Verified review</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Facilities */}
      <section className="bg-coal">
        <div className="mx-auto grid max-w-[1600px] gap-16 px-5 py-24 md:px-10 md:py-36 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ParallaxImage src="/images/studio-wide.jpg" alt="The studio floor at Aura Lagree" className="aspect-[4/5] lg:sticky lg:top-28" sizes="(min-width:1024px) 40vw, 100vw" />
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <SectionLabel index="04">Facilities</SectionLabel>
            <RevealLines className="display mt-10 text-[2.4rem] sm:text-6xl" lines={["Train, shower,", <><span className="serif-accent text-glow">go.</span></>]} />
            <Reveal delay={0.1}>
              <p className="mt-8 max-w-md text-lg leading-relaxed text-ivory/65">
                Everything you need to fit a class into a working day, with classes starting from 06:30 and running into the evening.
              </p>
            </Reveal>
            <ul className="mt-12 grid gap-px bg-ivory/10 sm:grid-cols-2">
              {facilities.map((f, i) => (
                <Reveal as="li" key={f.title} delay={(i % 2) * 0.06} className="bg-coal py-7 pr-6">
                  <span className="crosshair text-champagne" aria-hidden />
                  <p className="display mt-5 text-lg">{f.title}</p>
                  <p className="mt-2 text-ivory/55">{f.detail}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Gallery (moved from the home page) */}
      <section id="gallery" className="scroll-mt-20 bg-ink">
        <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-36">
          <div className="mb-14 flex flex-col gap-8 md:mb-20 md:flex-row md:items-end md:justify-between">
            <div>
              <SectionLabel index="05">From the studio</SectionLabel>
              <RevealLines className="display mt-10 text-[2.2rem] sm:text-6xl lg:text-[4.4rem]" lines={[<><span className="serif-accent normal-case text-glow">@</span>auralagree</>, "studio"]} />
            </div>
            <Reveal delay={0.1}>
              <ButtonLink href={studio.instagramUrl} variant="outline">Follow on Instagram</ButtonLink>
            </Reveal>
          </div>
          <InstagramGallery />
        </div>
      </section>

      {/* Visit & contact */}
      <section id="contact" className="scroll-mt-20 bg-ivory text-ink">
        <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 md:py-36">
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SectionLabel index="06">Visit</SectionLabel>
              <RevealLines className="display mt-10 text-[2.4rem] sm:text-6xl" lines={["Find", <>the <span className="serif-accent text-umber">studio.</span></>]} />
              <address className="mt-12 space-y-8 not-italic">
                <Reveal className="flex gap-5">
                  <MapPin aria-hidden strokeWidth={1.25} className="mt-1 size-5 shrink-0 text-umber" />
                  <div>
                    <p className="eyebrow text-ink/45">Address</p>
                    <p className="mt-2 text-lg leading-relaxed">
                      {studio.address.line1}<br />{studio.address.locality}, {studio.address.city}<br />{studio.address.postcode}
                    </p>
                    <p className="mt-2 text-ink/60">{studio.address.entrance}</p>
                  </div>
                </Reveal>
                <Reveal delay={0.05} className="flex gap-5">
                  <Car aria-hidden strokeWidth={1.25} className="mt-1 size-5 shrink-0 text-umber" />
                  <div>
                    <p className="eyebrow text-ink/45">Parking</p>
                    <p className="mt-2 text-lg">{studio.address.parking}</p>
                  </div>
                </Reveal>
                <Reveal delay={0.1} className="flex gap-5">
                  <Mail aria-hidden strokeWidth={1.25} className="mt-1 size-5 shrink-0 text-umber" />
                  <div>
                    <p className="eyebrow text-ink/45">Email</p>
                    <a href={`mailto:${studio.email}`} className="mt-2 inline-block link-underline text-lg">{studio.email}</a>
                  </div>
                </Reveal>
                <Reveal delay={0.15} className="flex gap-5">
                  <Camera aria-hidden strokeWidth={1.25} className="mt-1 size-5 shrink-0 text-umber" />
                  <div>
                    <p className="eyebrow text-ink/45">Instagram</p>
                    <a href={studio.instagramUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block link-underline text-lg">{studio.instagramHandle}</a>
                  </div>
                </Reveal>
              </address>
              <Reveal delay={0.2} className="mt-12 flex flex-wrap gap-3">
                <ButtonLink href={maps.directions} variant="ink">Get directions</ButtonLink>
                <ButtonLink href={booking.schedule} variant="outline">Book a class</ButtonLink>
              </Reveal>
            </div>
            <Reveal delay={0.1} className="lg:col-span-7">
              <div className="relative aspect-[4/3] overflow-hidden bg-bone lg:aspect-auto lg:h-full lg:min-h-[560px]">
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center text-ink/45" aria-hidden>
                  <MapPin strokeWidth={1.25} className="size-6" />
                  <span className="eyebrow">{fullAddress}</span>
                </div>
                <iframe
                  title={`Map showing ${studio.name} at ${fullAddress}`}
                  src={maps.embed}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="absolute inset-0 h-full w-full border-0 grayscale-[0.9] sepia-[0.15] contrast-[1.05]"
                />
              </div>
              <a href={maps.place} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 eyebrow text-ink/60 hover:text-ink">
                Open in Google Maps <ArrowUpRight aria-hidden strokeWidth={1.25} className="size-4" />
              </a>
            </Reveal>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 bg-ink">
        <div className="mx-auto grid max-w-[1600px] gap-14 px-5 py-24 md:px-10 md:py-36 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionLabel index="07">FAQ</SectionLabel>
            <RevealLines className="display mt-10 text-[2.4rem] sm:text-6xl lg:text-5xl xl:text-6xl" lines={["Questions,", <><span className="serif-accent text-glow">answered.</span></>]} />
            <Reveal delay={0.1} className="mt-10 space-y-4 border-l border-champagne/50 pl-5 text-sm leading-relaxed text-ivory/60">
              <p><span className="text-ivory">Late arrivals:</span> {policies.lateArrival}</p>
              <p><span className="text-ivory">Minimum age:</span> {policies.minimumAge}</p>
            </Reveal>
            <Reveal delay={0.15} className="mt-10">
              <p className="text-ivory/60">Still unsure?</p>
              <a href={`mailto:${studio.email}`} className="mt-2 inline-block link-underline text-lg">{studio.email}</a>
            </Reveal>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <Accordion items={faqs} defaultOpen={0} />
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
