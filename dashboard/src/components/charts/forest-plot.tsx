"use client";

export function ForestPlot({
  rows,
  height = 260,
  xMin = 0.5,
  xMax = 2.0,
}: {
  rows: Array<{ label: string; estimate: number; low: number; high: number; p?: number }>;
  height?: number;
  xMin?: number;
  xMax?: number;
}) {
  const width = 620;
  const left = 150;
  const right = 130;
  const top = 16;
  const rowHeight = Math.min(46, (height - top - 28) / Math.max(rows.length, 1));
  const plotWidth = width - left - right;
  const scale = (value: number) =>
    left + ((Math.log(value) - Math.log(xMin)) / (Math.log(xMax) - Math.log(xMin))) * plotWidth;
  const ticks = [xMin, 0.75, 1, 1.25, 1.5].filter(
    (value, index, array) => array.indexOf(value) === index && value <= xMax + 1e-9,
  );
  return (
    <div className="overflow-x-auto scroll-thin">
      <div style={{ minWidth: 620 }}>
        <svg viewBox={`0 0 ${width} ${top + rows.length * rowHeight + 28}`} width="100%" height={height} role="img" aria-label="Forest plot">
        <line x1={left} y1={top - 6} x2={left} y2={top + rows.length * rowHeight + 4} stroke="#d9d3c7" />
        <line x1={left + plotWidth} y1={top - 6} x2={left + plotWidth} y2={top + rows.length * rowHeight + 4} stroke="#d9d3c7" />
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={scale(tick)} y1={top - 4} x2={scale(tick)} y2={top + rows.length * rowHeight + 4} stroke="#e7e1d5" strokeDasharray="2 4" />
            <text x={scale(tick)} y={top + rows.length * rowHeight + 18} textAnchor="middle" fontSize="9" fill="#5b6b77">
              {tick.toFixed(2)}
            </text>
          </g>
        ))}
        <line x1={scale(1)} y1={top - 8} x2={scale(1)} y2={top + rows.length * rowHeight + 6} stroke="#14212b" strokeWidth="1" />
        {rows.map((row, index) => {
          const y = top + index * rowHeight + rowHeight / 2;
          const isRight = row.estimate >= 1;
          return (
            <g key={row.label}>
              <text x={0} y={y + 3} fontSize="11" fill="#5b6b77">
                {row.label}
              </text>
              <line x1={scale(Math.max(row.low, xMin))} y1={y} x2={scale(Math.min(row.high, xMax))} y2={y} stroke="#1f4e8c" strokeWidth="2" />
              <rect
                x={Math.min(scale(row.estimate), scale(row.estimate)) - 4}
                y={y - 4}
                width={8}
                height={8}
                fill={isRight ? "#c26a3a" : "#0e6b5c"}
                stroke="#fff"
                strokeWidth={1}
              />
              <text x={width - 4} y={y + 3} textAnchor="end" fontSize="10" fill="#5b6b77" className="mono">
                {row.estimate.toFixed(2)} ({row.low.toFixed(2)}–{row.high.toFixed(2)})
              </text>
            </g>
          );
        })}
      </svg>
      </div>
    </div>
  );
}
