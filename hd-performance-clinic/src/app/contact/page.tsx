import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowUpRight, Banknote, CalendarCheck, Clock, Mail, MapPin, Phone } from "lucide-react";
import { mapsEmbed, mapsLink, partner, site } from "@/content/site";
import { EnquiryForm } from "@/components/enquiry-form";
import { ButtonLink, Eyebrow, InstagramIcon, Page, Reveal, Swoosh, Tbc } from "@/components/ui";

export const metadata: Metadata = {
  title: "Contact & Booking",
  description: `Book a treatment or blood test at HD Performance Clinic, ${site.address.full}. Message on Instagram or send an enquiry.`,
};

export default function ContactPage() {
  return (
    <Page>
      {/* ============================================================ HERO */}
      <section className="grain relative overflow-hidden bg-ink text-white">
        <Swoosh className="pointer-events-none absolute -bottom-72 -left-60 w-[56rem] text-white/[0.04] animate-drift" />
        <div className="container-x relative z-10 pt-36 pb-20 lg:pt-44 lg:pb-24">
          <p className="eyebrow text-white/50 animate-rise">Contact &amp; booking</p>
          <h1 className="display mt-8 text-[clamp(4.5rem,13vw,12.5rem)] animate-rise" style={{ animationDelay: "120ms" }}>
            Let&rsquo;s talk.
          </h1>
          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-end">
            <p className="max-w-xl text-lg leading-relaxed text-white/70 animate-rise lg:col-span-7" style={{ animationDelay: "220ms" }}>
              The quickest way to book is a direct message on Instagram. Prefer a call back or an email? Send an
              enquiry below. Not sure what you need? Just ask and you&rsquo;ll be guided.
            </p>
            <div className="flex flex-wrap gap-3 animate-rise lg:col-span-5 lg:justify-end" style={{ animationDelay: "320ms" }}>
              <ButtonLink href={site.instagram.dmUrl} external variant="light">
                Book via Instagram DM
              </ButtonLink>
              <ButtonLink href="#enquiry" variant="outline-light" icon={false}>
                Send an enquiry
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================== FORM + INFO */}
      <section id="enquiry" className="bg-bone py-16 lg:py-24">
        <div className="container-x grid gap-6 lg:grid-cols-12">
          <aside className="space-y-6 lg:col-span-5">
            {/* Booking */}
            <Reveal className="rounded-[2rem] bg-ink p-8 text-white lg:p-10">
              <div className="flex items-center gap-3">
                <CalendarCheck className="size-5 text-white/60" aria-hidden />
                <h2 className="eyebrow text-white/60">How to book</h2>
              </div>
              <p className="display mt-6 text-5xl">Book now via DM</p>
              <p className="mt-3 text-sm leading-relaxed text-white/60">
                Bookings are currently taken by direct message on Instagram.
              </p>
              <a
                href={site.instagram.dmUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-8 flex items-center justify-between gap-4 rounded-2xl bg-white/[0.06] p-4 transition-colors hover:bg-white/[0.12]"
              >
                <span className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-full bg-white text-ink">
                    <InstagramIcon className="size-5" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">@{site.instagram.handle}</span>
                    <span className="block text-xs text-white/50">Opens Instagram messages</span>
                  </span>
                </span>
                <ArrowUpRight className="size-5 text-white/50 transition-transform group-hover:rotate-45" aria-hidden />
              </a>
              <div className="mt-4 rounded-2xl border border-dashed border-white/15 p-4 text-sm text-white/70">
                {site.bookingUrl ? (
                  <a href={site.bookingUrl} className="underline">Book online</a>
                ) : (
                  <>
                    <span className="block text-white/50">Online booking system</span>
                    <span className="mt-2 block">
                      <Tbc>Connect booking link (e.g. Fresha / Setmore) in src/content/site.ts</Tbc>
                    </span>
                  </>
                )}
              </div>
            </Reveal>

            {/* Details */}
            <Reveal delay={80} className="rounded-[2rem] bg-paper p-8 lg:p-10">
              <h2 className="eyebrow text-smoke">Contact details</h2>
              <ul className="mt-6 divide-y divide-ink/10">
                <Detail icon={<MapPin className="size-4" aria-hidden />} label="Clinic address">
                  <a href={mapsLink} target="_blank" rel="noopener noreferrer" className="hover:underline">
                    {site.address.full}
                  </a>
                  <span className="mt-1 block text-xs text-smoke">{site.address.note}</span>
                </Detail>
                <Detail icon={<Phone className="size-4" aria-hidden />} label="Telephone">
                  {site.phone ? <a href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a> : <Tbc>Telephone number</Tbc>}
                </Detail>
                <Detail icon={<Mail className="size-4" aria-hidden />} label="Email">
                  {site.email ? <a href={`mailto:${site.email}`}>{site.email}</a> : <Tbc>Email address</Tbc>}
                </Detail>
                <Detail icon={<InstagramIcon className="size-4" />} label="Instagram">
                  <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                    @{site.instagram.handle}
                  </a>
                </Detail>
                <Detail icon={<Banknote className="size-4" aria-hidden />} label="Payment">
                  {site.payment}
                  {!site.paymentConfirmed && (
                    <span className="mt-1.5 block">
                      <Tbc>Confirm payment policy</Tbc>
                    </span>
                  )}
                </Detail>
              </ul>
            </Reveal>

            {/* Hours */}
            <Reveal delay={120} className="rounded-[2rem] bg-paper p-8 lg:p-10">
              <div className="flex items-center gap-3">
                <Clock className="size-4 text-smoke" aria-hidden />
                <h2 className="eyebrow text-smoke">Opening hours</h2>
              </div>
              {site.openingHours ? (
                <dl className="mt-6 space-y-2 text-sm">
                  {site.openingHours.map((h) => (
                    <div key={h.days} className="flex justify-between border-b border-ink/10 pb-2">
                      <dt>{h.days}</dt>
                      <dd className="font-semibold">{h.hours}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <div className="mt-6 space-y-3 text-sm">
                  <p className="text-smoke">Appointments are arranged by message.</p>
                  <Tbc>Opening hours</Tbc>
                </div>
              )}
            </Reveal>
          </aside>

          <div className="lg:col-span-7">
            <Reveal delay={60}>
              <Suspense fallback={<div className="min-h-[48rem] rounded-[2rem] bg-white" />}>
                <EnquiryForm />
              </Suspense>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============================================================= MAP */}
      <section id="visit" className="bg-ink text-white" aria-labelledby="visit-heading">
        <div className="grid lg:grid-cols-12">
          <div className="flex flex-col justify-center px-5 py-20 sm:px-8 lg:col-span-5 lg:px-12 lg:py-28">
            <Reveal>
              <Eyebrow className="text-white/50">Find us</Eyebrow>
            </Reveal>
            <Reveal delay={80}>
              <h2 id="visit-heading" className="display mt-6 text-6xl lg:text-7xl">
                {site.address.line1}
                <br />
                <span className="text-white/50">
                  {site.address.city} {site.address.postcode}
                </span>
              </h2>
            </Reveal>
            <Reveal delay={140} as="p" className="mt-6 max-w-sm text-sm leading-relaxed text-white/60">
              Our new Glasgow location. Partner offers are also available at {partner.fullName} in{" "}
              {partner.location}.
            </Reveal>
            <Reveal delay={200} className="mt-10">
              <ButtonLink href={mapsLink} external variant="light">
                Open in Google Maps
              </ButtonLink>
            </Reveal>
          </div>
          <div className="relative min-h-[26rem] lg:col-span-7 lg:min-h-[36rem]">
            <iframe
              title={`Map showing ${site.name}, ${site.address.full}`}
              src={mapsEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 h-full w-full border-0 [filter:grayscale(1)_invert(0.92)_contrast(0.9)]"
            />
          </div>
        </div>
      </section>
    </Page>
  );
}

function Detail({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-4 py-4 first:pt-0 last:pb-0">
      <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-ink text-white">{icon}</span>
      <div className="min-w-0 text-sm">
        <p className="text-xs font-semibold tracking-[0.18em] text-smoke uppercase">{label}</p>
        <div className="mt-1 font-medium text-ink">{children}</div>
      </div>
    </li>
  );
}
