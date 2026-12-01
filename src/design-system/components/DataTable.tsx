import { useState, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/design-system/utils/cn";

export type DataTableColumn<T> = {
  key: string;
  label: string;
  render: (row: T) => ReactNode;
  className?: string;
  /**
   * Place on phones (cards): "title" and "subtitle" make the card header,
   * "control" pins the cell next to them (a status), "detail" goes to the
   * list revealed by the chevron (default), "hidden" is desktop-only.
   */
  mobile?: "title" | "subtitle" | "control" | "detail" | "hidden";
  /** What the phone card shows instead of `render`. */
  renderMobile?: (row: T) => ReactNode;
  /**
   * Place on larger screens: "column" (default), "detail", in the row
   * revealed by a chevron, so wide tables need no horizontal scroll, or
   * "hidden" (phone-only).
   */
  desktop?: "column" | "detail" | "hidden";
};

/** Row actions: icons in a table cell, or a labelled bar under a card. */
export type RowActionsVariant = "icons" | "bar";

type DataTableProps<T> = {
  rows: T[];
  columns: DataTableColumn<T>[];
  getId: (row: T) => string;
  renderActions?: (row: T, variant: RowActionsVariant) => ReactNode;
};

const renderCard = <T,>(column: DataTableColumn<T>, row: T) =>
  (column.renderMobile ?? column.render)(row);

// List table: a table with a dark header on larger screens, whose "detail"
// columns collapse under each row; on phones each row becomes a card, with
// the main data in sight, the rest behind the chevron and the actions in a
// bar at its foot.
export function DataTable<T>({
  rows,
  columns,
  getId,
  renderActions,
}: DataTableProps<T>) {
  const role = (column: DataTableColumn<T>) => column.mobile ?? "detail";
  const visible = columns.filter(
    (column) => (column.desktop ?? "column") === "column",
  );
  const collapsed = columns.filter((column) => column.desktop === "detail");

  return (
    <>
      <ul className="flex flex-col gap-2.5 md:hidden">
        {rows.map((row) => (
          <MobileCard
            key={getId(row)}
            row={row}
            title={columns.find((column) => role(column) === "title")}
            subtitle={columns.find((column) => role(column) === "subtitle")}
            controls={columns.filter((column) => role(column) === "control")}
            details={columns.filter((column) => role(column) === "detail")}
            renderActions={renderActions}
          />
        ))}
      </ul>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[640px] border-collapse text-[13px]">
          <thead>
            <tr className="bg-chrome">
              {collapsed.length > 0 ? (
                <th scope="col" className="w-10">
                  <span className="sr-only">Detalhes</span>
                </th>
              ) : null}
              {renderActions ? (
                <th scope="col" className="w-px">
                  <span className="sr-only">Ações</span>
                </th>
              ) : null}
              {visible.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn(
                    "whitespace-nowrap px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.07em] text-chrome-muted",
                    column.className,
                  )}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row) => (
              <DesktopRow
                key={getId(row)}
                row={row}
                columns={visible}
                collapsed={collapsed}
                renderActions={renderActions}
              />
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function DesktopRow<T>({
  row,
  columns,
  collapsed,
  renderActions,
}: {
  row: T;
  columns: DataTableColumn<T>[];
  collapsed: DataTableColumn<T>[];
  renderActions?: DataTableProps<T>["renderActions"];
}) {
  const [open, setOpen] = useState(false);
  const expandable = collapsed.length > 0;

  return (
    <>
      <tr className="transition-colors hover:bg-surface-muted/60">
        {expandable ? (
          <td className="w-10 py-2.5 pl-3 align-middle">
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-label={open ? "Recolher detalhes" : "Ver detalhes"}
              className="grid size-7 place-items-center rounded-full text-soft hover:bg-surface-sunken hover:text-fg"
            >
              <ChevronRight
                aria-hidden
                className={cn(
                  "size-4 transition-transform",
                  open && "rotate-90",
                )}
              />
            </button>
          </td>
        ) : null}
        {renderActions ? (
          <td className="w-px whitespace-nowrap py-2 pl-3 align-middle">
            <div className="flex items-center gap-0.5">
              {renderActions(row, "icons")}
            </div>
          </td>
        ) : null}
        {columns.map((column) => (
          <td
            key={column.key}
            className={cn("px-4 py-3 align-middle text-fg", column.className)}
          >
            {column.render(row)}
          </td>
        ))}
      </tr>
      {open ? (
        <tr className="bg-surface-muted/40">
          <td
            colSpan={columns.length + 1 + (renderActions ? 1 : 0)}
            className="pb-3 pl-14 pr-4 pt-1"
          >
            <DetailList
              items={collapsed.map((column) => ({
                key: column.key,
                label: column.label,
                value: column.render(row),
              }))}
            />
          </td>
        </tr>
      ) : null}
    </>
  );
}

function MobileCard<T>({
  row,
  title,
  subtitle,
  controls,
  details,
  renderActions,
}: {
  row: T;
  title?: DataTableColumn<T>;
  subtitle?: DataTableColumn<T>;
  controls: DataTableColumn<T>[];
  details: DataTableColumn<T>[];
  renderActions?: DataTableProps<T>["renderActions"];
}) {
  const [open, setOpen] = useState(false);

  return (
    <li className="overflow-hidden rounded-lg border border-border bg-surface shadow-card">
      <div className="flex items-center gap-2 pr-3">
        {/* The whole header opens the card: an easy target for the thumb. */}
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="flex min-h-16 min-w-0 flex-1 items-center gap-2 py-3 pl-3 text-left"
        >
          <ChevronRight
            aria-hidden
            className={cn(
              "size-5 shrink-0 text-brand transition-transform",
              open && "rotate-90",
            )}
          />
          <span className="min-w-0 flex-1">
            {title ? (
              <span className="block truncate text-[15px] font-semibold text-fg">
                {renderCard(title, row)}
              </span>
            ) : null}
            {subtitle ? (
              <span className="mt-0.5 block truncate text-[13px] text-muted">
                {renderCard(subtitle, row)}
              </span>
            ) : null}
          </span>
          <span className="sr-only">
            {open ? "Recolher detalhes" : "Ver detalhes"}
          </span>
        </button>
        {controls.map((column) => (
          <span key={column.key} className="shrink-0">
            {renderCard(column, row)}
          </span>
        ))}
      </div>
      {open && details.length > 0 ? (
        <div className="border-t border-border px-3">
          <DetailList
            items={details.map((column) => ({
              key: column.key,
              label: column.label,
              value: renderCard(column, row),
            }))}
          />
        </div>
      ) : null}
      {renderActions ? (
        <div className="flex divide-x divide-border border-t border-border bg-surface-muted/60">
          {renderActions(row, "bar")}
        </div>
      ) : null}
    </li>
  );
}

function DetailList({
  items,
}: {
  items: { key: string; label: string; value: ReactNode }[];
}) {
  return (
    <dl className="divide-y divide-border">
      {items.map((item) => (
        <div
          key={item.key}
          className="flex items-baseline justify-between gap-4 py-2.5 md:justify-start"
        >
          <dt className="shrink-0 text-[11px] font-medium uppercase tracking-wide text-soft md:w-40">
            {item.label}
          </dt>
          <dd className="min-w-0 flex-1 break-words text-right text-sm text-fg md:text-left md:text-[13px]">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
