import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { getGymSettings, addressLines, mapsLink } from "@/lib/data/public";
import { getUser } from "@/lib/auth";
import { KoreLogo, InstagramIcon } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { ContactLinks } from "@/components/member/contact-card";
import { SiteFooter } from "@/components/site/site-footer";

export const metadata: Metadata = { title: "Contact & About" };

export default async function ContactPage() {
  const [settings, user] = await Promise.all([getGymSettings(), getUser()]);
  const ig = settings?.instagram_url ?? "https://www.instagram.com/korefitnessglasgow/";
  const maps = mapsLink(settings);
  const address = addressLines(settings);
  return (
    <>
      <div className="bg-charcoal text-white">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href={user ? "/dashboard" : "/"} className="flex items-center gap-2 text-sm text-white/65 hover:text-white">
            <ArrowLeft className="size-4" /> {user ? "Back to app" : "Home"}
          </Link>
          <a href={ig} target="_blank" rel="noreferrer" aria-label="Instagram" className="grid size-9 place-items-center rounded-full text-white/75 hover:bg-white/10 hover:text-white"><InstagramIcon className="size-[18px]" /></a>
        </div>
        <div className="mx-auto max-w-6xl px-5 pb-16 pt-8 sm:px-8 sm:pb-24">
          <KoreLogo className="h-10 text-white sm:h-14 animate-fade-up" />
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-white/65 animate-fade-up [animation-delay:80ms]">{settings?.about}</p>
        </div>
      </div>

      <main className="mx-auto grid max-w-6xl gap-6 px-5 py-12 sm:px-8 lg:grid-cols-[1.2fr_1fr]">
        <section className="rounded-3xl bg-white p-6 ring-1 ring-line shadow-soft sm:p-8">
          <p className="eyebrow">Contact</p>
          <h1 className="mt-2 font-display text-2xl font-semibold uppercase">Talk to KORE</h1>
          <ContactLinks settings={settings} className="mt-4" />
        </section>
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
      </main>
      <SiteFooter instagramUrl={ig} handle={settings?.instagram_handle ?? "korefitnessglasgow"} />
    </>
  );
}
