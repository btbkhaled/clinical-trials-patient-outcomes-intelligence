"use client";

export function KaplanMeier({
  data,
  height = 260,
  xMax = 6,
  yLabel = "Proportion without results",
  xLabel = "years since completion",
  tickSuffix = "y",
  xTickStep = 1,
}: {
  data: Array<{ time: number; survival: number; ci_low: number; ci_high: number }>;
  height?: number;
  xMax?: number;
  yLabel?: string;
  xLabel?: string;
  tickSuffix?: string;
  xTickStep?: number;
}) {
  const width = 640;
  const left = 52;
  const right = 16;
  const top = 12;
  const bottom = 44;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const xScale = (value: number) => left + (value / xMax) * plotWidth;
  const yScale = (value: number) => top + (1 - value) * plotHeight;
  const points = data.filter((row) => row.time <= xMax);
  let path = "";
  let band = "";
  points.forEach((row, index) => {
    const x = xScale(row.time);
    const y = yScale(row.survival);
    if (index === 0) {
      path += `M ${x} ${y}`;
      band += `M ${x} ${yScale(row.ci_high)}`;
    } else {
      path += ` H ${x} V ${y}`;
      band += ` H ${x} V ${yScale(row.ci_high)}`;
    }
  });
  const reversed = [...points].reverse();
  reversed.forEach((row) => {
    band += ` H ${xScale(row.time)} V ${yScale(row.ci_low)}`;
  });
  band += " Z";
  const xTicks = Array.from({ length: Math.floor(xMax / xTickStep) + 1 }, (_, index) => index * xTickStep);
  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  return (
    <div className="overflow-x-auto scroll-thin">
      <div style={{ minWidth: 600 }}>
        <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} role="img" aria-label="Kaplan-Meier curve">
        <rect x={left} y={top} width={plotWidth} height={plotHeight} fill="#fbfaf6" />
        {yTicks.map((tick) => (
          <g key={tick}>
            <line x1={left} y1={yScale(tick)} x2={left + plotWidth} y2={yScale(tick)} stroke="#e7e1d5" />
            <text x={left - 8} y={yScale(tick) + 3} textAnchor="end" fontSize="9" fill="#5b6b77">
              {tick.toFixed(2)}
            </text>
          </g>
        ))}
        {xTicks.map((tick) => (
          <g key={tick}>
            <line x1={xScale(tick)} y1={top} x2={xScale(tick)} y2={top + plotHeight} stroke="#f0ebe1" />
            <text x={xScale(tick)} y={height - 24} textAnchor="middle" fontSize="9" fill="#5b6b77">
              {tick}{tickSuffix}
            </text>
          </g>
        ))}
        <path d={band} fill="#1f4e8c" fillOpacity="0.12" />
        <path d={path} fill="none" stroke="#1f4e8c" strokeWidth="2.2" />
        <text x={left} y={top - 2} fontSize="9" fill="#5b6b77">
          {yLabel}
        </text>
        <text x={left + plotWidth} y={height - 6} textAnchor="end" fontSize="9" fill="#5b6b77">
          {xLabel}
        </text>
      </svg>
      </div>
    </div>
  );
}
