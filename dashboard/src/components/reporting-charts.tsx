"use client";

import { BarChart } from "@/components/charts/bar-chart";
import { ForestPlot } from "@/components/charts/forest-plot";
import { KaplanMeier } from "@/components/charts/kaplan-meier";
import type { ReportingData } from "@/lib/types";
import { shortPhase } from "@/lib/utils";

export function ResultsByPhaseBars({ data }: { data: ReportingData["results_by_phase"] }) {
  return (
    <BarChart
      data={data.map((row) => ({ phase: shortPhase(row.phase_label), share: row.share }))}
      series={[{ key: "share", label: "Share with results", color: "#0e6b5c" }]}
      xKey="phase"
      height={250}
      yFormatter={(value) => `${Math.round(value * 100)}%`}
    />
  );
}

export function ResultsBySponsorBars({ data }: { data: ReportingData["results_by_sponsor"] }) {
  return (
    <BarChart
      data={data.map((row) => ({ sponsor: row.sponsor_label, share: row.share }))}
      series={[{ key: "share", label: "Share with results", color: "#1f4e8c" }]}
      xKey="sponsor"
      height={250}
      yFormatter={(value) => `${Math.round(value * 100)}%`}
    />
  );
}

export function SpiritBars({ data }: { data: ReportingData["spirit_by_phase"] }) {
  return (
    <BarChart
      data={data.map((row) => ({ phase: shortPhase(row.phase_label), mean: row.mean }))}
      series={[{ key: "mean", label: "Mean SPIRIT-like score", color: "#c26a3a" }]}
      xKey="phase"
      height={250}
      yFormatter={(value) => `${Math.round(value * 100)}%`}
    />
  );
}

export function ReportingKm({ data }: { data: ReportingData["km_curve"] }) {
  return <KaplanMeier data={data.map((row) => ({ time: row.years, survival: row.survival, ci_low: row.ci_low, ci_high: row.ci_high }))} height={280} xMax={6} yLabel="Proportion without posted results" />;
}

export function ReportingCox({ data }: { data: ReportingData["cox"] }) {
  return (
    <ForestPlot
      rows={data.map((row) => ({ label: row.covariate, estimate: row.hr, low: row.hr_low, high: row.hr_high, p: row.p }))}
      height={240}
      xMin={0.6}
      xMax={1.6}
    />
  );
}
