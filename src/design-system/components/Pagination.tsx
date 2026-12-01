import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/design-system/components/Button";

type PaginationProps = {
  /** 1-based current page. */
  page: number;
  totalPages: number;
  total: number;
  pageSize: number;
  pageSizes: readonly number[];
  hasNextPage: boolean;
  disabled?: boolean;
  onPageSizeChange: (size: number) => void;
  onPrevious: () => void;
  onNext: () => void;
};

// Footer of paged lists: "Mostrando a–b de N", items per page and the steps.
export function Pagination({
  page,
  totalPages,
  total,
  pageSize,
  pageSizes,
  hasNextPage,
  disabled = false,
  onPageSizeChange,
  onPrevious,
  onNext,
}: PaginationProps) {
  // Nothing to page through: the list's empty state covers it.
  if (total === 0) return null;

  const pageCount = Math.max(totalPages, 1);
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <nav
      aria-label="Paginação"
      className="flex flex-col gap-3 px-1 py-4 text-[13px] text-muted sm:flex-row sm:items-center sm:justify-between md:border-t md:border-border md:px-5 md:py-3"
    >
      <div className="flex items-center justify-between gap-4 sm:justify-start">
        <p className="tabular-nums">
          Mostrando{" "}
          <span className="font-medium text-fg">
            {from}–{to}
          </span>{" "}
          de <span className="font-medium text-fg">{total}</span>
        </p>
        <label className="flex items-center gap-2">
          <span className="sr-only sm:not-sr-only">Itens por página</span>
          <select
            value={pageSize}
            disabled={disabled}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            className="h-9 rounded-full border border-border-strong bg-surface px-3 text-base text-fg focus:border-brand focus:outline-none focus:ring-2 focus:ring-ring sm:h-8 sm:text-[13px]"
          >
            {pageSizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:flex">
        <Button
          variant="secondary"
          icon={<ChevronLeft aria-hidden className="size-4" />}
          disabled={disabled || page <= 1}
          onClick={onPrevious}
        >
          Anterior
        </Button>
        <span className="text-center tabular-nums">
          {page} de {pageCount}
        </span>
        <Button
          variant="secondary"
          disabled={disabled || !hasNextPage}
          onClick={onNext}
        >
          Próxima
          <ChevronRight aria-hidden className="size-4" />
        </Button>
      </div>
    </nav>
  );
}
