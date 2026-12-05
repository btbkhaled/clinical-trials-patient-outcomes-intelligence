"use client";

import { AreaChart } from "@/components/charts/area-chart";
import { BarChart } from "@/components/charts/bar-chart";
import { DonutChart } from "@/components/charts/donut-chart";
import type { LandscapeData } from "@/lib/types";
import { formatNumber, PALETTE } from "@/lib/utils";

export function YearArea({ data }: { data: LandscapeData["year_counts"] }) {
  return (
    <AreaChart
      data={data.map((row) => ({ x: row.year, trials: row.n }))}
      series={[{ key: "trials", label: "Trials started", color: "#0e6b5c" }]}
      height={220}
      xFormatter={(value) => String(value)}
      yFormatter={(value) => formatNumber(value)}
      showLegend={false}
    />
  );
}

export function PhaseDonut({ data }: { data: Record<string, number> }) {
  const order = ["Phase 1", "Phase 2", "Phase 3", "Phase 4", "Not applicable", "Early phase 1", "Missing"];
  const colors: Record<string, string> = {
    "Phase 1": "#1f4e8c",
    "Phase 2": "#2f6b4f",
    "Phase 3": "#0e6b5c",
    "Phase 4": "#c26a3a",
    "Not applicable": "#b9b1a2",
    "Early phase 1": "#7a5aa6",
    Missing: "#d9d3c7",
  };
  return (
    <DonutChart
      data={order.filter((key) => data[key]).map((key) => ({ name: key, value: data[key] ?? 0, color: colors[key] ?? "#b9b1a2" }))}
      height={230}
      innerRadius={58}
      outerRadius={82}
      centerValue={formatNumber(Object.values(data).reduce((sum, value) => sum + value, 0))}
      centerLabel="trials"
    />
  );
}

export function ConditionBars({ data }: { data: Record<string, number> }) {
  return (
    <BarChart
      data={Object.entries(data).map(([name, value]) => ({ name, value }))}
      series={[{ key: "value", label: "Trials", color: "#1f4e8c" }]}
      xKey="name"
      height={190}
      layout="vertical"
      colors={PALETTE}
      yFormatter={(value) => formatNumber(value)}
    />
  );
}
