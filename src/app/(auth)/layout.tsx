import Link from "next/link";
import { KoreLogo, InstagramIcon } from "@/components/brand/logo";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-charcoal text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <Link href="/" aria-label="KORE home" className="w-fit">
          <KoreLogo className="h-6 text-white" />
        </Link>
        <div className="relative z-10 max-w-md animate-fade-up">
          <p className="eyebrow text-white/50">Glasgow · Small group training</p>
          <p className="mt-5 font-display text-[44px] font-semibold uppercase leading-[0.98]">
            Strong
            <br />
            starts at
            <br />
            the core.
          </p>
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-white/60">
            Book coached classes, manage your membership and keep your training on track — all in one place.
          </p>
        </div>
        <a href="https://www.instagram.com/korefitnessglasgow/" target="_blank" rel="noreferrer" className="flex w-fit items-center gap-2 text-sm text-white/60 transition hover:text-white">
          <InstagramIcon className="size-4" /> @korefitnessglasgow
        </a>
        <KoreLogo className="pointer-events-none absolute -bottom-10 -right-24 h-56 text-white/[0.035]" title="" />
      </aside>

      {/* Form */}
      <main className="flex min-h-dvh flex-col px-5 py-8 sm:px-10">
        <Link href="/" aria-label="KORE home" className="mx-auto mb-10 mt-4 lg:hidden">
          <KoreLogo className="h-6" />
        </Link>
        <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center animate-fade-up">{children}</div>
        <p className="mt-10 text-center text-xs text-ash">© Kore Fitness &amp; Nutrition, Glasgow</p>
      </main>
    </div>
  );
}
