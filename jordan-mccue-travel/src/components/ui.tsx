import clsx from "clsx";
import { AlertCircle, Minus, Plus } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import type { ComponentProps, ReactNode } from "react";

const button = {
  base: "inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-md px-6 text-base font-semibold transition-colors disabled:opacity-50",
  gold: "bg-gold text-navy-950 hover:bg-[#d9bd8b] active:bg-[#bd9c63]",
  navy: "bg-navy-900 text-white hover:bg-navy-700 active:bg-navy-950",
  outline: "border border-navy-900/35 text-navy-900 hover:border-navy-900 hover:bg-navy-900/5",
  light: "border border-white/60 text-white hover:border-white hover:bg-white/10",
  small: "!min-h-10 !px-4 !text-[0.9375rem]",
};
export type Tone = "gold" | "navy" | "outline" | "light";
export const buttonClass = (tone: Tone = "gold", extra?: string) => clsx(button.base, button[tone], extra);
export const smallButton = (tone: Tone = "outline", extra?: string) => clsx(button.base, button[tone], button.small, extra);

export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={clsx("mx-auto w-full max-w-[77rem] px-5 sm:px-8", className)} {...props} />;
}

/** A photo that fills its (positioned) parent. */
export function Photo({
  src, alt, sizes, className, preload,
}: { src: StaticImageData; alt: string; sizes: string; className?: string; preload?: boolean }) {
  return (
    <Image src={src} alt={alt} fill sizes={sizes} placeholder="blur" preload={preload} className={clsx("object-cover", className)} />
  );
}

export function FieldError({ id, children }: { id?: string; children?: ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-2 flex items-start gap-1.5 text-[0.9375rem] font-medium text-bad">
      <AlertCircle aria-hidden className="mt-1 size-4 shrink-0" /> {children}
    </p>
  );
}

type FieldProps = { name: string; label: string; hint?: ReactNode; optional?: boolean; error?: string };

function Labelled({ name, label, hint, optional, error, children }: FieldProps & { children: ReactNode }) {
  return (
    <div>
      <label htmlFor={`f-${name}`} className="mb-1.5 block font-semibold text-navy-900">
        {label} {optional && <span className="font-normal text-muted">(optional)</span>}
      </label>
      {hint && <p id={`h-${name}`} className="-mt-0.5 mb-2 text-[0.9375rem] text-muted">{hint}</p>}
      {children}
      <FieldError id={`e-${name}`}>{error}</FieldError>
    </div>
  );
}
const aria = ({ name, hint, error }: FieldProps) => ({
  id: `f-${name}`,
  name,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": clsx(hint && `h-${name}`, error && `e-${name}`) || undefined,
});

export function TextField({ name, label, hint, optional, error, onValue, className, ...rest }: FieldProps & { onValue: (v: string) => void } & Omit<ComponentProps<"input">, "onChange" | "name">) {
  const p = { name, label, hint, optional, error };
  return (
    <Labelled {...p}>
      <input {...aria(p)} className={clsx("field", className)} onChange={(e) => onValue(e.target.value)} {...rest} />
    </Labelled>
  );
}

export function TextArea({ name, label, hint, optional, error, onValue, ...rest }: FieldProps & { onValue: (v: string) => void } & Omit<ComponentProps<"textarea">, "onChange" | "name">) {
  const p = { name, label, hint, optional, error };
  return (
    <Labelled {...p}>
      <textarea rows={4} {...aria(p)} className="field" onChange={(e) => onValue(e.target.value)} {...rest} />
    </Labelled>
  );
}

export function SelectField({ name, label, hint, optional, error, onValue, children, ...rest }: FieldProps & { onValue: (v: string) => void } & Omit<ComponentProps<"select">, "onChange" | "name">) {
  const p = { name, label, hint, optional, error };
  return (
    <Labelled {...p}>
      <select {...aria(p)} className="field" onChange={(e) => onValue(e.target.value)} {...rest}>{children}</select>
    </Labelled>
  );
}

