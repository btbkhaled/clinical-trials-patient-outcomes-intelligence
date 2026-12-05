"use client";

import { cn } from "@/lib/utils";

export function UpsetPlot({
  patterns,
  labels,
}: {
  patterns: Array<{ pattern: string; n: number }>;
  labels: string[];
}) {
  const max = Math.max(...patterns.map((row) => row.n), 1);
  return (
    <div className="space-y-3">
      <div className="flex items-end gap-2 border-b border-line pb-2">
        {patterns.map((row) => (
          <div key={row.pattern} className="flex flex-1 flex-col items-center gap-1">
            <div className="mono text-[10px] text-muted">{row.n}</div>
            <div
              className="w-full rounded-t-sm bg-cobalt/75"
              style={{ height: `${Math.max(4, (row.n / max) * 90)}px` }}
              title={`${row.pattern}: ${row.n} patients`}
            />
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        {patterns.map((row) => (
          <div key={row.pattern} className="flex flex-1 flex-col items-center gap-1">
            {labels.map((label, index) => (
              <div key={label} className="flex w-full items-center justify-center gap-1">
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    row.pattern[index] === "1" ? "bg-ink" : "bg-line",
                  )}
                  title={`${label}: ${row.pattern[index] === "1" ? "observed" : "missing"}`}
                />
                <span className="hidden text-[8px] text-muted xl:inline">{label}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="text-[10px] text-muted">
        Each column is a visit pattern; filled dots indicate observed visits. Bars show the number of patients.
      </div>
    </div>
  );
}
