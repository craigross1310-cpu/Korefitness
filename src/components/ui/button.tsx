"use client";

import Link from "next/link";
import { useFormStatus } from "react-dom";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Spinner } from "./spinner";
import { useActionFormPending } from "./action-form";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "inverse" | "outline-inverse";
type Size = "sm" | "md" | "lg";

const base =
  "relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-all duration-200 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-white hover:bg-graphite shadow-[0_1px_0_rgb(255_255_255/0.08)_inset]",
  secondary: "bg-white text-ink ring-1 ring-line hover:ring-sand hover:bg-paper",
  ghost: "text-ink hover:bg-bone",
  danger: "bg-white text-bad ring-1 ring-bad/25 hover:bg-bad-soft",
  inverse: "bg-white text-ink hover:bg-bone",
  "outline-inverse": "text-white ring-1 ring-white/25 hover:bg-white/10",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-[13px]",
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-[15px]",
};

export const buttonClasses = (variant: Variant = "primary", size: Size = "md", className?: string) =>
  cn(base, variants[variant], sizes[size], className);

type ButtonProps = ComponentProps<"button"> & { variant?: Variant; size?: Size; loading?: boolean };

export function Button({ variant, size, loading, className, children, disabled, ...props }: ButtonProps) {
  return (
    <button className={buttonClasses(variant, size, className)} disabled={disabled || loading} {...props}>
      {loading && <Spinner className="size-4" />}
      {children}
    </button>
  );
}

/** Submit button that shows a spinner while its parent form's action runs. */
export function SubmitButton({
  children,
  pendingLabel,
  ...props
}: Omit<ButtonProps, "type"> & { pendingLabel?: ReactNode }) {
  const status = useFormStatus();
  const actionFormPending = useActionFormPending();
  const pending = status.pending || actionFormPending;
  return (
    <Button type="submit" loading={pending} aria-busy={pending} {...props}>
      {pending && pendingLabel ? pendingLabel : children}
    </Button>
  );
}

export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClasses(variant, size, className)} {...props} />;
}