/** A group of tappable options: radios, or checkboxes when `multiple`. */
export function Choices({
  name, legend, hint, error, options, value, onToggle, multiple, columns = "sm:grid-cols-2", hideLegend,
}: {
  name: string; legend: string; hint?: ReactNode; error?: string; hideLegend?: boolean;
  options: readonly { value: string; label: string; hint?: string }[];
  value: string | string[] | null; onToggle: (value: string) => void; multiple?: boolean; columns?: string;
}) {
  return (
    <fieldset id={`f-${name}`} tabIndex={-1} aria-describedby={error ? `e-${name}` : undefined} className="outline-none">
      <legend className={clsx("mb-2.5 font-semibold text-navy-900", hideLegend && "sr-only")}>{legend}</legend>
      {hint && <p className="-mt-1.5 mb-3 text-[0.9375rem] text-muted">{hint}</p>}
      <div className={clsx("grid gap-2.5", columns)}>
        {options.map((o) => {
          const checked = Array.isArray(value) ? value.includes(o.value) : value === o.value;
          return (
            <label
              key={o.value}
              className={clsx(
                "flex min-h-14 items-center gap-3 rounded-md border bg-white px-4 py-3 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold-deep",
                checked ? "border-navy-900 shadow-[inset_0_0_0_1px_var(--color-navy-900)]" : "border-[#b9b5ab] hover:border-navy-700",
              )}
            >
              <input type={multiple ? "checkbox" : "radio"} name={name} value={o.value} checked={checked} onChange={() => onToggle(o.value)} className="sr-only" />
              <span
                aria-hidden
                className={clsx(
                  "grid size-5 shrink-0 place-items-center border-[1.5px]",
                  multiple ? "rounded-sm" : "rounded-full",
                  checked ? "border-navy-900 bg-navy-900" : "border-[#8b887f]",
                )}
              >
                {checked && (multiple
                  ? <svg viewBox="0 0 12 12" className="size-3 fill-none stroke-white" strokeWidth="2"><path d="m2 6 3 3 5-6" /></svg>
                  : <span className="size-2 rounded-full bg-white" />)}
              </span>
              <span className="leading-snug">
                <span className="block font-medium text-navy-900">{o.label}</span>
                {o.hint && <span className="block text-[0.9375rem] text-muted">{o.hint}</span>}
              </span>
            </label>
          );
        })}
      </div>
      <FieldError id={`e-${name}`}>{error}</FieldError>
    </fieldset>
  );
}

export function Stepper({
  name, label, hint, value, min, max, onValue, error,
}: { name: string; label: string; hint?: string; value: number; min: number; max: number; onValue: (n: number) => void; error?: string }) {
  const btn = "grid size-12 place-items-center rounded-md border border-[#b9b5ab] bg-white text-navy-900 transition-colors hover:border-navy-900 disabled:border-line disabled:text-[#b3b0a8]";
  return (
    <div className="border-b border-line py-4 last:border-0">
      <div role="group" aria-labelledby={`l-${name}`} id={`f-${name}`} tabIndex={-1} className="flex items-center justify-between gap-4 outline-none">
        <div>
          <p id={`l-${name}`} className="font-semibold text-navy-900">{label}</p>
          {hint && <p className="text-[0.9375rem] text-muted">{hint}</p>}
        </div>
        <div className="flex shrink-0 items-center">
          <button type="button" className={btn} disabled={value <= min} onClick={() => onValue(value - 1)} aria-label={`Fewer: ${label}`}><Minus className="size-4" /></button>
          <output aria-live="polite" className="w-12 text-center text-xl font-semibold tabular-nums">{value}</output>
          <button type="button" className={btn} disabled={value >= max} onClick={() => onValue(value + 1)} aria-label={`More: ${label}`}><Plus className="size-4" /></button>
        </div>
      </div>
      <FieldError id={`e-${name}`}>{error}</FieldError>
    </div>
  );
}

export function CheckLine({ name, checked, onChecked, children, error }: { name: string; checked: boolean; onChecked: (v: boolean) => void; children: ReactNode; error?: string }) {
  return (
    <div>
      <label className="flex items-start gap-3 leading-snug">
        <input
          id={`f-${name}`} type="checkbox" checked={checked} onChange={(e) => onChecked(e.target.checked)}
          aria-invalid={error ? true : undefined} aria-describedby={error ? `e-${name}` : undefined}
          className="mt-px size-6 shrink-0 accent-navy-900"
        />
        <span className="pt-0.5">{children}</span>
      </label>
      <FieldError id={`e-${name}`}>{error}</FieldError>
    </div>
  );
}

export function Notice({ tone = "info", children, className }: { tone?: "info" | "bad"; children: ReactNode; className?: string }) {
  return (
    <div
      role={tone === "bad" ? "alert" : undefined}
      className={clsx("rounded-md px-4 py-3 text-[0.9375rem] leading-relaxed", tone === "bad" ? "bg-bad-soft text-bad" : "bg-gold-soft/60 text-navy-900", className)}
    >
      {children}
    </div>
  );
}
