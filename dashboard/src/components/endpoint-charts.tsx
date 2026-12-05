"use client";

import { BarChart } from "@/components/charts/bar-chart";
import { Heatmap, HeatmapLegend } from "@/components/charts/heatmap";
import type { EndpointMetrics, EndpointsData } from "@/lib/types";
import { CLASS_COLORS, formatNumber } from "@/lib/utils";

export function ClassBars({ data }: { data: EndpointsData["class_counts"] }) {
  return (
    <BarChart
      data={data.map((row) => ({ name: row.class, value: row.n }))}
      series={[{ key: "value", label: "Outcomes", color: "#0e6b5c" }]}
      xKey="name"
      height={300}
      layout="vertical"
      yFormatter={(value) => formatNumber(value)}
      colors={data.map((row) => CLASS_COLORS[row.class] ?? "#8a969e")}
    />
  );
}

export function ProShareBars({ data }: { data: EndpointsData["pro_by_group"] }) {
  const groups = Array.from(new Set(data.map((row) => row.condition_group)));
  return (
    <BarChart
      data={groups.map((group) => ({
        group,
        primary: data.find((row) => row.condition_group === group && row.role === "primary")?.is_pro ?? 0,
        secondary: data.find((row) => row.condition_group === group && row.role === "secondary")?.is_pro ?? 0,
      }))}
      series={[
        { key: "primary", label: "Primary outcomes", color: "#0e6b5c" },
        { key: "secondary", label: "Secondary outcomes", color: "#1f4e8c" },
      ]}
      xKey="group"
      height={230}
      showLegend
      yFormatter={(value) => `${Math.round(value * 100)}%`}
    />
  );
}

export function InstrumentBars({ data }: { data: EndpointsData["instruments"] }) {
  return (
    <BarChart
      data={data.slice(0, 10).map((row) => ({ name: row.instrument, value: row.n }))}
      series={[{ key: "value", label: "Primary outcomes", color: "#c26a3a" }]}
      xKey="name"
      height={260}
      layout="vertical"
      yFormatter={(value) => formatNumber(value)}
    />
  );
}

export function CooccurrenceHeatmap({ data }: { data: EndpointsData["cooccurrence"] }) {
  const classes = Array.from(new Set(data.flatMap((row) => [row.source, row.target]))).sort();
  const values: Record<string, Record<string, number>> = {};
  for (const row of data) {
    values[row.source] ??= {};
    values[row.source]![row.target] = row.n;
    values[row.target] ??= {};
    values[row.target]![row.source] = row.n;
  }
  return (
    <div>
      <Heatmap rows={classes} columns={classes} values={values} format="integer" height={360} />
      <div className="mt-2 flex justify-end">
        <HeatmapLegend />
      </div>
    </div>
  );
}

export function MetricTable({ metrics }: { metrics: EndpointMetrics }) {
  const labels = metrics.labels;
  return (
    <div className="overflow-x-auto scroll-thin">
      <table className="table">
        <thead>
          <tr>
            <th>Class</th>
            <th>Precision</th>
            <th>Recall</th>
            <th>F1</th>
            <th>Support</th>
          </tr>
        </thead>
        <tbody>
          {labels.map((label) => {
            const row = metrics.report[label];
            if (!row) return null;
            return (
              <tr key={label}>
                <td>
                  <span className="flex items-center gap-1.5 text-[11px]">
                    <span className="h-2 w-2 rounded-full" style={{ background: CLASS_COLORS[label] ?? "#8a969e" }} />
                    {label}
                  </span>
                </td>
                <td className="mono text-[11px]">{row.precision.toFixed(2)}</td>
                <td className="mono text-[11px]">{row.recall.toFixed(2)}</td>
                <td className="mono text-[11px]">{row["f1-score"].toFixed(2)}</td>
                <td className="mono text-[11px]">{row.support}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
