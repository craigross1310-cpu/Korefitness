import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "light" | "dark" | "outline-light" | "outline-dark";
type Size = "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "bg-olive text-cream hover:bg-olive-deep focus-visible:outline-olive-light [--btn-icon-bg:var(--color-cream)] [--btn-icon-fg:var(--color-olive)]",
  light:
    "bg-cream text-ink hover:bg-white [--btn-icon-bg:var(--color-ink)] [--btn-icon-fg:var(--color-cream)]",
  dark:
    "bg-ink text-cream hover:bg-graphite [--btn-icon-bg:var(--color-cream)] [--btn-icon-fg:var(--color-ink)]",
  "outline-light":
    "border border-cream/25 text-cream hover:border-cream/60 hover:bg-cream/5 [--btn-icon-bg:var(--color-cream)] [--btn-icon-fg:var(--color-ink)]",
  "outline-dark":
    "border border-ink/20 text-ink hover:border-ink/60 hover:bg-ink/[0.03] [--btn-icon-bg:var(--color-ink)] [--btn-icon-fg:var(--color-cream)]",
};

const sizes: Record<Size, string> = {
  md: "h-12 pl-5 pr-1.5 text-[0.72rem] gap-4",
  lg: "h-14 pl-6 pr-2 text-[0.78rem] gap-5",
};

type Props = {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  /** Name reported to analytics when clicked. */
  track?: string;
  trackLocation?: string;
  external?: boolean;
  "aria-label"?: string;
};

/** Pill button with a circular arrow that nudges on hover. */
export function ButtonLink({
  href,
  children,
  variant = "primary",
  size = "md",
  className,
  track,
  trackLocation,
  external,
  ...rest
}: Props) {
  const Icon = external ? ArrowUpRight : ArrowRight;
  const classes = cn(
    "group/btn relative inline-flex shrink-0 items-center justify-between rounded-full font-semibold uppercase tracking-[0.16em] whitespace-nowrap transition-[background-color,border-color,color] duration-300",
    variants[variant],
    sizes[size],
    className,
  );
  const inner = (
    <>
      <span>{children}</span>
      <span
        aria-hidden
        className={cn(
          "grid place-items-center overflow-hidden rounded-full bg-(--btn-icon-bg) text-(--btn-icon-fg)",
          size === "lg" ? "size-10" : "size-9",
        )}
      >
        <span className="relative block size-4">
          <Icon className="absolute inset-0 size-4 transition-transform duration-500 ease-out-expo group-hover/btn:translate-x-6" strokeWidth={2} />
          <Icon className="absolute inset-0 size-4 -translate-x-6 transition-transform duration-500 ease-out-expo group-hover/btn:translate-x-0" strokeWidth={2} />
        </span>
      </span>
    </>
  );

  const data = { "data-track": track, "data-track-location": trackLocation };

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes} {...data} {...rest}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} {...data} {...rest}>
      {inner}
    </Link>
  );
}

/** Understated text link with an animated underline and arrow. */
export function TextLink({
  href,
  children,
  className,
  external,
  track,
  trackLocation,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  external?: boolean;
  track?: string;
  trackLocation?: string;
}) {
  const Icon = external ? ArrowUpRight : ArrowRight;
  const props = external ? { target: "_blank", rel: "noopener noreferrer" } : {};
  const Comp = external ? "a" : Link;
  return (
    <Comp
      href={href}
      className={cn("group/link inline-flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.18em]", className)}
      data-track={track}
      data-track-location={trackLocation}
      {...props}
    >
      <span className="link-underline pb-0.5">{children}</span>
      <Icon className="size-3.5 transition-transform duration-500 ease-out-expo group-hover/link:translate-x-1" aria-hidden />
    </Comp>
  );
}
