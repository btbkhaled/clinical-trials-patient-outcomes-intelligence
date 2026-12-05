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

export function CalibrationPlot({
  data,
  height = 240,
  color = "#0e6b5c",
}: {
  data: Array<{ predicted: number; observed: number }>;
  height?: number;
  color?: string;
}) {
  const chartData = data.map((row) => ({ ...row, ideal: row.predicted }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsLineChart data={chartData} margin={{ top: 8, right: 12, bottom: 8, left: 0 }}>
        <CartesianGrid stroke="#e7e1d5" strokeDasharray="2 4" />
        <XAxis
          dataKey="predicted"
          type="number"
          domain={[0, 1]}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value: number) => value.toFixed(1)}
          label={{ value: "Predicted risk", position: "insideBottom", offset: -2, fontSize: 10, fill: "#5b6b77" }}
        />
        <YAxis
          type="number"
          domain={[0, 1]}
          tickLine={false}
          axisLine={false}
          width={40}
          tickFormatter={(value: number) => value.toFixed(1)}
          label={{ value: "Observed", angle: -90, position: "insideLeft", fontSize: 10, fill: "#5b6b77" }}
        />
        <Tooltip content={(props: any) => <ChartTooltip {...props} />} />
        <Line type="linear" dataKey="ideal" name="Perfect calibration" stroke="#b9b1a2" strokeDasharray="4 4" dot={false} />
        <Line type="monotone" dataKey="observed" name="Observed" stroke={color} strokeWidth={2.2} dot={{ r: 2.5 }} />
      </RechartsLineChart>
    </ResponsiveContainer>
  );
}
