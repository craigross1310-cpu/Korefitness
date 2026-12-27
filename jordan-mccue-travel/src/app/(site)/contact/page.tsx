import { Clock, Mail, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/booking/contact-form";
import { Container } from "@/components/ui";
import { site } from "@/lib/config";

export const metadata: Metadata = { title: "Contact", description: `Get in touch with ${site.fullName}.` };

export default function Contact() {
  const row = "flex items-center gap-4 border-t border-line py-5";
  return (
    <Container className="grid gap-14 py-14 sm:py-24 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
      <div>
        <h1 className="display text-[clamp(2.75rem,6vw,4.5rem)] text-navy-900">Talk to {site.owner}</h1>
        <p className="mt-5 max-w-md text-lg text-muted">For a question, a quote or a journey that doesn’t fit the usual boxes.</p>
        <ul className="mt-10">
          <li className={row}><Phone aria-hidden className="size-5 text-gold-deep" /><a href={site.phone.href} className="text-lg font-semibold text-navy-900 underline-offset-4 hover:underline">{site.phone.display}</a></li>
          <li className={row}><Mail aria-hidden className="size-5 text-gold-deep" /><a href={`mailto:${site.email}`} className="text-lg font-semibold text-navy-900 underline-offset-4 hover:underline">{site.email}</a></li>
          <li className={row}><Clock aria-hidden className="size-5 text-gold-deep" /><span>{site.hours}</span></li>
        </ul>
        <div className="mt-6 border-t border-line pt-6 text-muted">
          <p>Already know what you need? These get you an answer faster:</p>
          <p className="mt-3 flex flex-wrap gap-x-6 gap-y-2 font-semibold text-navy-900">
            <Link className="underline decoration-gold decoration-2 underline-offset-4" href="/holidays/plan">Plan a holiday</Link>
            <Link className="underline decoration-gold decoration-2 underline-offset-4" href="/airport-transfers/book">Book a transfer</Link>
          </p>
        </div>
      </div>
      <ContactForm />
    </Container>
  );
}
