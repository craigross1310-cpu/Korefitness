import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="grain relative flex min-h-[80svh] items-center bg-ink pt-32 pb-24 text-cream">
      <div aria-hidden className="hairline-grid absolute inset-0 opacity-60" />
      <div className="container-x relative">
        <p className="eyebrow text-olive-light">Error 404</p>
        <h1 className="font-display text-display-lg mt-6">
          Wrong turn.
          <br />
          <span className="text-olive-light">Same standard.</span>
        </h1>
        <p className="mt-8 max-w-md text-lg text-cream/65">The page you were looking for doesn&apos;t exist or has moved.</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/" variant="light">
            Back to home
          </ButtonLink>
          <ButtonLink href="/apply" variant="outline-light">
            Apply for coaching
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
