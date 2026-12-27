import type { Metadata } from "next";
import { Briefcase, Luggage, PlaneLanding, PlaneTakeoff, Route, Sparkles, UserRound, Users } from "lucide-react";
import Link from "next/link";
import { EnquiryBand, PageHero, Steps } from "@/components/site/sections";
import { buttonClass, Container, Photo } from "@/components/ui";
import { isDemo, MAX_PASSENGERS, site } from "@/lib/config";
import { photos } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Airport Transfers & Chauffeur Hire",
  description: "Private airport transfers, group travel and chauffeur hire with a choice of dates and times online.",
};

const services = [
  { icon: PlaneLanding, name: "Airport pickups", text: "Give your flight number and be met when you land.", type: "airport_pickup" },
  { icon: PlaneTakeoff, name: "Airport drop-offs", text: "Collected from home with time to spare.", type: "airport_dropoff" },
  { icon: Route, name: "Private transfers", text: "Door to door, with no one else on board.", type: "other" },
  { icon: Users, name: "Group transfers", text: `Up to ${MAX_PASSENGERS} passengers travelling together.`, type: "return_transfer" },
  { icon: UserRound, name: "Chauffeur hire", text: "Vehicle and driver by the hour.", type: "chauffeur" },
  { icon: Sparkles, name: "Special occasions", text: "Weddings, race days and big birthdays.", type: "chauffeur" },
  { icon: Briefcase, name: "Business travel", text: "Meetings, site visits and client pickups.", type: "chauffeur" },
];

export default function Transfers() {
  return (
    <>
      <PageHero photo={photos.driver} alt="A driver at the wheel as city lights blur past" title="Travel in Comfort. Arrive with Confidence." text="Professional private transfers and chauffeur services, tailored around your journey.">
        <Link href="/airport-transfers/book" className={buttonClass("gold")}>Book Your Journey</Link>
        <a href={site.phone.href} className={buttonClass("light")}>Call {site.phone.display}</a>
      </PageHero>

      <Container className="py-20 sm:py-28">
        <h2 className="display text-[clamp(2.25rem,5vw,3.75rem)] text-navy-900">Where can we take you?</h2>
        <ul className="mt-10 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {services.map(({ icon: Icon, name, text, type }) => (
            <li key={name} className="bg-white">
              <Link href={`/airport-transfers/book?type=${type}`} className="flex h-full gap-4 p-6 transition-colors hover:bg-gold-soft/35 sm:block sm:p-7">
                <Icon aria-hidden className="size-7 shrink-0 text-gold-deep" strokeWidth={1.5} />
                <span className="block sm:mt-6">
                  <span className="title block text-[1.375rem] text-navy-900">{name}</span>
                  <span className="mt-1 block text-muted">{text}</span>
                </span>
              </Link>
            </li>
          ))}
          <li className="bg-navy-900 text-white max-sm:hidden">
            <Link href="/contact" className="on-dark flex h-full flex-col justify-end p-7 hover:bg-navy-800">
              <span className="title text-[1.375rem]">Something else?</span>
              <span className="mt-1 text-white/80">Ask, and we’ll say if we can do it.</span>
            </Link>
          </li>
        </ul>
      </Container>

      <section className="on-dark bg-navy-900 text-white">
        <Container className="grid items-center gap-12 py-20 sm:py-28 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
          <figure>
            <div className="relative aspect-[16/10] overflow-hidden rounded-lg">
              <Photo src={photos.tourneo} alt="A black Ford Tourneo Custom parked at night" sizes="(min-width: 1024px) 44rem, 100vw" />
            </div>
            <figcaption className="mt-3 text-[0.9375rem] text-white/70">Stock photo of a similar Ford Tourneo, shown for illustration{isDemo ? " until the real vehicle is photographed" : ""}.</figcaption>
          </figure>
          <div>
            <h2 className="display text-[clamp(2.25rem,4.5vw,3.25rem)]">Room for everyone, and their cases</h2>
            <p className="mt-5 text-lg text-white/80">A 9-seat Ford Tourneo means one vehicle for the whole family, the golf trip or the wedding party.</p>
            <ul className="mt-8 grid gap-5">
              {[
                [Users, `Up to ${MAX_PASSENGERS} passengers, plus your driver`],
                [Luggage, "Tell us about luggage when you book, so nothing is left on the kerb"],
                [UserRound, "Child seats on request"],
              ].map(([Icon, text]) => {
                const I = Icon as typeof Users;
                return <li key={text as string} className="flex gap-4"><I aria-hidden className="mt-0.5 size-6 shrink-0 text-gold" strokeWidth={1.5} /> {text as string}</li>;
              })}
            </ul>
          </div>
        </Container>
      </section>

      <Container className="grid gap-14 py-20 sm:py-28 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="display mb-10 text-[clamp(2.25rem,4.5vw,3.25rem)] text-navy-900">Booked in a couple of minutes</h2>
          <Steps
            title="How booking works"
            steps={[
              ["Choose your journey", "Airport, return, chauffeur or anywhere else."],
              ["Pick a time that’s free", "Busy times can’t be selected, so there are no clashes."],
              ["Send your request", "Your time is held and you get a booking reference."],
              [`${site.owner} confirms`, "You hear back personally, with any questions settled before the day."],
            ]}
            cta={<Link href="/airport-transfers/book" className={buttonClass("navy")}>See dates and times</Link>}
          />
        </div>
        <div className="grid grid-cols-5 grid-rows-[3fr_2fr] gap-4 max-lg:aspect-[5/4]">
          <div className="relative col-span-5 overflow-hidden rounded-lg"><Photo src={photos.terminal} alt="A traveller waiting at the airport with a suitcase as a plane takes off" sizes="(min-width: 1024px) 36rem, 100vw" /></div>
          <div className="relative col-span-3 overflow-hidden rounded-lg"><Photo src={photos.apron} alt="An aircraft at its stand at sunrise" sizes="(min-width: 1024px) 22rem, 60vw" /></div>
          <div className="relative col-span-2 overflow-hidden rounded-lg"><Photo src={photos.departures} alt="A passenger reading the departures board" sizes="(min-width: 1024px) 15rem, 40vw" /></div>
        </div>
      </Container>
      <EnquiryBand title="An unusual journey in mind?" />
    </>
  );
}
