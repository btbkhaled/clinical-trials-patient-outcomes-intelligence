"use client";

import { BarChart } from "@/components/charts/bar-chart";
import { DonutChart } from "@/components/charts/donut-chart";
import type { DesignData, LandscapeData } from "@/lib/types";
import { formatNumber, PALETTE } from "@/lib/utils";

const PHASE_COLORS: Record<string, string> = {
  "Phase 1": "#1f4e8c",
  "Phase 2": "#2f6b4f",
  "Phase 3": "#0e6b5c",
  "Phase 4": "#c26a3a",
  "Not applicable": "#b9b1a2",
  "Early phase 1": "#7a5aa6",
  Missing: "#d9d3c7",
};

export function YearPhaseStacked({ data }: { data: LandscapeData["year_phase"] }) {
  const phases = ["Phase 1", "Phase 2", "Phase 3", "Phase 4", "Early phase 1", "Not applicable", "Missing"];
  return (
    <BarChart
      data={data}
      series={phases.map((phase) => ({ key: phase, label: phase, color: PHASE_COLORS[phase] ?? "#b9b1a2" }))}
      xKey="year"
      height={300}
      stacked
      showLegend
      xFormatter={(value) => String(value).slice(2)}
      yFormatter={(value) => formatNumber(value)}
    />
  );
}

export function SponsorDonut({ data }: { data: Record<string, number> }) {
  return (
    <DonutChart
      data={Object.entries(data)
        .sort((a, b) => b[1] - a[1])
        .map(([name, value], index) => ({ name, value, color: PALETTE[index % PALETTE.length] ?? "#b9b1a2" }))}
      height={260}
      innerRadius={62}
      outerRadius={88}
      centerValue={formatNumber(Object.values(data).reduce((sum, value) => sum + value, 0))}
      centerLabel="trials"
    />
  );
}

export function CountryBars({ data }: { data: LandscapeData["country_counts"] }) {
  return (
    <BarChart
      data={data.slice(0, 14).map((row) => ({ country: row.country, n: row.n }))}
      series={[{ key: "n", label: "Trials", color: "#1f4e8c" }]}
      xKey="country"
      height={330}
      layout="vertical"
      yFormatter={(value) => formatNumber(value)}
    />
  );
}

export function EnrollmentByPhase({ data }: { data: DesignData["phase_enrollment"] }) {
  return (
    <BarChart
      data={data.map((row) => ({ phase: row.phase_label, median: row.median_enrollment }))}
      series={[{ key: "median", label: "Median enrollment", color: "#0e6b5c" }]}
      xKey="phase"
      height={260}
      yFormatter={(value) => formatNumber(value)}
    />
  );
}
