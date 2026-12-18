import { ButtonLink, Page, Swoosh } from "@/components/ui";

export default function NotFound() {
  return (
    <Page>
      <section className="grain relative flex min-h-[90svh] items-center overflow-hidden bg-ink text-white">
        <Swoosh className="pointer-events-none absolute -right-40 -bottom-60 w-[50rem] text-white/[0.05]" />
        <div className="container-x relative z-10 pt-32 pb-20">
          <p className="eyebrow text-white/50">Error 404</p>
          <h1 className="display mt-6 text-[clamp(5rem,16vw,14rem)]">
            Off the <span className="text-outline-white">mat.</span>
          </h1>
          <p className="mt-6 max-w-md text-lg text-white/70">This page doesn&rsquo;t exist. Let&rsquo;s get you back on track.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/" variant="light">Back to home</ButtonLink>
            <ButtonLink href="/contact" variant="outline-light">Contact the clinic</ButtonLink>
          </div>
        </div>
      </section>
    </Page>
  );
}
