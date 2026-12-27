import { Mail, Phone } from "lucide-react";
import Link from "next/link";
import { isDemo, site } from "@/lib/config";
import { Container } from "../ui";
import { Logo } from "./logo";

export function Footer() {
  const column = "grid content-start gap-1";
  const link = "w-fit py-1 text-white/80 hover:text-white hover:underline underline-offset-4";
  return (
    <footer className="on-dark bg-navy-950 text-white">
      <Container className="grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.2fr]">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs text-white/75">Holidays, airport transfers and chauffeur hire from {site.area}, looked after by one person.</p>
        </div>
        <nav aria-label="Services" className={column}>
          <h2 className="mb-1 font-semibold text-gold">Services</h2>
          <Link className={link} href="/holidays">Holidays</Link>
          <Link className={link} href="/holidays/plan">Plan a holiday</Link>
          <Link className={link} href="/airport-transfers">Airport transfers</Link>
          <Link className={link} href="/airport-transfers/book">Book a transfer</Link>
        </nav>
        <nav aria-label="Company" className={column}>
          <h2 className="mb-1 font-semibold text-gold">Company</h2>
          <Link className={link} href="/about">About us</Link>
          <Link className={link} href="/contact">Contact</Link>
          <Link className={link} href="/privacy">Privacy</Link>
        </nav>
        <div className={column}>
          <h2 className="mb-1 font-semibold text-gold">Get in touch</h2>
          <a className={`${link} inline-flex items-center gap-2`} href={site.phone.href}><Phone aria-hidden className="size-4" /> {site.phone.display}</a>
          <a className={`${link} inline-flex items-center gap-2`} href={`mailto:${site.email}`}><Mail aria-hidden className="size-4" /> {site.email}</a>
          <p className="mt-2 flex gap-5">
            {site.social.map((s) => <a key={s.name} className={link} href={s.href} target="_blank" rel="noreferrer">{s.name}</a>)}
          </p>
        </div>
      </Container>
      <div className="border-t border-white/12">
        <Container className="flex flex-wrap justify-between gap-x-8 gap-y-2 py-5 text-[0.9375rem] text-white/65">
          <p>© {new Date().getFullYear()} {site.fullName}</p>
          {isDemo && <p>Placeholder branding and contact details. Company and licensing details go here before launch.</p>}
        </Container>
      </div>
    </footer>
  );
}
