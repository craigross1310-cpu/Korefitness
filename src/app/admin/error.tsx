"use client";

import { Button } from "@/components/ui/button";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="mt-3 font-display text-2xl font-semibold uppercase">This page didn&apos;t load</h1>
      <p className="mt-3 text-mute">Nothing has been changed. Try again — if it keeps happening, note the reference below.</p>
      {error.digest && <p className="mt-2 font-mono text-xs text-ash">Ref: {error.digest}</p>}
      <Button className="mt-8" onClick={reset}>Try again</Button>
    </div>
  );
}
