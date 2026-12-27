import type { Metadata } from "next";
import Link from "next/link";
import { Destination, EnquiryBand, PageHero, Steps } from "@/components/site/sections";
import { buttonClass, Container, Photo } from "@/components/ui";
import { site } from "@/lib/config";
import { destinations, photos } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Holidays",
  description: "Holidays planned around your dates, your budget and the way you like to travel.",
};

const kinds = [
  ["Beach and all-inclusive", "Everything paid for before you pack."],
  ["City breaks", "Two or three nights, well placed for walking."],
  ["Families", "Room layouts, kids’ clubs and flight times that work with small children."],
  ["Couples and honeymoons", "Quieter hotels and better views."],
  ["Cruises", "Ship, cabin and the days in port."],
  ["Adventure and longer trips", "Several stops, joined up properly."],
];

export default function Holidays() {
  return (
    <>
      <PageHero photo={photos.cinqueTerre} position="object-[50%_38%]" alt="Colourful houses above the sea in the Cinque Terre" title="Holidays planned around you" text="Tell us where, when and roughly how much. You’ll get ideas that fit, from someone you can ring.">
        <Link href="/holidays/plan" className={buttonClass("gold")}>Plan Your Holiday</Link>
      </PageHero>

      <Container className="py-20 sm:py-28">
        <h2 className="display text-[clamp(2.25rem,5vw,3.75rem)] text-navy-900">Where could you go?</h2>
        <p className="mt-4 max-w-2xl text-lg text-muted">A few favourites to get you thinking. Choose one to start an enquiry, or ask for somewhere that isn’t here.</p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((d) => <Destination key={d.name} place={d} className="reveal min-h-96" sizes="(min-width: 1024px) 25rem, (min-width: 640px) 50vw, 100vw" />)}
        </div>
      </Container>

      <section className="bg-white">
        <Container className="py-20 sm:py-28">
          <h2 className="display text-[clamp(2.25rem,5vw,3.75rem)] text-navy-900">The kind of trip you want</h2>
          <ul className="mt-10 grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
            {kinds.map(([name, text]) => (
              <li key={name} className="border-t border-line py-6">
                <p className="title text-[1.375rem] text-navy-900">{name}</p>
                <p className="mt-1 text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <Container className="grid items-center gap-14 py-20 sm:py-28 lg:grid-cols-2 lg:gap-20">
        <div className="relative aspect-[4/5] overflow-hidden rounded-lg max-lg:aspect-[4/3]">
          <Photo src={photos.lake} alt="The bow of a wooden boat on a mountain lake" sizes="(min-width: 1024px) 36rem, 100vw" />
        </div>
        <div>
          <h2 className="display text-[clamp(2.25rem,4.5vw,3.25rem)] text-navy-900">A few questions first, so the conversation counts</h2>
          <p className="mb-10 mt-5 text-lg text-muted">It takes about three minutes, and there’s nothing to pay.</p>
          <Steps
            title="What we’ll ask"
            steps={[
              ["Where and when", "Name a place or ask for ideas, then give your dates and how far they can move."],
              ["Who’s coming, and what you like", "Travellers, rooms, board basis and the style of trip."],
              ["Your total budget", `A range for the whole trip, so ${site.owner} only suggests what fits.`],
              ["How to reach you", "Check everything on one page, then send it."],
            ]}
            cta={<Link href="/holidays/plan" className={buttonClass("navy")}>Start your enquiry</Link>}
          />
        </div>
      </Container>
      <EnquiryBand title="Prefer to talk it through?" />
    </>
  );
}
