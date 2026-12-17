import { cn } from "@/lib/cn";

/**
 * Neutral artwork shown until real client photos are supplied. The figure is
 * identical in "before" and "after" so it never implies a result.
 */
export function PlaceholderFigure({
  stage,
  className,
  showCaption = true,
}: {
  stage: "before" | "after";
  className?: string;
  showCaption?: boolean;
}) {
  const after = stage === "after";
  return (
    <div
      role="img"
      aria-label={`Placeholder for a client's ${stage} photo`}
      className={cn(
        "absolute inset-0 overflow-hidden",
        after ? "bg-gradient-to-b from-[#2a2c1f] to-[#161711]" : "bg-gradient-to-b from-graphite to-coal",
        className,
      )}
    >
      <div aria-hidden className="hairline-grid absolute inset-0" />
      <div
        aria-hidden
        className={cn(
          "absolute inset-x-0 top-[12%] mx-auto aspect-square w-[70%] rounded-full blur-3xl",
          after ? "bg-olive-light/10" : "bg-cream/[0.05]",
        )}
      />
      <svg
        aria-hidden
        viewBox="0 0 200 400"
        className="absolute inset-x-0 bottom-[7%] mx-auto h-[78%] w-auto"
        fill="none"
      >
        <circle cx="100" cy="48" r="26" className={after ? "fill-olive-light/10 stroke-olive-light/35" : "fill-cream/[0.05] stroke-cream/25"} strokeWidth="1" />
        <path
          d="M88 76 Q100 82 112 76 L114 88 Q140 92 150 104 Q158 114 160 140 L166 210 Q168 222 160 224 Q153 225 152 212 L144 146 L140 140 L138 206 Q138 214 140 222 L136 300 L132 380 Q131 390 122 390 Q113 390 113 380 L108 300 L102 240 L98 240 L92 300 L87 380 Q87 390 78 390 Q69 390 68 380 L64 300 L60 222 Q62 214 62 206 L60 140 L56 146 L48 212 Q47 225 40 224 Q32 222 34 210 L40 140 Q42 114 50 104 Q60 92 86 88 Z"
          className={after ? "fill-olive-light/10 stroke-olive-light/35" : "fill-cream/[0.05] stroke-cream/25"}
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <line x1="20" x2="180" y1="150" y2="150" className="stroke-cream/10" strokeDasharray="3 5" />
        <line x1="20" x2="180" y1="250" y2="250" className="stroke-cream/10" strokeDasharray="3 5" />
      </svg>
      {showCaption ? (
        <p className="absolute inset-x-0 bottom-3 text-center text-[0.58rem] font-semibold tracking-[0.2em] text-cream/35 uppercase">
          Client photo pending
        </p>
      ) : null}
    </div>
  );
}
