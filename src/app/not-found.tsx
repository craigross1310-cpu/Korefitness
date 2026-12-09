import { KoreLogo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center bg-charcoal px-6 text-center text-white">
      <div>
        <KoreLogo className="mx-auto h-6 text-white/80" />
        <p className="mt-12 font-display text-7xl font-semibold">404</p>
        <p className="mt-3 text-white/60">That page doesn&apos;t exist — or it&apos;s moved.</p>
        <ButtonLink href="/" variant="inverse" className="mt-8">Back to KORE</ButtonLink>
      </div>
    </div>
  );
}
