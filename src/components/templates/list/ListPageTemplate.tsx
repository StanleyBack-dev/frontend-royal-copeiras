import type { ReactNode } from "react";
import { SearchX } from "lucide-react";
import { Card, cn, EmptyState, PageHeader, Spinner } from "@/design-system";

interface ListPageTemplateProps {
  title: string;
  description?: string;
  /** The page's main action (create...). */
  actions?: ReactNode;
  filters?: ReactNode;
  loading: boolean;
  isEmpty: boolean;
  emptyMessage: string;
  pager: ReactNode;
  /** The list itself. */
  children: ReactNode;
}

// The frame of every list page. While a filter or page loads, the current
// rows fade with a spinner over them, so the list doesn't jump.
export default function ListPageTemplate({
  title,
  description,
  actions,
  filters,
  loading,
  isEmpty,
  emptyMessage,
  pager,
  children,
}: ListPageTemplateProps) {
  return (
    <>
      <PageHeader title={title} description={description} actions={actions} />
      {filters}
      {/* On phones the rows are cards themselves: no frame around them. */}
      <Card
        className="max-md:border-0 max-md:bg-transparent max-md:shadow-none md:overflow-hidden"
        aria-busy={loading}
      >
        <div className="relative">
          <div
            className={cn(
              "transition-opacity",
              loading && "pointer-events-none opacity-40",
              loading && isEmpty && "min-h-48",
            )}
          >
            {isEmpty ? (
              loading ? null : (
                <EmptyState
                  icon={<SearchX aria-hidden className="size-5" />}
                  title={emptyMessage}
                />
              )
            ) : (
              children
            )}
          </div>
          {loading ? (
            <div className="absolute inset-x-0 top-0 flex justify-center pt-16">
              <span className="flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-fg shadow-pop">
                <Spinner size="sm" />
                Carregando…
              </span>
            </div>
          ) : null}
        </div>
        {pager}
      </Card>
    </>
  );
}
