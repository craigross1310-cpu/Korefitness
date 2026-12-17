import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, PenLine } from "lucide-react";
import { brand, photos, social, type Confirm } from "@/content/site";
import { instagramHighlights, instagramPosts, standards, story } from "@/content/pages";
import { ButtonLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { Parallax } from "@/components/ui/parallax";
import { Reveal } from "@/components/ui/reveal";
import { Eyebrow, SectionHeading } from "@/components/ui/section-heading";
import { Icon } from "@/components/ui/icon";
import { InstagramIcon } from "@/components/ui/instagram-icon";
import { CtaBand } from "@/components/sections/cta-band";

export const metadata: Metadata = {
  title: "About Dylan",
  description:
    "Meet Dylan, The OG Coach — a body transformation and nutrition coach helping men and women lose fat, build muscle and transform their body. No extremes. No guesswork.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <Hero />
      <Story />
      <Standards />
      <InstagramSection />
      <CtaBand
        eyebrow="Work with Dylan"
        title={
          <>
            Let&apos;s talk about <span className="font-accent text-olive-light normal-case">your</span> goals.
          </>
        }
        body="Apply for coaching, or send an enquiry if you'd like to know more first."
        primary={{ label: "Apply for coaching", href: "/apply" }}
        secondary={{ label: "Send an enquiry", href: "/apply#enquire", track: "enquire" }}
        photo={photos.gymRack}
        location="about_final_cta"
      />
    </>
  );
}

/* -------------------------------------------------------------------------- */

function Hero() {
  return (
    <section className="grain relative isolate overflow-hidden bg-ink text-cream">
      <div className="container-x grid min-h-[100svh] gap-10 pt-28 pb-14 lg:grid-cols-12 lg:items-end lg:gap-8 lg:pt-36">
        <div className="relative order-2 lg:order-1 lg:col-span-7 lg:pb-6">
          <p className="hero-fade eyebrow mb-8 text-olive-light">About Dylan</p>
          <h1 className="font-display text-display-xl">
            <span className="block overflow-hidden pb-[0.04em]">
              <span className="hero-line block" style={{ "--line": 1 } as React.CSSProperties}>
                More than
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.04em]">
              <span className="hero-line block" style={{ "--line": 2 } as React.CSSProperties}>
                just a
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.04em]">
              <span className="hero-line block text-olive-light" style={{ "--line": 3 } as React.CSSProperties}>
                physique.
              </span>
            </span>
          </h1>
          <p className="hero-fade mt-10 max-w-lg text-lg leading-relaxed text-cream/70" style={{ "--line": 4 } as React.CSSProperties}>
            Coaching is personal. It&apos;s about who you become in the process — more confident, more consistent and more
            capable than when you started. That&apos;s the standard.
          </p>
        </div>

        <div className="hero-fade relative order-1 lg:order-2 lg:col-span-5" style={{ "--line": 1 } as React.CSSProperties}>
          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-graphite">
            <Parallax strength={12}>
              <Photo photo={photos.aboutPortrait} sizes="(min-width: 1024px) 40vw, 100vw" grade="mono" priority />
            </Parallax>
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
            <div className="absolute inset-x-5 bottom-5 flex items-center gap-3 rounded-full bg-ink/70 p-2 pr-5 backdrop-blur-md">
              <span className="relative size-11 shrink-0 overflow-hidden rounded-full">
                <Image src={brand.avatar.src} alt={brand.avatar.alt} fill sizes="44px" className="object-cover" />
              </span>
              <span className="min-w-0 text-sm leading-tight">
                <span className="block font-semibold">Dylan</span>
                <span className="block truncate text-cream/60">{brand.role}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Paragraph({ item }: { item: string | Confirm }) {
  if (typeof item === "string") {
    return <p className="leading-[1.8] text-ink/75">{item}</p>;
  }
  return (
    <p className="flex gap-3 rounded-xl border border-dashed border-olive/45 bg-olive/[0.06] p-4 text-sm leading-relaxed text-olive-deep">
      <PenLine className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>
        <strong className="font-semibold">To confirm with Dylan: </strong>
        {item.confirm}
      </span>
    </p>
  );
}

