import Link from "next/link";
import { ViewTransition, type CSSProperties, type ReactNode } from "react";
import {
  Activity,
  ArrowUpRight,
  CircleDot,
  Crown,
  Droplet,
  Hand,
  PersonStanding,
} from "lucide-react";
import { cn } from "@/lib/cn";
import type { IconName } from "@/content/services";

/* ---------------------------------------------------------------- Logo -- */

const LOGO_RATIO = 2901 / 2739;

export function Logo({
  tone = "white",
  height = 56,
  className,
  priority,
}: {
  tone?: "white" | "black";
  height?: number;
  className?: string;
  priority?: boolean;
}) {
  return (
    // An SVG is served as-is, so a plain <img> is the right element here.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={tone === "white" ? "/brand/hd-logo-white.svg" : "/brand/hd-logo-black.svg"}
      alt="HD Performance Clinic"
      width={Math.round(height * LOGO_RATIO)}
      height={height}
      className={cn("block h-auto select-none", className)}
      style={{ width: Math.round(height * LOGO_RATIO) }}
      fetchPriority={priority ? "high" : undefined}
      draggable={false}
    />
  );
}

/* ------------------------------------------------------------- Buttons -- */

type ButtonVariant = "light" | "dark" | "outline-light" | "outline-dark" | "blood" | "ghost-light";

const buttonStyles: Record<ButtonVariant, string> = {
  light: "bg-white text-ink hover:bg-bone",
  dark: "bg-ink text-white hover:bg-graphite",
  "outline-light": "border border-white/30 text-white hover:border-white hover:bg-white hover:text-ink",
  "outline-dark": "border border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-white",
  blood: "bg-blood text-white hover:bg-blood-deep",
  "ghost-light": "text-white/80 hover:text-white",
};

export function ButtonLink({
  href,
  children,
  variant = "dark",
  className,
  external,
  icon = true,
}: {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
  external?: boolean;
  icon?: boolean;
}) {
  const classes = cn(
    "group/btn relative inline-flex items-center justify-center gap-3 rounded-full px-6 py-3.5 text-[0.8125rem] font-semibold tracking-[0.08em] uppercase transition-all duration-500 ease-[var(--ease-out-expo)]",
    buttonStyles[variant],
    className,
  );
  const inner = (
    <>
      <span>{children}</span>
      {icon && (
        <ArrowUpRight
          aria-hidden
          className="size-4 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 group-hover/btn:rotate-45"
          strokeWidth={2}
        />
      )}
    </>
  );
  if (external) {
    return (
      <a href={href} className={classes} target="_blank" rel="noopener noreferrer">
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={classes}>
      {inner}
    </Link>
  );
}

/* --------------------------------------------------------- Placeholder -- */

/**
 * Marks information the clinic has not supplied yet. Deliberately visible so
 * nothing invented can be mistaken for confirmed detail.
 */
export function Tbc({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border border-dashed border-tbc/70 bg-tbc/10 px-2 py-0.5 align-middle text-[0.72rem] font-medium tracking-normal normal-case text-current",
        className,
      )}
      title="Placeholder: to be confirmed by HD Performance Clinic"
    >
      <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-tbc" />
      <span>
        {children}
        <span className="sr-only"> (to be confirmed)</span>
      </span>
      <span aria-hidden className="font-semibold tracking-wider text-tbc uppercase">TBC</span>
    </span>
  );
}

/* -------------------------------------------------------------- Reveal -- */

export function Reveal({
  children,
  as: Tag = "div",
  mode,
  delay = 0,
  className,
  style,
}: {
  children: ReactNode;
  as?: "div" | "section" | "li" | "article" | "figure" | "span" | "p" | "h2" | "h3";
  mode?: "fade" | "image";
  delay?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <Tag
      data-reveal={mode ?? ""}
      className={className}
      style={{ ...style, ["--reveal-delay" as string]: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}

/* ------------------------------------------------------ Section heading -- */

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("eyebrow flex items-center gap-3", className)}>
      <span aria-hidden className="h-px w-8 bg-current opacity-50" />
      {children}
    </p>
  );
}

/* ---------------------------------------------------------------- Icons -- */

const serviceIcons = {
  deep: Hand,
  sports: Activity,
  cupping: CircleDot,
  posture: PersonStanding,
  crown: Crown,
  blood: Droplet,
} satisfies Record<IconName, unknown>;

export function ServiceIcon({ name, className }: { name: IconName; className?: string }) {
  const Icon = serviceIcons[name];
  return <Icon aria-hidden className={className} strokeWidth={1.25} />;
}

export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth={1.6}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

/* --------------------------------------------------------- Brush price -- */

export function BrushPrice({
  price,
  tone = "dark",
  className,
  size = "md",
}: {
  price: number | null;
  tone?: "dark" | "light" | "blood";
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <span
      className={cn(
        "relative inline-grid place-items-center",
        size === "sm" && "h-11 min-w-24 px-5 text-2xl",
        size === "md" && "h-14 min-w-32 px-7 text-4xl",
        size === "lg" && "h-20 min-w-44 px-9 text-6xl",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "brush absolute inset-0",
          tone === "dark" && "bg-ink",
          tone === "light" && "bg-white",
          tone === "blood" && "bg-blood",
        )}
      />
      <span
        className={cn(
          "display relative pt-1",
          tone === "light" ? "text-ink" : "text-white",
        )}
      >
        {price === null ? "POA" : `£${price}`}
      </span>
    </span>
  );
}

/* -------------------------------------------------------------- Swoosh -- */

/** Tapered arcs echoing the strokes around the HD logo. */
export function Swoosh({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 600" aria-hidden className={className} fill="currentColor">
      <path d="M60 470 C 40 300, 160 120, 380 60 C 470 36, 540 40, 580 52 C 520 50, 450 62, 380 90 C 200 162, 90 300, 60 470 Z" />
      <path d="M140 560 C 260 540, 420 470, 560 330 C 470 450, 330 540, 140 560 Z" opacity="0.7" />
      <path d="M230 590 C 320 582, 420 552, 500 500 C 430 560, 330 590, 230 590 Z" opacity="0.45" />
    </svg>
  );
}

/* ------------------------------------------------------ Page transition -- */

export function Page({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <main id="main" className="relative">
        {children}
      </main>
    </ViewTransition>
  );
}
