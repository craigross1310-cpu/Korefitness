import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { booking, fullAddress, maps, nav, studio } from "@/data/studio";
import { Wordmark } from "./wordmark";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-ink pb-28 text-ivory lg:pb-10">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <div className="grid gap-14 border-t border-ivory/10 pt-16 md:grid-cols-12 md:pt-24">
          <div className="md:col-span-5">
            <p className="eyebrow text-champagne">Glasgow&apos;s home of Lagree</p>
            <p className="mt-6 max-w-md text-[2rem] leading-[1.1] md:text-[2.6rem]">
              Slow movement. <span className="serif-accent text-glow">Serious</span> strength.
            </p>
            <a
              href={booking.schedule}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-10 inline-flex items-center gap-3 border-b border-ivory/30 pb-2 eyebrow transition-colors hover:border-champagne hover:text-glow"
            >
              Reserve your Megaformer
              <ArrowUpRight aria-hidden strokeWidth={1.25} className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>

          <nav aria-label="Footer" className="md:col-span-2 md:col-start-7">
            <p className="eyebrow text-ivory/40">Explore</p>
            <ul className="mt-6 space-y-3">
              <li><Link className="link-underline text-ivory/80 hover:text-ivory" href="/">Home</Link></li>
              {nav.map((n) => (
                <li key={n.href}>
                  <Link className="link-underline text-ivory/80 hover:text-ivory" href={n.href}>{n.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-2">
            <p className="eyebrow text-ivory/40">Book</p>
            <ul className="mt-6 space-y-3 text-ivory/80">
              <li><a className="link-underline hover:text-ivory" href={booking.schedule} target="_blank" rel="noopener noreferrer">Live schedule</a></li>
              <li><a className="link-underline hover:text-ivory" href={booking.pricing} target="_blank" rel="noopener noreferrer">Memberships &amp; packs</a></li>
              <li><a className="link-underline hover:text-ivory" href={booking.pricing} target="_blank" rel="noopener noreferrer">Gift cards</a></li>
              <li><a className="link-underline hover:text-ivory" href={booking.studioPage} target="_blank" rel="noopener noreferrer">Client login</a></li>
            </ul>
          </div>

          <address className="not-italic md:col-span-2">
            <p className="eyebrow text-ivory/40">Visit</p>
            <p className="mt-6 leading-relaxed text-ivory/80">
              {studio.address.line1}
              <br />
              {studio.address.locality}, {studio.address.city}
              <br />
              {studio.address.postcode}
            </p>
            <a className="mt-4 inline-block link-underline text-ivory/80 hover:text-ivory" href={maps.directions} target="_blank" rel="noopener noreferrer">
              Get directions
            </a>
            <p className="mt-6 space-y-2">
              <a className="block link-underline w-fit text-ivory/80 hover:text-ivory" href={`mailto:${studio.email}`}>{studio.email}</a>
              <a className="block link-underline w-fit text-ivory/80 hover:text-ivory" href={studio.instagramUrl} target="_blank" rel="noopener noreferrer">{studio.instagramHandle}</a>
            </p>
          </address>
        </div>

        <div className="mt-24 flex justify-center text-ivory/[0.07] select-none" aria-hidden>
          <Wordmark className="text-[15vw] leading-none md:text-[11vw]" />
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-ivory/10 pt-6 text-xs text-ivory/40 md:flex-row md:justify-between">
          <p>© {new Date().getFullYear()} {studio.name}. {fullAddress}.</p>
          <p>Bookings and payments are handled securely by {booking.provider}.</p>
        </div>
      </div>
    </footer>
  );
}
