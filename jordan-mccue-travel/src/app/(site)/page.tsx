import { ArrowRight, Car, Plane } from "lucide-react";
import Link from "next/link";
import { QuickStart } from "@/components/site/quick-start";
import { Destination, EnquiryBand, Steps } from "@/components/site/sections";
import { buttonClass, Container, Photo } from "@/components/ui";
import { site } from "@/lib/config";
import { destinations, photos } from "@/lib/photos";

const services = [
  {
    href: "/holidays/plan", photo: photos.resort, alt: "A resort pool curving above the sea",
    title: "Holidays & Travel",
    text: "Discover your next getaway with personalised holiday planning designed around your preferences, budget and travel requirements.",
    cta: "Plan Your Holiday",
  },
  {
    href: "/airport-transfers/book", photo: photos.driver, alt: "A driver at the wheel at dusk",
    title: "Airport Transfers & Chauffeur Hire",
    text: "Reliable, comfortable and professional transport for airport journeys, private travel and special occasions.",
    cta: "Book Your Journey",
  },
];

const journey = [
  { time: "05:10", title: "Collected at your door", text: "Bags in, seats ready.", by: "car" },
  { time: "07:45", title: "Flight out", text: "Booked to suit your dates.", by: "plane" },
  { time: "Your trip", title: "Away", text: "Planned around you and your budget.", by: "plane" },
  { time: "18:20", title: "Landed", text: "Your driver has the flight number.", by: "car" },
  { time: "19:30", title: "Home", text: "One number to ring for all of it.", by: "car" },
] as const;

const reasons = [
  ["Personalised service", "Your trip is planned from your answers, not picked from a brochure."],
  ["Direct communication", "You deal with the person making the arrangements, by phone or email."],
  ["Convenient booking", "Send a holiday enquiry or transfer request from your phone, at any hour."],
  ["Tailored travel solutions", "Holiday, airport run and a driver on the day, together or separately."],
  ["One-to-one customer support", "The same point of contact before you leave, while you’re away and on the way home."],
];

