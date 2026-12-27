import Link from "next/link";
import type { ReactNode } from "react";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { Container } from "@/components/ui";
import { isDemo } from "@/lib/config";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only z-50 bg-white px-4 py-3 text-navy-900 focus:not-sr-only focus:fixed focus:left-2 focus:top-2">Skip to content</a>
      {isDemo && (
        <div className="on-dark bg-navy-950 text-[0.875rem] text-white/80">
          <Container className="flex items-center justify-between gap-4 py-1.5">
            <p>Demonstration site<span className="max-sm:hidden">. Nothing you send here reaches a real business.</span></p>
            <Link href="/admin" className="shrink-0 py-1 font-medium text-gold underline-offset-4 hover:underline">See the owner’s dashboard</Link>
          </Container>
        </div>
      )}
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
