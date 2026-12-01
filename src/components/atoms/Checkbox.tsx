import type { InputHTMLAttributes } from "react";
import { cn } from "@/design-system";

interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> {
  label: string;
  error?: string;
}

export default function Checkbox({
  label,
  error,
  className,
  ...props
}: CheckboxProps) {
  return (
    <div className={className}>
      <label
        className={cn(
          "flex min-h-11 cursor-pointer items-center gap-3 rounded-md border border-border bg-surface px-3.5 text-sm font-medium text-fg",
          "has-[:checked]:border-brand has-[:checked]:bg-brand-soft",
          "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60",
        )}
      >
        <input
          type="checkbox"
          aria-invalid={Boolean(error) || undefined}
          className="size-5 shrink-0 accent-brand"
          {...props}
        />
        {label}
      </label>
      {error ? (
        <p className="mt-1 text-xs font-medium text-danger">{error}</p>
      ) : null}
    </div>
  );
}