export default function Home() {
  return (
    <>
      <section className="on-dark relative isolate flex min-h-[min(88svh,52rem)] items-center overflow-hidden bg-navy-900 text-white">
        <div className="absolute inset-0 -z-10">
          <Photo src={photos.wing} alt="Sunlit clouds seen past an aircraft wing" sizes="100vw" preload className="drift object-[70%_50%]" />
          <div className="absolute inset-0 bg-linear-to-r from-navy-950/85 via-navy-950/60 to-navy-950/40 sm:via-navy-950/50 sm:to-navy-950/5" />
        </div>
        <Container className="pb-28 pt-20 sm:pb-36">
          <h1 className="display max-w-[11ch] text-[clamp(3.25rem,9.5vw,6.75rem)]">Your Journey. Your Way.</h1>
          <p className="mt-6 max-w-xl text-lg text-white/90 sm:text-xl">
            From unforgettable holidays to reliable airport transfers and private chauffeur services, enjoy a more personal approach to travelling.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/holidays" className={buttonClass("gold")}>Explore Holidays</Link>
            <Link href="/airport-transfers" className={buttonClass("light")}>Book Airport Transfers</Link>
          </div>
        </Container>
      </section>

      <Container className="relative z-10 -mt-14 sm:-mt-16"><QuickStart /></Container>

      <Container className="py-20 sm:py-28">
        <div className="grid gap-6 lg:grid-cols-2">
          {services.map((s) => (
            <Link key={s.href} href={s.href} className="reveal group flex flex-col overflow-hidden rounded-lg bg-white">
              <span className="relative block aspect-[4/3] overflow-hidden sm:aspect-[16/10]">
                <Photo src={s.photo} alt={s.alt} sizes="(min-width: 1024px) 38rem, 100vw" className="transition-transform duration-700 group-hover:scale-[1.03]" />
              </span>
              <span className="flex grow flex-col p-7 sm:p-9">
                <span className="title text-[1.875rem] text-navy-900 sm:text-[2.125rem]">{s.title}</span>
                <span className="mb-7 mt-3 block text-muted">{s.text}</span>
                <span className={buttonClass("navy", "mt-auto self-start group-hover:bg-navy-700")}>{s.cta} <ArrowRight aria-hidden className="size-4" /></span>
              </span>
            </Link>
          ))}
        </div>
      </Container>

      <section className="bg-white">
        <Container className="py-20 sm:py-28">
          <h2 className="display max-w-[18ch] text-[clamp(2.25rem,5vw,3.75rem)] text-navy-900">From your front door and back to it</h2>
          <p className="mt-5 max-w-2xl text-lg text-muted">
            Book the holiday, the drive to the airport, or both. When they’re arranged together, nobody has to pass a message between two companies.
          </p>
          <ol className="mt-14 grid lg:grid-cols-5">
            {journey.map((j, i) => {
              const Icon = j.by === "car" ? Car : Plane;
              return (
                <li key={j.title} className="relative grid grid-cols-[3rem_1fr] gap-x-4 pb-9 last:pb-0 lg:block lg:pb-0 lg:pr-6">
                  {i < journey.length - 1 && <span aria-hidden className="absolute bottom-0 left-6 top-12 w-px bg-gold lg:bottom-auto lg:left-12 lg:right-0 lg:top-6 lg:h-px lg:w-auto" />}
                  <span className={`relative grid size-12 place-items-center rounded-full ${j.by === "car" ? "bg-navy-900 text-gold" : "bg-gold-soft text-navy-900"}`}>
                    <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                  </span>
                  <div className="lg:mt-6">
                    <p className="tabular-nums text-gold-deep">{j.time}</p>
                    <h3 className="title text-[1.375rem] text-navy-900">{j.title}</h3>
                    <p className="mt-1 text-muted">{j.text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="mt-12 flex flex-wrap gap-x-8 gap-y-2 text-[0.9375rem] text-muted">
            <span className="flex items-center gap-2"><span aria-hidden className="size-3 rounded-full bg-navy-900" /> Transfers</span>
            <span className="flex items-center gap-2"><span aria-hidden className="size-3 rounded-full bg-gold" /> Holidays</span>
            <span>Times are an example.</span>
          </p>
        </Container>
      </section>

      <Container className="py-20 sm:py-28">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <h2 className="display text-[clamp(2.25rem,5vw,3.75rem)] text-navy-900">Places to start</h2>
          <Link href="/holidays" className="font-semibold text-navy-900 underline decoration-gold decoration-2 underline-offset-4 hover:decoration-navy-900">See all holidays</Link>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3 md:grid-rows-2">
          <Destination place={destinations[0]} className="reveal md:col-span-2 md:row-span-2 md:min-h-[38rem]" sizes="(min-width: 768px) 50rem, 100vw" />
          <Destination place={destinations[1]} className="reveal" sizes="(min-width: 768px) 25rem, 100vw" />
          <Destination place={destinations[4]} className="reveal" sizes="(min-width: 768px) 25rem, 100vw" />
        </div>
      </Container>

      <section className="border-y border-line">
        <Container className="grid gap-12 py-20 sm:py-28 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <h2 className="display text-[clamp(2.25rem,5vw,3.75rem)] text-navy-900 lg:sticky lg:top-32 lg:self-start">Why choose us?</h2>
          <dl>
            {reasons.map(([name, text]) => (
              <div key={name} className="grid gap-1 border-t border-line py-6 first:border-0 first:pt-0 sm:grid-cols-[1fr_1.3fr] sm:gap-8">
                <dt className="title text-[1.375rem] text-navy-900">{name}</dt>
                <dd className="text-muted">{text}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <Container className="py-20 sm:py-28">
        <h2 className="display text-[clamp(2.25rem,5vw,3.75rem)] text-navy-900">How it works</h2>
        <div className="mt-12 grid gap-16 lg:grid-cols-2 lg:gap-24">
          <Steps
            title="For a holiday"
            steps={[
              ["Tell us about the trip", "Seven short steps covering where, when, who and how much."],
              ["Get a personal reply", `${site.owner} reads your answers before getting in touch, so the first call is a useful one.`],
              ["Choose and travel", "Settle on the option you like, with one person to ask along the way."],
            ]}
            cta={<Link href="/holidays/plan" className={buttonClass("navy")}>Plan Your Holiday</Link>}
          />
          <Steps
            title="For a transfer"
            steps={[
              ["Pick a date and time", "The calendar shows when the vehicle is free."],
              ["Send your request", "Your time is held and you get a reference straight away."],
              ["Hear back to confirm", `${site.owner} checks the details and confirms personally.`],
            ]}
            cta={<Link href="/airport-transfers/book" className={buttonClass("navy")}>Book Your Journey</Link>}
          />
        </div>
      </Container>
      <EnquiryBand />
    </>
  );
}
