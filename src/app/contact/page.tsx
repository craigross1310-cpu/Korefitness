import type { Metadata } from "next";
import { getGymSettings, addressLines, mapsLink } from "@/lib/data/public";
import { InstagramIcon } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { ContactLinks } from "@/components/member/contact-card";
import { DEFAULT_INSTAGRAM, OpeningHours, PublicPage } from "@/components/site/public-page";

export const metadata: Metadata = { title: "Contact", description: "Contact Kore Fitness & Nutrition, Glasgow: WhatsApp, email, address and opening hours." };

export default async function ContactPage() {
  const settings = await getGymSettings();
  const ig = settings?.instagram_url ?? DEFAULT_INSTAGRAM;
  const maps = mapsLink(settings);
  const address = addressLines(settings);
  return (
    <PublicPage eyebrow="Contact" title={<>Come and<br />train with us.</>} intro="Questions about memberships, drop-ins or your first session? Message us and we'll get back to you.">
      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1.2fr_1fr]">
        <section className="rounded-3xl bg-white p-6 ring-1 ring-line shadow-soft sm:p-8">
          <p className="eyebrow">Get in touch</p>
          <h2 className="mt-2 font-display text-2xl font-semibold uppercase">Talk to us</h2>
          <ContactLinks settings={settings} className="mt-4" />
        </section>
        <div className="grid gap-6">
          <section className="flex flex-col justify-between rounded-3xl bg-bone/70 p-6 ring-1 ring-line sm:p-8">
            <div>
              <p className="eyebrow">Find us</p>
              <h2 className="mt-2 font-display text-2xl font-semibold uppercase">{settings?.city || "Glasgow"}</h2>
              {address.length ? (
                <address className="mt-4 not-italic leading-relaxed text-graphite">{address.map((l) => <span key={l} className="block">{l}</span>)}</address>
              ) : (
                <p className="mt-4 text-mute">Our address will be published here soon. Message us on Instagram for directions.</p>
              )}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              {maps && <ButtonLink href={maps} target="_blank" rel="noreferrer">Get directions</ButtonLink>}
              <ButtonLink href={ig} target="_blank" rel="noreferrer" variant="secondary"><InstagramIcon className="size-4" /> Instagram</ButtonLink>
            </div>
          </section>
          {settings?.opening_hours && (
            <section className="rounded-3xl bg-charcoal p-6 text-white sm:p-8">
              <p className="eyebrow text-white/45">Opening hours</p>
              <div className="mt-5"><OpeningHours text={settings.opening_hours} dark /></div>
            </section>
          )}
        </div>
      </div>
    </PublicPage>
  );
}
