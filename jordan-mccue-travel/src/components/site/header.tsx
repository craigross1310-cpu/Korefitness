"use client";

import clsx from "clsx";
import { ArrowRight, Car, Menu, Palmtree, Phone, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { site } from "@/lib/config";
import { buttonClass, Container } from "../ui";
import { Logo } from "./logo";

const links = [
  { href: "/", label: "Home" },
  { href: "/holidays", label: "Holidays" },
  { href: "/airport-transfers", label: "Airport Transfers" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const path = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const book = useRef<HTMLDialogElement>(null);
  const isCurrent = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  // Close whichever panel is open once the visitor arrives somewhere new.
  useEffect(() => {
    menu.current?.close();
    book.current?.close();
  }, [path]);

  const openBook = () => {
    menu.current?.close();
    book.current?.showModal();
  };

  return (
    <header className="on-dark sticky top-0 z-40 bg-navy-900 text-white">
      <Container className="flex h-[4.5rem] items-center justify-between gap-3 sm:gap-6">
        <Link href="/" aria-label={`${site.fullName}, home`}><Logo /></Link>
        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isCurrent(l.href) ? "page" : undefined}
              className={clsx(
                "border-b py-1.5 font-medium transition-colors",
                isCurrent(l.href) ? "border-gold text-white" : "border-transparent text-white/80 hover:text-white",
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button type="button" onClick={openBook} className={buttonClass("gold", "max-xs:!px-4 !min-h-11")}>Book Now</button>
          <button type="button" onClick={() => menu.current?.showModal()} aria-label="Open menu" className="-mr-2 grid size-11 place-items-center rounded-md lg:hidden">
            <Menu className="size-6" />
          </button>
        </div>
      </Container>

      <dialog ref={menu} aria-label="Menu" className="on-dark m-0 h-dvh max-h-none w-full max-w-none bg-navy-900 text-white">
        <div className="flex min-h-full flex-col px-5 pb-8 sm:px-8">
          <div className="flex h-[4.5rem] items-center justify-between">
            <Logo />
            <button type="button" onClick={() => menu.current?.close()} aria-label="Close menu" className="-mr-2 grid size-11 place-items-center"><X className="size-6" /></button>
          </div>
          <nav aria-label="Mobile" className="mt-6 flex flex-col">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => menu.current?.close()} aria-current={isCurrent(l.href) ? "page" : undefined}
                className={clsx("title border-b border-white/12 py-4 text-[1.75rem]", isCurrent(l.href) && "text-gold")}>
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto grid gap-3 pt-10">
            <button type="button" onClick={openBook} className={buttonClass("gold")}>Book Now</button>
            <a href={site.phone.href} className={buttonClass("light")}><Phone className="size-4" /> Call {site.phone.display}</a>
          </div>
        </div>
      </dialog>

      <dialog
        ref={book}
        aria-labelledby="book-title"
        onClick={(e) => e.target === e.currentTarget && book.current?.close()}
        className="m-auto w-[min(40rem,calc(100%-2rem))] rounded-lg bg-paper text-ink"
      >
        <div className="p-6 sm:p-9">
          <div className="flex items-start justify-between gap-4">
            <h2 id="book-title" className="title text-[1.875rem] text-navy-900">What can we arrange for you?</h2>
            <button type="button" onClick={() => book.current?.close()} aria-label="Close" className="-mr-2 -mt-1 grid size-11 shrink-0 place-items-center text-navy-900"><X className="size-5" /></button>
          </div>
          <div className="mt-5 grid gap-3">
            {[
              { href: "/holidays/plan", icon: Palmtree, title: "A holiday", text: "Answer a few questions and get a personal reply. About three minutes." },
              { href: "/airport-transfers/book", icon: Car, title: "A transfer or chauffeur", text: "Pick a date and time and send your booking request. About two minutes." },
            ].map(({ href, icon: Icon, title, text }) => (
              <Link key={href} href={href} onClick={() => book.current?.close()} className="group flex items-center gap-4 rounded-md border border-line bg-white p-5 transition-colors hover:border-navy-900">
                <Icon aria-hidden className="size-7 shrink-0 text-gold-deep" strokeWidth={1.5} />
                <span className="grow">
                  <span className="title block text-xl text-navy-900">{title}</span>
                  <span className="mt-1 block text-[0.9375rem] leading-snug text-muted">{text}</span>
                </span>
                <ArrowRight aria-hidden className="size-5 shrink-0 text-navy-900 transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </div>
      </dialog>
    </header>
  );
}
