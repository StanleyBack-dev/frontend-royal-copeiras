import type { StatusSlice } from "../model/aggregations";

interface StatusBarsProps {
  data: StatusSlice[];
  /** What 100% is; the sum of the values by default. */
  total?: number;
  formatValue?: (value: number) => string;
}

/** The share of each status, named and measured without relying on color. */
export default function StatusBars({
  data,
  total = data.reduce((sum, slice) => sum + slice.value, 0),
  formatValue = (value) => String(value),
}: StatusBarsProps) {
  const rows = [...data].sort((left, right) => right.value - left.value);

  return (
    <ul className="flex flex-col gap-4">
      {rows.map((row) => {
        const percent = total > 0 ? (row.value / total) * 100 : 0;

        return (
          <li key={row.label}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[13px]">
              <span className="min-w-0 break-words font-medium text-fg">
                {row.label}
              </span>
              <span className="shrink-0 tabular-nums text-muted">
                <span className="font-semibold text-fg">
                  {formatValue(row.value)}
                </span>{" "}
                · {Math.round(percent)}%
              </span>
            </div>
            <div
              aria-hidden
              className="h-2 overflow-hidden rounded-full bg-surface-sunken"
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.min(100, Math.max(0, percent))}%`,
                  backgroundColor: row.color,
                }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
