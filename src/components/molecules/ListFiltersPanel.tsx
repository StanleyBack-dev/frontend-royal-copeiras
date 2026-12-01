import { useId, useState, type ReactNode } from "react";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { Button, cn } from "@/design-system";

interface ListFiltersPanelProps {
  /** Some filter is applied. */
  hasActiveFilters: boolean;
  onClear: () => void;
  /** The filter fields. */
  children: ReactNode;
}

// The filters of a list, on the dark chrome: the panel starts closed and a
// dot tells when some filter is applied.
export default function ListFiltersPanel({
  hasActiveFilters,
  onClear,
  children,
}: ListFiltersPanelProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="filter-panel mb-4 rounded-lg border border-chrome-line bg-chrome p-2">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-md text-[12px] font-semibold uppercase tracking-[0.08em] text-chrome-muted transition-colors hover:bg-chrome-hover hover:text-chrome-fg sm:min-h-9"
      >
        <SlidersHorizontal aria-hidden className="size-4" />
        Filtros
        {hasActiveFilters ? (
          <>
            <span aria-hidden className="size-2 rounded-full bg-brand" />
            <span className="sr-only">(filtros aplicados)</span>
          </>
        ) : null}
        <ChevronDown
          aria-hidden
          className={cn("size-4 transition-transform", open && "rotate-180")}
        />
      </button>
      {open ? (
        <div
          id={panelId}
          className="grid grid-cols-1 gap-3 p-2 pt-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {children}
          <div className="flex items-end">
            <Button
              variant="secondary"
              className="w-full"
              icon={<X aria-hidden className="size-4" />}
              onClick={onClear}
              disabled={!hasActiveFilters}
            >
              Limpar filtros
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
