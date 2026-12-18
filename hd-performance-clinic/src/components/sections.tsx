import Image from "next/image";
import { ArrowUpRight, Handshake } from "lucide-react";
import { brandLines, instagramPosts, partner, site } from "@/content/site";
import { cn } from "@/lib/cn";
import { ButtonLink, Eyebrow, InstagramIcon, Reveal, Swoosh } from "./ui";

/* ------------------------------------------------------------- Marquee -- */

export function Marquee({
  lines = brandLines,
  tone = "dark",
  className,
}: {
  lines?: string[];
  tone?: "dark" | "light" | "blood";
  className?: string;
}) {
  const row = [...lines, ...lines];
  return (
    <div
      className={cn(
        "relative overflow-hidden border-y py-5",
        tone === "dark" && "border-white/10 bg-ink text-white",
        tone === "light" && "border-ink/10 bg-paper text-ink",
        tone === "blood" && "border-blood/30 bg-blood-ink text-white",
        className,
      )}
      aria-label={lines.join(" ")}
    >
      <div className="flex w-max animate-marquee gap-12 motion-reduce:animate-none" aria-hidden>
        {row.map((line, i) => (
          <span key={i} className="display flex items-center gap-12 text-3xl whitespace-nowrap md:text-4xl">
            {line}
            <span
              className={cn(
                "size-2 rotate-45",
                tone === "blood" ? "bg-blood" : tone === "dark" ? "bg-white/30" : "bg-ink/30",
              )}
            />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------- CTA band -- */

export function ClosingCta({
  title = ["Ready when", "you are."],
  body = "Not sure which treatment is right for you? Just ask and you'll be guided to the right one.",
}: {
  title?: [string, string];
  body?: string;
}) {
  return (
    <section className="grain relative overflow-hidden bg-ink py-28 text-white lg:py-40">
      <Swoosh className="pointer-events-none absolute -top-24 -right-40 w-[46rem] text-white/[0.04] animate-drift" />
      <div className="container-x relative z-10">
        <Reveal>
          <Eyebrow className="text-white/50">Book your appointment</Eyebrow>
        </Reveal>
        <Reveal delay={80}>
          <h2 className="display mt-8 text-[clamp(4rem,13vw,13rem)]">
            {title[0]}
            <br />
            <span className="text-outline-white">{title[1]}</span>
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-end">
          <Reveal delay={160} as="p" className="max-w-md text-lg leading-relaxed text-white/70 lg:col-span-5">
            {body}
          </Reveal>
          <Reveal delay={220} className="flex flex-wrap gap-3 lg:col-span-7 lg:justify-end">
            <ButtonLink href={site.instagram.dmUrl} external variant="light">
              Message on Instagram
            </ButtonLink>
            <ButtonLink href="/contact" variant="outline-light">
              Send an enquiry
            </ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------ Partner band -- */

export function PartnerBand({ variant = "full" }: { variant?: "full" | "compact" }) {
  return (
    <section
      className="relative overflow-hidden bg-[#050a17] py-24 text-white lg:py-32"
      aria-labelledby="partner-heading"
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(60%_80%_at_85%_10%,rgb(69_149_186/0.22),transparent_60%)]"
      />
      <div className="container-x relative">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Reveal>
              <Eyebrow className="text-dopamine">Proud to partner</Eyebrow>
            </Reveal>
            <Reveal delay={80}>
              <h2 id="partner-heading" className="display mt-6 text-[clamp(3rem,7vw,6.5rem)]">
                HD Performance <span className="text-white/40">×</span>{" "}
                <span className="text-dopamine">Dopamine</span>
              </h2>
            </Reveal>
            <Reveal delay={140} as="p" className="mt-6 max-w-xl leading-relaxed text-white/70">
              {partner.summary}
            </Reveal>
          </div>
          <Reveal delay={200} className="lg:col-span-5 lg:justify-self-end">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/dopamine-logo.jpg"
              alt="Dopamine Wellness & Recovery logo"
              width={420}
              height={210}
              className="w-56 [mask-image:radial-gradient(ellipse_at_center,black_62%,transparent_88%)] lg:w-80"
              loading="lazy"
            />
          </Reveal>
        </div>

        <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 md:grid-cols-[1fr_auto_1fr]">
          {partner.offers.map((offer, i) => (
            <Reveal
              key={offer.audience}
              delay={i * 100}
              className={cn("bg-[#070e1f] p-8 lg:p-12", i === 1 && "md:order-3")}
            >
              <p className="eyebrow text-dopamine">{offer.audience}</p>
              <p className="display mt-5 text-7xl lg:text-8xl">{offer.value}</p>
              <p className="mt-3 text-white/70">{offer.detail}</p>
            </Reveal>
          ))}
          <div className="hidden place-items-center bg-[#070e1f] px-8 md:order-2 md:grid">
            <span className="grid size-16 place-items-center rounded-full border border-dopamine/40 text-dopamine">
              <Handshake className="size-7" strokeWidth={1.25} aria-hidden />
            </span>
          </div>
        </div>

        {variant === "full" && (
          <div className="mt-6 grid grid-cols-3 gap-3 md:grid-cols-6">
            {partner.images.map((src, i) => (
              <Reveal key={src} mode="image" delay={i * 70} className="relative aspect-[4/5] overflow-hidden rounded-2xl">
                <Image
                  src={src}
                  alt={`Dopamine Wellness & Recovery facility ${i + 1}`}
                  fill
                  sizes="(min-width: 768px) 16vw, 33vw"
                  className="object-cover"
                />
              </Reveal>
            ))}
          </div>
        )}
        <p className="mt-8 flex items-center gap-2 text-sm text-white/50">
          {partner.fullName} · {partner.location}
        </p>
      </div>
    </section>
  );
}

/* -------------------------------------------------- Instagram strip -- */

export function InstagramStrip() {
  return (
    <section className="bg-paper py-24 lg:py-32" aria-labelledby="ig-heading">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <Reveal>
              <Eyebrow className="text-smoke">From the clinic</Eyebrow>
            </Reveal>
            <Reveal delay={80}>
              <h2 id="ig-heading" className="display mt-6 text-[clamp(2.1rem,6vw,5.5rem)] break-all sm:break-normal">
                @{site.instagram.handle}
              </h2>
            </Reveal>
          </div>
          <Reveal delay={120}>
            <ButtonLink href={site.instagram.url} external variant="outline-dark">
              Follow on Instagram
            </ButtonLink>
          </Reveal>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-5">
          {instagramPosts.map((post, i) => (
            <Reveal key={post.src} mode="image" delay={i * 80} className={cn(i === 2 && "col-span-2 md:col-span-1")}>
              <a
                href={site.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block aspect-square overflow-hidden rounded-2xl bg-bone"
              >
                <Image
                  src={post.src}
                  alt={post.alt}
                  fill
                  sizes="(min-width: 768px) 20vw, 50vw"
                  className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-105"
                />
                <span className="absolute inset-0 grid place-items-center bg-ink/0 text-white opacity-0 transition-all duration-500 group-hover:bg-ink/45 group-hover:opacity-100">
                  <span className="flex items-center gap-2 text-sm font-medium">
                    <InstagramIcon className="size-5" /> View <ArrowUpRight className="size-4" aria-hidden />
                  </span>
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
