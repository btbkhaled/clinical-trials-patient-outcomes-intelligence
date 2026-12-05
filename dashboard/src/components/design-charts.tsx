"use client";

import { BarChart } from "@/components/charts/bar-chart";
import { DonutChart } from "@/components/charts/donut-chart";
import type { DesignData } from "@/lib/types";
import { formatNumber, PALETTE, shortPhase } from "@/lib/utils";

export function AllocationBars({ data }: { data: DesignData["allocation_counts"] }) {
  return (
    <BarChart
      data={Object.entries(data).map(([name, value]) => ({
        name:
          name === "RANDOMIZED"
            ? "Randomized"
            : name === "NON_RANDOMIZED"
              ? "Non-randomized"
              : name === "NA"
                ? "Not applicable"
                : name,
        value,
      }))}
      series={[{ key: "value", label: "Trials", color: "#0e6b5c" }]}
      xKey="name"
      height={230}
      layout="vertical"
      yFormatter={(value) => formatNumber(value)}
      colors={["#0e6b5c", "#b9b1a2", "#c26a3a", "#d9d3c7"]}
    />
  );
}

export function MaskingBars({ data }: { data: DesignData["masking_counts"] }) {
  return (
    <BarChart
      data={Object.entries(data).map(([name, value]) => ({ name, value }))}
      series={[{ key: "value", label: "Trials", color: "#1f4e8c" }]}
      xKey="name"
      height={230}
      layout="vertical"
      yFormatter={(value) => formatNumber(value)}
      colors={["#1f4e8c", "#2f6b4f", "#0e6b5c", "#7a5aa6", "#c26a3a", "#d9d3c7"]}
    />
  );
}

export function ArmsBars({ data }: { data: DesignData["arms"] }) {
  return (
    <BarChart
      data={data.map((row) => ({ arms: `${row.arms} arm${row.arms === 1 ? "" : "s"}`, n: row.n }))}
      series={[{ key: "n", label: "Trials", color: "#c26a3a" }]}
      xKey="arms"
      height={230}
      yFormatter={(value) => formatNumber(value)}
    />
  );
}

export function ModelDonut({ data }: { data: DesignData["intervention_model_counts"] }) {
  return (
    <DonutChart
      data={Object.entries(data)
        .sort((a, b) => b[1] - a[1])
        .map(([name, value], index) => ({ name: name.replaceAll("_", " "), value, color: PALETTE[index % PALETTE.length] ?? "#b9b1a2" }))}
      height={230}
      innerRadius={56}
      outerRadius={80}
      centerValue="10.9k"
      centerLabel="trials"
    />
  );
}

export function PhaseEnrollmentBars({ data }: { data: DesignData["phase_enrollment"] }) {
  return (
    <BarChart
      data={data.map((row) => ({ phase: shortPhase(row.phase_label), median: row.median_enrollment, mean: row.mean_enrollment }))}
      series={[
        { key: "median", label: "Median", color: "#0e6b5c" },
        { key: "mean", label: "Mean", color: "#c26a3a" },
      ]}
      xKey="phase"
      height={280}
      showLegend
      yFormatter={(value) => formatNumber(value)}
    />
  );
}