function Story() {
  const [first, ...rest] = story;
  return (
    <section className="bg-cream py-24 md:py-36">
      <div className="container-x">
        {/* Opening spread */}
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <Reveal>
              <Eyebrow index="01" className="text-olive">
                {first!.eyebrow}
              </Eyebrow>
            </Reveal>
          </div>
          <div className="lg:col-span-8">
            <Reveal>
              <h2 className="font-display text-display-md">{first!.title}</h2>
            </Reveal>
            <Reveal delay={100}>
              <p className="mt-10 text-[clamp(1.4rem,2.4vw,2rem)] leading-snug font-medium tracking-tight text-balance">
                {typeof first!.body[0] === "string" ? first!.body[0] : null}
              </p>
            </Reveal>
            <div className="mt-8 max-w-2xl space-y-5">
              {first!.body.slice(1).map((b, i) => (
                <Reveal key={i}>
                  <Paragraph item={b} />
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        {/* Pull quote */}
        <Reveal className="my-24 md:my-32">
          <figure className="relative mx-auto max-w-5xl text-center">
            <span aria-hidden className="font-accent absolute -top-16 left-1/2 -translate-x-1/2 text-[10rem] leading-none text-olive/20">
              “
            </span>
            <blockquote className="font-display text-display-md text-balance">
              No extremes. No guesswork.
              <br />
              <span className="text-olive">Real coaching. Real results.</span>
            </blockquote>
            <figcaption className="eyebrow mt-8 text-ink/45">— Dylan, The OG Coach</figcaption>
          </figure>
        </Reveal>

        {/* Chapters with imagery */}
        <div className="grid gap-16 lg:grid-cols-12 lg:gap-10">
          <div className="hidden lg:col-span-4 lg:block">
            <div className="sticky top-32 space-y-5">
              <Reveal variant="image" className="relative aspect-[3/4] overflow-hidden rounded-[1.5rem]">
                <Photo photo={photos.pullup} sizes="30vw" grade="mono" />
              </Reveal>
              <p className="text-xs leading-relaxed text-ink/45">
                Photography: placeholder imagery — to be replaced with Dylan&apos;s own training and lifestyle photos.
              </p>
            </div>
          </div>
          <div className="space-y-20 lg:col-span-7 lg:col-start-6">
            {rest.map((block, i) => (
              <article key={block.title} className="border-t border-ink/10 pt-10">
                <Reveal>
                  <Eyebrow index={String(i + 2).padStart(2, "0")} className="text-olive">
                    {block.eyebrow}
                  </Eyebrow>
                </Reveal>
                <Reveal delay={80}>
                  <h3 className="font-display mt-6 text-display-sm">{block.title}</h3>
                </Reveal>
                <div className="mt-8 space-y-5">
                  {block.body.map((b, j) => (
                    <Reveal key={j} delay={120 + j * 60}>
                      <Paragraph item={b} />
                    </Reveal>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Standards() {
  return (
    <section className="grain relative overflow-hidden bg-ink py-24 text-cream md:py-36">
      <div className="container-x">
        <SectionHeading
          eyebrow="The deal"
          title={
            <>
              The standard I expect.
              <br />
              <span className="text-olive-light">The support you get.</span>
            </>
          }
          lead="Coaching is a partnership. I hold you to a high standard because I hold myself to one too. Here's what that looks like."
          className="max-w-4xl [&_.eyebrow]:text-olive-light"
        />

        <div className="mt-16 grid gap-5 lg:grid-cols-2">
          {[
            { heading: "What I expect from you", items: standards.expect, accent: false },
            { heading: "What you get from me", items: standards.support, accent: true },
          ].map((col, c) => (
            <Reveal key={col.heading} delay={c * 140}>
              <div
                className={
                  col.accent
                    ? "h-full rounded-[1.75rem] bg-olive-deep p-8 md:p-12"
                    : "h-full rounded-[1.75rem] border border-cream/12 bg-graphite/50 p-8 md:p-12"
                }
              >
                <p className={col.accent ? "eyebrow text-olive-light" : "eyebrow text-cream/50"}>{col.heading}</p>
                <ul className="mt-8 divide-y divide-cream/10">
                  {col.items.map((item, i) => (
                    <li key={item.title} className="grid grid-cols-[2.5rem_1fr] gap-x-4 py-6">
                      <span className="font-display text-2xl leading-none text-cream/25">0{i + 1}</span>
                      <div>
                        <h3 className="font-display text-2xl leading-none">{item.title}</h3>
                        <p className="mt-2.5 leading-relaxed text-cream/60">{item.body}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-20 grid gap-6 border-t border-cream/10 pt-12 sm:grid-cols-3">
          {standards.outcomes.map((word, i) => (
            <Reveal key={word} delay={i * 120}>
              <p className="eyebrow text-cream/40">Become more</p>
              <p className="font-display mt-3 text-[clamp(2.75rem,5.4vw,5rem)] leading-none">
                {word}
                <span className="text-olive-light">.</span>
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function InstagramSection() {
  return (
    <section className="bg-bone py-24 md:py-36">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <SectionHeading
            eyebrow="On Instagram"
            title={
              <>
                Follow the <span className="font-accent text-olive">work.</span>
              </>
            }
            lead="Training, nutrition, form fixes and client progress — day to day on Instagram."
            className="[&_.eyebrow]:text-olive"
          />

          {/* Profile card */}
          <Reveal delay={200} className="mt-12">
            <div className="rounded-[1.75rem] bg-ink p-6 text-cream md:p-8">
              <div className="flex items-center gap-5">
                <span className="relative size-20 shrink-0 rounded-full bg-gradient-to-tr from-brass via-olive-light to-cream p-[2px]">
                  <span className="relative block size-full overflow-hidden rounded-full ring-2 ring-ink">
                    <Image src={brand.avatar.src} alt={brand.avatar.alt} fill sizes="80px" className="object-cover" />
                  </span>
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold">{social.instagram.handle.replace("@", "")}</p>
                  <p className="mt-1 text-sm text-cream/60">Dylan | Online Fitness Coach</p>
                </div>
              </div>
              <div className="mt-6 space-y-1 text-sm leading-relaxed text-cream/80">
                <p>{brand.bio}</p>
                <p>No extremes. No guesswork.</p>
                <p>Real coaching. Real results.</p>
              </div>
              <ul className="mt-6 grid grid-cols-6 gap-2">
                {instagramHighlights.map((h) => (
                  <li key={h.label} className="flex min-w-0 flex-col items-center gap-2">
                    <span className="grid aspect-square w-full max-w-14 place-items-center rounded-full bg-black ring-1 ring-cream/25 ring-offset-2 ring-offset-ink">
                      <Icon name={h.icon} className="size-5 text-cream sm:size-6" />
                    </span>
                    <span className="w-full truncate text-center text-[0.6rem] text-cream/70 sm:text-[0.65rem]">{h.label}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
                <ButtonLink href={social.instagram.url} external variant="primary" trackLocation="about_instagram_card">
                  Follow on Instagram
                </ButtonLink>
                <ButtonLink href={social.instagram.dm} external variant="outline-light" trackLocation="about_instagram_dm">
                  Send a DM
                </ButtonLink>
              </div>
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-7">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4">
            {instagramPosts.map((post, i) => (
              <Reveal as="li" key={post.photo.src + i} variant="image" delay={(i % 3) * 110} className={i % 3 === 1 ? "sm:translate-y-8" : ""}>
                <a
                  href={post.href ?? social.instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track-location="about_instagram_grid"
                  aria-label={`${post.caption} — view on Instagram`}
                  className="group relative block aspect-square overflow-hidden rounded-[1.1rem] bg-ink"
                >
                  <Photo
                    photo={post.photo}
                    sizes="(min-width: 1024px) 20vw, 45vw"
                    grade={post.caption === "Nutrition" ? "muted" : "mono"}
                    imgClassName="transition-transform duration-[1.2s] ease-out-expo group-hover:scale-110"
                  />
                  <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-ink/60 text-cream opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <InstagramIcon className="size-6" />
                    <span className="eyebrow">{post.caption}</span>
                  </span>
                </a>
              </Reveal>
            ))}
          </ul>
          <Reveal className="mt-14 flex items-center justify-between gap-4 border-t border-ink/10 pt-6">
            <p className="text-sm text-ink/55">Preview gallery — links to Dylan&apos;s Instagram profile.</p>
            <a
              href={social.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              data-track-location="about_instagram_footer"
              className="group inline-flex items-center gap-2 text-sm font-semibold"
            >
              {social.instagram.handle}
              <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
