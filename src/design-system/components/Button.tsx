import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Spinner } from "@/design-system/components/Spinner";
import { cn } from "@/design-system/utils/cn";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger"
  | "cancel";
export type ButtonSize = "sm" | "md" | "lg";

const variants: Record<ButtonVariant, string> = {
  // Royal gold with dark text: create, save, confirm, the main action.
  primary:
    "border border-brand bg-brand text-brand-fg shadow-sm hover:border-brand-hover hover:bg-brand-hover",
  // Light, with a gold edge on hover.
  secondary:
    "border border-border-strong bg-surface text-fg hover:border-brand hover:bg-surface-muted",
  ghost:
    "border border-transparent text-muted hover:bg-surface-muted hover:text-fg",
  // Solid red: a destructive action.
  danger: "border border-danger bg-danger text-white hover:opacity-90",
  // Red outline: back out of a form or dialog without doing anything.
  cancel: "border border-danger bg-surface text-danger hover:bg-danger-soft",
};

// Taller on phones, so every action is an easy tap.
const sizes: Record<ButtonSize, string> = {
  sm: "min-h-9 gap-1.5 px-3.5 text-xs sm:min-h-8",
  md: "min-h-11 gap-2 px-5 text-[13px] sm:min-h-10",
  lg: "min-h-12 gap-2 px-7 text-sm",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      loading = false,
      icon,
      disabled,
      className,
      children,
      type = "button",
      ...props
    },
    ref,
  ) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex items-center justify-center rounded-full font-semibold transition-colors",
        "disabled:cursor-not-allowed disabled:opacity-55",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {loading ? <Spinner size="sm" /> : icon}
      {children}
    </button>
  ),
);

Button.displayName = "Button";
