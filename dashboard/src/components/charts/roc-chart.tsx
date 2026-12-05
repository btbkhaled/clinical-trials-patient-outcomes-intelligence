"use client";

import {
  CartesianGrid,
  Line,
  LineChart as RechartsLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { ChartTooltip } from "./chart-tooltip";

export function RocChart({
  data,
  auc,
  height = 240,
  color = "#1f4e8c",
}: {
  data: Array<{ fpr: number; tpr: number }>;
  auc: number;
  height?: number;
  color?: string;
}) {
  const chartData = [...data, { fpr: 0, tpr: 0 }, { fpr: 1, tpr: 1 }]
    .sort((a, b) => a.fpr - b.fpr)
    .map((row) => ({ ...row, diagonal: row.fpr }));
  return (
    <div>
      <ResponsiveContainer width="100%" height={height}>
        <RechartsLineChart data={chartData} margin={{ top: 8, right: 12, bottom: 8, left: 0 }}>
          <CartesianGrid stroke="#e7e1d5" strokeDasharray="2 4" />
          <XAxis
            dataKey="fpr"
            type="number"
            domain={[0, 1]}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value: number) => value.toFixed(1)}
            label={{ value: "False positive rate", position: "insideBottom", offset: -2, fontSize: 10, fill: "#5b6b77" }}
          />
          <YAxis
            type="number"
            domain={[0, 1]}
            tickLine={false}
            axisLine={false}
            width={40}
            tickFormatter={(value: number) => value.toFixed(1)}
            label={{ value: "True positive rate", angle: -90, position: "insideLeft", fontSize: 10, fill: "#5b6b77" }}
          />
          <Tooltip content={(props: any) => <ChartTooltip {...props} />} />
          <Line type="linear" dataKey="diagonal" name="Chance" stroke="#b9b1a2" strokeDasharray="4 4" dot={false} />
          <Line type="monotone" dataKey="tpr" name={`Model (AUROC ${auc.toFixed(3)})`} stroke={color} strokeWidth={2.2} dot={false} />
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  );
}
