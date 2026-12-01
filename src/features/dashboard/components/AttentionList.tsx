import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/design-system";

export interface AttentionItem {
  id: string;
  title: string;
  detail: string;
  to: string;
}

interface AttentionListProps {
  title: string;
  emptyMessage: string;
  items: AttentionItem[];
  /** How many there are, shown or not. */
  total: number;
  listPath: string;
}

/** Records waiting for someone, each one a tap away. */
export default function AttentionList({
  title,
  emptyMessage,
  items,
  total,
  listPath,
}: AttentionListProps) {
  return (
    <section className="min-w-0">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className="text-[13px] font-semibold text-fg">{title}</h3>
        {total > 0 ? <Badge tone="brand">{total}</Badge> : null}
      </div>

      {items.length === 0 ? (
        <p className="text-[13px] text-muted">{emptyMessage}</p>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                to={item.to}
                className="flex min-h-12 items-center gap-3 px-3.5 py-2.5 text-sm transition-colors hover:bg-surface-muted"
              >
                <span className="min-w-0 flex-1 font-semibold text-fg [overflow-wrap:anywhere]">
                  {item.title}
                </span>
                <span className="shrink-0 tabular-nums text-muted">
                  {item.detail}
                </span>
                <ChevronRight
                  aria-hidden
                  className="size-4 shrink-0 text-brand"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {total > items.length ? (
        <Link
          to={listPath}
          className="mt-1 inline-flex min-h-11 items-center text-[13px] font-semibold text-brand-ink hover:underline"
        >
          Ver todos ({total})
        </Link>
      ) : null}
    </section>
  );
}
