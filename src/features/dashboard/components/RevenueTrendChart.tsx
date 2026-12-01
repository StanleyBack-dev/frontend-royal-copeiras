import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency } from "@/utils/format";
import type { RevenueTrendPoint } from "../model/aggregations";
import {
  chartAxisTick,
  chartColors,
  chartTooltipProps,
} from "../model/chart-theme";
import ChartLegend from "./ChartLegend";

function formatCurrencyShort(value: number): string {
  if (Math.abs(value) >= 1000) {
    return `${(value / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mil`;
  }
  return String(value);
}

const SERIES_LABELS: Record<string, string> = {
  bruto: "Faturamento bruto",
  liquido: "Faturamento líquido",
};

export default function RevenueTrendChart({
  data,
}: {
  data: RevenueTrendPoint[];
}) {
  const totals = data.reduce(
    (sum, point) => ({
      gross: sum.gross + point.bruto,
      net: sum.net + point.liquido,
    }),
    { gross: 0, net: 0 },
  );

  return (
    <>
      <ChartLegend
        items={[
          {
            label: SERIES_LABELS.bruto,
            value: formatCurrency(totals.gross),
            color: chartColors.gross,
          },
          {
            label: SERIES_LABELS.liquido,
            value: formatCurrency(totals.net),
            color: chartColors.net,
          },
        ]}
      />
      <ResponsiveContainer width="100%" height={280}>
        <LineChart
          data={data}
          margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
        >
          <CartesianGrid vertical={false} stroke={chartColors.grid} />
          <XAxis
            dataKey="label"
            tick={chartAxisTick}
            axisLine={{ stroke: chartColors.grid }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatCurrencyShort}
            tick={chartAxisTick}
            axisLine={false}
            tickLine={false}
            width={56}
          />
          <Tooltip
            formatter={(value, name) => [
              formatCurrency(Number(value ?? 0)),
              SERIES_LABELS[String(name)] ?? String(name),
            ]}
            {...chartTooltipProps}
          />
          <Line
            type="monotone"
            dataKey="bruto"
            stroke={chartColors.gross}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="liquido"
            stroke={chartColors.net}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </>
  );
}
