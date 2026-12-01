// Colors of the charts, from the design tokens (src/index.css). The pairs were
// checked for color blindness; gold is light on white, so every series also
// has its name and total in the legend.
export const chartColors = {
  gross: "rgb(var(--brand))",
  net: "rgb(var(--success))",
  cost: "rgb(var(--danger))",
  budgets: "rgb(var(--brand))",
  contracts: "#8a3f2b",
  grid: "rgb(var(--border))",
  surface: "rgb(var(--surface))",
} as const;

export const chartAxisTick = { fontSize: 12, fill: "rgb(var(--muted))" };

export const chartTooltipProps = {
  labelStyle: { color: "rgb(var(--fg))", fontWeight: 600 },
  itemStyle: { color: "rgb(var(--fg))" },
  contentStyle: {
    borderRadius: 12,
    borderColor: "rgb(var(--border))",
    fontSize: 13,
  },
};
