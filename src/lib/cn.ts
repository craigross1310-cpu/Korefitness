import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      color: ["ink", "charcoal", "graphite", "smoke", "mute", "ash", "sand", "line", "bone", "paper", "ok", "ok-soft", "warn", "warn-soft", "bad", "bad-soft"],
    },
  },
});

/** Join class names, letting later Tailwind utilities override earlier ones. */
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
