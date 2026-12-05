"use client";

import { Line, LineChart as RechartsLineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";

import { AreaChart } from "@/components/charts/area-chart";
import { DonutChart } from "@/components/charts/donut-chart";
import { ForestPlot } from "@/components/charts/forest-plot";
import { KaplanMeier } from "@/components/charts/kaplan-meier";
import { ChartTooltip } from "@/components/charts/chart-tooltip";
import type { TrajectoryData } from "@/lib/types";
import { formatNumber, shortVisitLabel, visitLabel } from "@/lib/utils";

const RESPONSE_COLORS: Record<string, string> = {
  "Strong response": "#0e6b5c",
  Response: "#1f4e8c",
  "No MCID": "#c26a3a",
  Unknown: "#b9b1a2",
};

export function ComiFan({ data }: { data: TrajectoryData["means"] }) {
  const rows = data.filter((row) => row.outcome === "COMI" && row.cohort === "SYN-SPINE-01");
  return (
    <AreaChart
      data={rows.map((row) => ({
        x: shortVisitLabel(row.visit),
        mean: row.mean,
        low: row.ci_low,
        high: row.ci_high,
      }))}
      series={[{ key: "mean", label: "Mean COMI", color: "#0e6b5c" }]}
      height={300}
      band={{ lowKey: "low", highKey: "high", color: "#0e6b5c" }}
      xFormatter={(value) => String(value)}
    />
  );
}

export function Spaghetti({ data }: { data: TrajectoryData["sample"] }) {
  const visits = [0, 0.25, 3, 6, 12, 24];
  const chartData = visits.map((visit) => {
    const row: Record<string, string | number | null> = { x: shortVisitLabel(visit) };
    for (const patient of data) {
      row[patient.patient_id] = patient.values.find((value) => value.visit === visit)?.value ?? null;
    }
    return row;
  });
  return (
    <ResponsiveContainer width="100%" height={320}>
      <RechartsLineChart data={chartData} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
        <CartesianGrid stroke="#e7e1d5" strokeDasharray="2 4" vertical={false} />
        <XAxis dataKey="x" tickLine={false} axisLine={false} tickFormatter={(value) => String(value)} minTickGap={12} />
        <YAxis tickLine={false} axisLine={false} width={38} domain={[0, 10]} />
        <Tooltip content={<ChartTooltip />} />
        {data.map((patient) => (
          <Line
            key={patient.patient_id}
            type="monotone"
            dataKey={patient.patient_id}
            stroke={RESPONSE_COLORS[patient.response] ?? "#b9b1a2"}
            strokeWidth={0.8}
            strokeOpacity={0.38}
            dot={false}
            connectNulls
            isAnimationActive={false}
          />
        ))}
      </RechartsLineChart>
    </ResponsiveContainer>
  );
}

export function ResponseDonut({ counts }: { counts: Record<string, number> }) {
  const labels = ["Strong response", "Response", "No MCID", "Unknown"];
  return (
    <DonutChart
      data={labels
        .filter((label) => (counts[label] ?? 0) > 0)
        .map((label) => ({ name: label, value: counts[label] ?? 0, color: RESPONSE_COLORS[label] ?? "#b9b1a2" }))}
      height={240}
      innerRadius={58}
      outerRadius={82}
      centerValue={formatNumber(Object.values(counts).reduce((sum, value) => sum + value, 0))}
      centerLabel="patients"
    />
  );
}

export function CoxForest({ data }: { data: TrajectoryData["cox"]["rows"] }) {
  return (
    <ForestPlot
      rows={data.map((row) => ({
        label: row.covariate,
        estimate: row.hr,
        low: row.hr_low,
        high: row.hr_high,
        p: row.p,
      }))}
      height={250}
      xMin={0.5}
      xMax={1.6}
    />
  );
}

export function KmCurve({ data }: { data: TrajectoryData["kaplan_meier"]["curve"] }) {
  return (
    <KaplanMeier
      data={data.map((row) => ({ ...row, time: row.time }))}
      height={280}
      xMax={24}
      yLabel="Proportion without MCID"
      xLabel="months since surgery"
      tickSuffix="m"
      xTickStep={3}
    />
  );
}
