import Image from "next/image";
import type { Photo as PhotoData } from "@/content/site";
import { cn } from "@/lib/cn";

type Grade = "mono" | "mono-bright" | "muted" | "warm" | "none";

const grades: Record<Grade, string> = {
  mono: "grade-mono",
  "mono-bright": "grade-mono-bright",
  muted: "grade-muted",
  warm: "grade-warm",
  none: "",
};

/** Set NEXT_PUBLIC_SHOW_PLACEHOLDERS=1 to label every stand-in photo on the site. */
const showLabels = process.env.NEXT_PUBLIC_SHOW_PLACEHOLDERS === "1";

type Props = {
  photo: PhotoData;
  sizes: string;
  className?: string;
  imgClassName?: string;
  grade?: Grade;
  /** For the main above-the-fold image only. */
  priority?: boolean;
};

/** A cover-fitted, graded photo filling its (relatively positioned) parent. */
export function Photo({ photo, sizes, className, imgClassName, grade = "warm", priority }: Props) {
  return (
    <div className={cn("absolute inset-0 overflow-hidden", className)}>
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes={sizes}
        quality={priority ? 85 : 75}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        className={cn("object-cover", grades[grade], imgClassName)}
        style={{ objectPosition: photo.position ?? "50% 50%" }}
      />
      {showLabels && photo.placeholder ? (
        <span className="absolute top-3 left-3 z-10 rounded-full bg-ink/80 px-2.5 py-1 text-[0.6rem] font-semibold tracking-[0.18em] text-cream uppercase">
          Placeholder photo
        </span>
      ) : null}
    </div>
  );
}
