"use client";

import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { ChartTooltip } from "./chart-tooltip";
import { formatNumber } from "@/lib/utils";

export function DonutChart({
  data,
  height = 240,
  colors,
  innerRadius = 62,
  outerRadius = 88,
  centerLabel,
  centerValue,
  showLegend = true,
}: {
  data: Array<{ name: string; value: number; color?: string }>;
  height?: number;
  colors?: string[];
  innerRadius?: number;
  outerRadius?: number;
  centerLabel?: string;
  centerValue?: string;
  showLegend?: boolean;
}) {
  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={innerRadius}
            outerRadius={outerRadius}
            paddingAngle={1.5}
            stroke="#ffffff"
            strokeWidth={1.5}
          >
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={entry.color ?? colors?.[index % (colors?.length ?? 1)] ?? "#0e6b5c"} />
            ))}
          </Pie>
          <Tooltip content={(props: any) => <ChartTooltip {...props} formatter={(value) => formatNumber(value)} />} />
          {showLegend ? <Legend iconType="circle" iconSize={6} wrapperStyle={{ fontSize: 10 }} /> : null}
        </PieChart>
      </ResponsiveContainer>
      {centerValue ? (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-7">
          <div className="mono text-lg font-medium text-ink">{centerValue}</div>
          {centerLabel ? <div className="text-[9px] uppercase tracking-[0.12em] text-muted">{centerLabel}</div> : null}
        </div>
      ) : null}
    </div>
  );
}
