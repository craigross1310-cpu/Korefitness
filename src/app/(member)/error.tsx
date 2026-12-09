"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MemberError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="mt-3 font-display text-2xl font-semibold uppercase">We hit a snag</h1>
      <p className="mt-3 text-mute">This page couldn&apos;t load. Check your connection and try again.</p>
      <Button className="mt-8" onClick={reset}><RotateCcw className="size-4" /> Try again</Button>
    </div>
  );
}
