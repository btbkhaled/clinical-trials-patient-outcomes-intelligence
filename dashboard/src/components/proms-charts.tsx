"use client";

import { LineChart } from "@/components/charts/line-chart";
import { Heatmap, HeatmapLegend } from "@/components/charts/heatmap";
import { ScatterChart } from "@/components/charts/scatter-chart";
import type { PromsData } from "@/lib/types";
import { shortVisitLabel, visitLabel } from "@/lib/utils";

const OUTCOME_LABELS: Record<string, string> = {
  COMI: "COMI (0–10, lower better)",
  EQ5D_INDEX: "EQ-5D-5L index (0–1, higher better)",
  EQ_VAS: "EQ-VAS (0–100, higher better)",
  PROMIS_PF: "PROMIS PF T-score (higher better)",
  PAIN_NRS: "Pain NRS (0–10, lower better)",
  SATISFACTION: "Satisfaction (1–5, higher better)",
};

export function OutcomeTrajectory({ data, outcome }: { data: PromsData["distributions"]; outcome: string }) {
  const spine = data.filter((row) => row.outcome === outcome && row.cohort === "SYN-SPINE-01");
  const tka = data.filter((row) => row.outcome === outcome && row.cohort === "SYN-TKA-01");
  const visits = Array.from(new Set(spine.map((row) => row.visit))).sort((a, b) => a - b);
  const chartData = visits.map((visit) => ({
    x: shortVisitLabel(visit),
    spine: spine.find((row) => row.visit === visit)?.mean ?? null,
    tka: tka.find((row) => row.visit === visit)?.mean ?? null,
  }));
  return (
    <LineChart
      data={chartData}
      series={[
        { key: "spine", label: "Spine cohort", color: "#0e6b5c" },
        { key: "tka", label: "TKA cohort", color: "#c26a3a", dashed: true },
      ]}
      height={210}
      xFormatter={(value) => String(value)}
      showLegend
    />
  );
}

export function CorrelationHeatmap({ data }: { data: PromsData["correlation"] }) {
  const labels = data.map((row) => String(row.outcome));
  const values: Record<string, Record<string, number>> = {};
  for (const row of data) {
    const label = String(row.outcome);
    values[label] = {};
    for (const other of labels) {
      values[label]![other] = Number(row[other] ?? 0);
    }
  }
  return (
    <div>
      <Heatmap rows={labels} columns={labels} values={values} format="decimal" height={360} />
      <div className="mt-2 flex justify-end">
        <HeatmapLegend low="-1" high="+1" />
      </div>
    </div>
  );
}

export function CalibrationScatter({ data, outcome }: { data: PromsData["calibration"]["calibration"]; outcome: string }) {
  const rows = data.filter((row) => row.outcome === outcome && row.cohort === "SYN-SPINE-01");
  return (
    <ScatterChart
      data={rows.map((row) => ({ target: row.target, achieved: row.mean, visit: row.visit_months }))}
      xKey="target"
      yKey="achieved"
      xLabel="Literature target"
      yLabel="Synthetic mean"
      height={240}
      color="#0e6b5c"
      diagonal
    />
  );
}

export function EproCompliance({ data }: { data: PromsData["epro_compliance"] }) {
  const visits = Array.from(new Set(data.map((row) => row.visit_months))).sort((a, b) => a - b);
  const modes = ["Smartphone", "Tablet", "Paper"];
  const chartData = visits.map((visit) => ({
    x: shortVisitLabel(visit),
    Smartphone: data.find((row) => row.visit_months === visit && row.epro_mode === "Smartphone")?.compliance ?? null,
    Tablet: data.find((row) => row.visit_months === visit && row.epro_mode === "Tablet")?.compliance ?? null,
    Paper: data.find((row) => row.visit_months === visit && row.epro_mode === "Paper")?.compliance ?? null,
  }));
  return (
    <LineChart
      data={chartData}
      series={modes.map((mode, index) => ({
        key: mode,
        label: mode,
        color: ["#0e6b5c", "#1f4e8c", "#c26a3a"][index]!,
      }))}
      height={230}
      yFormatter={(value) => `${Math.round(value * 100)}%`}
      showLegend
    />
  );
}

export const outcomeLabels = OUTCOME_LABELS;
