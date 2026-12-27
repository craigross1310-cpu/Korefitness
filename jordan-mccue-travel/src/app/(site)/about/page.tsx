import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/sections";
import { buttonClass, Container, Photo } from "@/components/ui";
import { isDemo, site } from "@/lib/config";
import { photos } from "@/lib/photos";

export const metadata: Metadata = { title: "About Us", description: "One business for holidays, airport transfers and chauffeur hire." };

export default function About() {
  return (
    <>
      <PageHero photo={photos.lake} alt="A wooden boat heading towards mountains across a still lake" title="One person, the whole journey" text={`${site.owner} looks after the holiday and the drive to the airport, so there’s only one number to ring.`} />

      <Container className="grid gap-14 py-20 sm:py-28 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
        <div className="grid content-start gap-6 text-lg">
          <h2 className="display text-[clamp(2.25rem,4.5vw,3.25rem)] text-navy-900">Travel arranged by someone you can talk to</h2>
          <p>Booking a trip often means one website for the flights, another for the hotel and a third for the taxi. If something changes, you’re the one passing messages between them.</p>
          <p>This business works differently. You explain what you want once. The person who reads it is the person who arranges it, and if you need a lift to the airport, that’s sorted in the same conversation.</p>
          <p>It suits people who would rather have a few well-chosen options than four hundred search results: families, couples, groups of friends, and anyone travelling for work.</p>
          {isDemo && (
            <aside className="mt-2 rounded-md border border-dashed border-gold-deep/60 p-5 text-base">
              <p className="font-semibold text-navy-900">Space for {site.owner}’s own story</p>
              <p className="mt-1 text-muted">A photo, how the business began, and any memberships or licences go here. They’re left blank on purpose, so nothing on this demo claims something that isn’t confirmed.</p>
            </aside>
          )}
        </div>
        <div className="relative min-h-80 overflow-hidden rounded-lg"><Photo src={photos.porto} alt="Riverside houses and boats in Porto" sizes="(min-width: 1024px) 30rem, 100vw" /></div>
      </Container>

      <section className="bg-white">
        <Container className="py-20 sm:py-28">
          <h2 className="display text-[clamp(2.25rem,5vw,3.75rem)] text-navy-900">What you can expect</h2>
          <div className="mt-10 grid gap-10 md:grid-cols-3">
            {[
              ["Straight answers", "If a hotel isn’t right for you or a pickup time is too tight, you’ll be told."],
              ["Clear costs", "You’ll know the price, and what it covers, before you agree to anything."],
              ["No chasing", "One point of contact who already knows your booking when you ring."],
            ].map(([name, text]) => (
              <div key={name} className="border-t-2 border-gold pt-5">
                <h3 className="title text-2xl text-navy-900">{name}</h3>
                <p className="mt-2 text-muted">{text}</p>
              </div>
            ))}
          </div>
          <div className="mt-14 flex flex-wrap gap-3">
            <Link href="/holidays/plan" className={buttonClass("navy")}>Plan Your Holiday</Link>
            <Link href="/airport-transfers/book" className={buttonClass("outline")}>Book Your Journey</Link>
          </div>
        </Container>
      </section>
    </>
  );
}
