import { ButtonLink } from "@/components/button";

export default function NotFound() {
  return (
    <section className="flex min-h-[80svh] flex-col items-center justify-center px-6 pt-24 text-center">
      <p className="eyebrow text-champagne">404</p>
      <h1 className="display mt-6 text-4xl md:text-6xl">
        Off the <span className="serif-accent normal-case">carriage</span>
      </h1>
      <p className="mt-6 max-w-md text-ivory/60">That page doesn&apos;t exist. Let&apos;s get you back to the studio.</p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <ButtonLink href="/">Back home</ButtonLink>
        <ButtonLink href="/timetable" variant="outline">Timetable</ButtonLink>
      </div>
    </section>
  );
}
