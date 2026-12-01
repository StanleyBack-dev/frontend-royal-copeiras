interface ChartLegendItem {
  label: string;
  value: string;
  color: string;
}

/** The series of a chart, with the total of each one. */
export default function ChartLegend({ items }: { items: ChartLegendItem[] }) {
  return (
    <ul className="mb-4 flex flex-wrap gap-x-6 gap-y-2">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-2 text-[13px]">
          <span
            aria-hidden
            className="size-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          <span className="text-muted">{item.label}</span>
          <span className="font-semibold tabular-nums text-fg">
            {item.value}
          </span>
        </li>
      ))}
    </ul>
  );
}
