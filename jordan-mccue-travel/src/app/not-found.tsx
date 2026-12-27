import Link from "next/link";
import { buttonClass, Container } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="on-dark grid min-h-dvh place-items-center bg-navy-900 text-white">
      <Container className="max-w-2xl py-20">
        <h1 className="display text-6xl">Wrong turning</h1>
        <p className="mb-8 mt-4 text-lg text-white/80">That page doesn’t exist, or it has moved.</p>
        <Link href="/" className={buttonClass("gold")}>Back to the homepage</Link>
      </Container>
    </main>
  );
}
