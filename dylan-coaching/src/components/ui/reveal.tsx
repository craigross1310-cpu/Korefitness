import type { CSSProperties, ElementType, ReactNode } from "react";

type Props = {
  children: ReactNode;
  as?: ElementType;
  /** "up" (default) slides and fades; "fade" only fades; "image" wipes upward. */
  variant?: "up" | "fade" | "image";
  delay?: number;
  className?: string;
  id?: string;
};

/** Reveals its content as it scrolls into view (see SiteEffects + globals.css). */
export function Reveal({ children, as: Tag = "div", variant = "up", delay = 0, className, id }: Props) {
  return (
    <Tag
      id={id}
      data-reveal={variant === "up" ? "" : variant}
      className={className}
      style={delay ? ({ "--reveal-delay": `${delay}ms` } as CSSProperties) : undefined}
    >
      {children}
    </Tag>
  );
}
