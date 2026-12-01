import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PipelineTrendPoint } from "../model/aggregations";
import {
  chartAxisTick,
  chartColors,
  chartTooltipProps,
} from "../model/chart-theme";
import ChartLegend from "./ChartLegend";

const SERIES_LABELS: Record<string, string> = {
  orcamentos: "Orçamentos criados",
  contratos: "Contratos criados",
};

export default function PipelineBarChart({
  data,
}: {
  data: PipelineTrendPoint[];
}) {
  const totals = data.reduce(
    (sum, point) => ({
      budgets: sum.budgets + point.orcamentos,
      contracts: sum.contracts + point.contratos,
    }),
    { budgets: 0, contracts: 0 },
  );

  return (
    <>
      <ChartLegend
        items={[
          {
            label: SERIES_LABELS.orcamentos,
            value: String(totals.budgets),
            color: chartColors.budgets,
          },
          {
            label: SERIES_LABELS.contratos,
            value: String(totals.contracts),
            color: chartColors.contracts,
          },
        ]}
      />
      <ResponsiveContainer width="100%" height={280}>
        <BarChart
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
            allowDecimals={false}
            tick={chartAxisTick}
            axisLine={false}
            tickLine={false}
            width={32}
          />
          <Tooltip
            formatter={(value, name) => [
              value,
              SERIES_LABELS[String(name)] ?? String(name),
            ]}
            {...chartTooltipProps}
          />
          <Bar
            dataKey="orcamentos"
            fill={chartColors.budgets}
            radius={[4, 4, 0, 0]}
            maxBarSize={24}
          />
          <Bar
            dataKey="contratos"
            fill={chartColors.contracts}
            radius={[4, 4, 0, 0]}
            maxBarSize={24}
          />
        </BarChart>
      </ResponsiveContainer>
    </>
  );
}
