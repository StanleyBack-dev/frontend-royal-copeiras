import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { RowActionsVariant } from "@/design-system/components/DataTable";
import { Spinner } from "@/design-system/components/Spinner";
import { cn } from "@/design-system/utils/cn";

const variants: Record<RowActionsVariant, string> = {
  icons:
    "size-9 rounded-full text-brand-ink hover:bg-brand-soft [&>svg]:size-[18px]",
  bar: "min-h-12 min-w-0 flex-1 gap-1.5 px-1 text-xs font-semibold text-fg active:bg-surface-sunken [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-brand-ink",
};

type RowActionProps = {
  variant: RowActionsVariant;
  label: string;
  /** Shorter label for the bar of the phone card. */
  shortLabel?: string;
  icon: ReactNode;
  /** Where it goes… */
  to?: string;
  /** …or what it does. */
  onClick?: () => void;
  loading?: boolean;
};

// One action of a list row: an icon with a tooltip in the table, an icon with
// its label in the phone card.
export function RowAction({
  variant,
  label,
  shortLabel,
  icon,
  to,
  onClick,
  loading = false,
}: RowActionProps) {
  const className = cn(
    "inline-flex shrink-0 items-center justify-center transition-colors disabled:opacity-50",
    variants[variant],
  );
  const content = (
    <>
      {loading ? <Spinner size="sm" /> : icon}
      {variant === "bar" ? (
        <span className="truncate">{shortLabel ?? label}</span>
      ) : null}
    </>
  );

  return to ? (
    <Link to={to} title={label} aria-label={label} className={className}>
      {content}
    </Link>
  ) : (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={loading}
      className={className}
    >
      {content}
    </button>
  );
}
