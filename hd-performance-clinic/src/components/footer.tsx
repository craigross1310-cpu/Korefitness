import Link from "next/link";
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { mapsLink, nav, partner, site } from "@/content/site";
import { services } from "@/content/services";
import { InstagramIcon, Logo, Tbc } from "./ui";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="grain relative overflow-hidden bg-ink text-white">
      <div className="container-x relative z-10 pt-20 pb-10 lg:pt-28">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo height={112} />
            <p className="mt-8 max-w-xs text-sm leading-relaxed text-white/60">
              {site.bio[0]}. {site.bio[1]}.
            </p>
            <a
              href={site.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-8 inline-flex items-center gap-3 rounded-full border border-white/15 px-5 py-3 text-sm transition-colors hover:border-white"
            >
              <InstagramIcon className="size-4" />
              @{site.instagram.handle}
              <ArrowUpRight className="size-4 text-white/50 transition-transform group-hover:rotate-45" aria-hidden />
            </a>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h2 className="eyebrow text-white/40">Explore</h2>
              <ul className="mt-6 space-y-3 text-sm">
                {nav.map((n) => (
                  <li key={n.href}>
                    <Link href={n.href} className="text-white/75 transition-colors hover:text-white">
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="eyebrow text-white/40">Treatments</h2>
              <ul className="mt-6 space-y-3 text-sm">
                {services.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/treatments#${s.slug}`} className="text-white/75 transition-colors hover:text-white">
                      {s.name}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/blood-testing" className="text-white/75 transition-colors hover:text-white">
                    Advanced TRT XL Blood Test
                  </Link>
                </li>
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <h2 className="eyebrow text-white/40">Visit</h2>
              <ul className="mt-6 space-y-4 text-sm text-white/75">
                <li>
                  <a href={mapsLink} target="_blank" rel="noopener noreferrer" className="flex gap-3 hover:text-white">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-white/40" aria-hidden />
                    <span>
                      {site.address.line1}
                      <br />
                      {site.address.city} {site.address.postcode}
                    </span>
                  </a>
                </li>
                <li className="flex gap-3">
                  <Phone className="mt-0.5 size-4 shrink-0 text-white/40" aria-hidden />
                  {site.phone ?? <Tbc>Phone</Tbc>}
                </li>
                <li className="flex gap-3">
                  <Mail className="mt-0.5 size-4 shrink-0 text-white/40" aria-hidden />
                  {site.email ?? <Tbc>Email</Tbc>}
                </li>
                <li className="flex gap-3">
                  <Clock className="mt-0.5 size-4 shrink-0 text-white/40" aria-hidden />
                  {site.openingHours ? "See contact page" : <Tbc>Opening hours</Tbc>}
                </li>
              </ul>
            </div>
          </nav>
        </div>

        <div className="mt-20 overflow-hidden border-t border-white/10 pt-10" aria-hidden>
          <p className="display text-outline-white text-[15.5vw] leading-[0.8] whitespace-nowrap opacity-30 2xl:text-[14rem]">
            HD Performance
          </p>
        </div>

        <div className="mt-10 flex flex-col gap-4 text-xs text-white/40 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {site.name}. Proud partner of {partner.fullName}, {partner.location}.
          </p>
          {site.isDemo && (
            <p className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-tbc" aria-hidden />
              Website concept prepared for {site.name}. Items marked TBC await confirmation.
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
