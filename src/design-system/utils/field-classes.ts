import { cn } from "@/design-system/utils/cn";

// Rounded fields with a gold focus ring; semibold labels. 16px text on phones:
// anything smaller makes iOS zoom the page when the field gets the focus.
export const inputClasses = cn(
  "h-11 w-full rounded-md border border-border-strong bg-surface px-3.5 text-base text-fg sm:h-10 sm:text-sm",
  "placeholder:text-soft transition-colors",
  "focus:border-brand focus:outline-none focus:ring-2 focus:ring-ring",
  "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-soft",
);

export const labelClasses = "mb-1.5 block text-[13px] font-semibold text-fg";

export const invalidFieldClasses =
  "border-danger focus:border-danger focus:ring-danger/25";
