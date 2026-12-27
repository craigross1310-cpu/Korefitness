import { ArrowRight } from "lucide-react";
import type { StaticImageData } from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/lib/config";
import type { destinations } from "@/lib/photos";
import { buttonClass, Container, Photo } from "../ui";

export function PageHero({ photo, alt, title, text, children, position }: { photo: StaticImageData; alt: string; title: string; text: string; children?: ReactNode; position?: string }) {
  return (
    <section className="on-dark relative isolate flex min-h-[30rem] items-end overflow-hidden bg-navy-900 text-white sm:min-h-[36rem]">
      <div className="absolute inset-0 -z-10">
        <Photo src={photo} alt={alt} sizes="100vw" preload className={`drift ${position ?? ""}`} />
        <div className="absolute inset-0 bg-linear-to-t from-navy-950/90 via-navy-950/45 to-navy-950/15" />
        <div className="absolute inset-0 bg-linear-to-r from-navy-950/60 to-transparent to-75%" />
      </div>
      <Container className="pb-14 pt-32 sm:pb-20">
        <h1 className="display max-w-[15ch] text-[clamp(2.75rem,7vw,5rem)]">{title}</h1>
        <p className="mt-5 max-w-xl text-lg text-white/90 sm:text-xl">{text}</p>
        {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
      </Container>
    </section>
  );
}

export function Destination({ place, className, sizes }: { place: (typeof destinations)[number]; className?: string; sizes: string }) {
  return (
    <Link href={`/holidays/plan?to=${encodeURIComponent(place.name)}`} className={`group on-dark relative isolate flex min-h-80 items-end overflow-hidden rounded-lg bg-navy-900 text-white ${className ?? ""}`}>
      <Photo src={place.photo} alt="" sizes={sizes} className="-z-20 transition-transform duration-700 group-hover:scale-[1.04]" />
      <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-navy-950/95 from-5% via-navy-950/60 via-35% to-transparent to-70%" />
      <span className="w-full p-6">
        <span className="title block text-[1.75rem]">{place.name}</span>
        <span className="mt-1 block text-white/85">{place.note}</span>
        <span className="mt-3 flex items-center justify-between gap-3 text-[0.9375rem]">
          <span className="text-gold-soft">Best {place.season.toLowerCase().replace(/\b(may|october|november|april|march)\b/g, (m) => m[0].toUpperCase() + m.slice(1))}</span>
          <span className="flex items-center gap-1.5 font-semibold">Enquire <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" /></span>
        </span>
      </span>
    </Link>
  );
}

export function Steps({ title, steps, cta }: { title: string; steps: [string, string][]; cta?: ReactNode }) {
  return (
    <div>
      <h3 className="title text-[1.625rem] text-navy-900">{title}</h3>
      <ol className="mt-6">
        {steps.map(([name, text], i) => (
          <li key={name} className="relative grid grid-cols-[2.5rem_1fr] gap-4 pb-7 last:pb-0">
            {i < steps.length - 1 && <span aria-hidden className="absolute bottom-0 left-5 top-10 w-px bg-gold" />}
            <span aria-hidden className="grid size-10 place-items-center rounded-full border border-gold bg-paper font-serif text-lg text-navy-900">{i + 1}</span>
            <div className="pt-1.5">
              <p className="font-semibold text-navy-900">{name}</p>
              <p className="mt-1 text-muted">{text}</p>
            </div>
          </li>
        ))}
      </ol>
      {cta && <div className="mt-8">{cta}</div>}
    </div>
  );
}

export function EnquiryBand({ title = "Not sure where to start?", text = `Tell ${site.owner} what you’re thinking and get a straight answer from the person who’ll arrange it.` }: { title?: string; text?: string }) {
  return (
    <section className="on-dark bg-navy-900 text-white">
      <Container className="flex flex-col gap-8 py-16 sm:py-20 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <h2 className="display text-[clamp(2rem,4vw,3rem)]">{title}</h2>
          <p className="mt-4 text-lg text-white/80">{text}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/contact" className={buttonClass("gold")}>Send a message</Link>
          <a href={site.phone.href} className={buttonClass("light")}>Call {site.phone.display}</a>
        </div>
      </Container>
    </section>
  );
}
