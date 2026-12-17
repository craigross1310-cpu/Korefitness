import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";

type Variant = "solid" | "outline" | "ghost" | "ink";

const styles: Record<Variant, string> = {
  solid: "bg-ivory text-ink hover:bg-glow",
  ink: "bg-ink text-ivory hover:bg-umber",
  outline: "border border-current/35 hover:border-current hover:bg-current/[0.06]",
  ghost: "px-0! py-0! h-auto! hover:opacity-70",
};

/** Single CTA component: internal routes use next/link, external booking links open Arketa in a new tab. */
export function ButtonLink({
  href,
  children,
  variant = "solid",
  className,
  external,
  icon = true,
}: {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
  external?: boolean;
  icon?: boolean;
}) {
  const isExternal = external ?? /^https?:/.test(href);
  const cls = cn(
    "group inline-flex h-13 items-center justify-center gap-3 px-7 eyebrow tracking-[0.24em]! whitespace-nowrap transition-all duration-500 ease-(--ease-aura)",
    styles[variant],
    className,
  );
  const Icon = isExternal ? ArrowUpRight : ArrowRight;
  const inner = (
    <>
      <span>{children}</span>
      {icon && (
        <Icon
          aria-hidden
          strokeWidth={1.25}
          className="size-4 transition-transform duration-500 ease-(--ease-aura) group-hover:translate-x-1 group-hover:-translate-y-px"
        />
      )}
    </>
  );
  if (isExternal) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {inner}
        <span className="sr-only"> (opens the official booking site in a new tab)</span>
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}
