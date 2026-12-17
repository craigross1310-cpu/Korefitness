import { ButtonLink } from "./button";
import { ParallaxImage, RevealLines, Reveal } from "./reveal";
import { booking } from "@/data/studio";

/** Closing call-to-action used at the foot of each page. */
export function CtaBand({
  lines = ["Your next", "level starts", "here."],
  body = "Find a class on the timetable, or start with the Starter Trial: three classes for £45, designed for people new to Lagree.",
  primary = { href: "/timetable", label: "Find your class" },
  image = "/images/class-in-session.jpg",
  alt = "A class in progress at Aura Lagree",
}: {
  lines?: React.ReactNode[];
  body?: string;
  primary?: { href: string; label: string };
  image?: string;
  alt?: string;
}) {
  return (
    <section className="relative isolate flex min-h-[92svh] items-end overflow-hidden bg-ink">
      <ParallaxImage src={image} alt={alt} className="absolute! inset-0 -z-10 opacity-55" reveal={false} strength={80} />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/55 to-ink/30" />
      <div className="mx-auto w-full max-w-[1600px] px-5 pb-20 pt-40 md:px-10 md:pb-28">
        <RevealLines lines={lines} as="h2" className="display text-[3.1rem] sm:text-7xl lg:text-[8.5rem]" />
        <Reveal delay={0.2} className="mt-10 flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <p className="max-w-md text-lg leading-relaxed text-ivory/75">{body}</p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={primary.href}>{primary.label}</ButtonLink>
            <ButtonLink href={booking.schedule} variant="outline">Book on the live schedule</ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
