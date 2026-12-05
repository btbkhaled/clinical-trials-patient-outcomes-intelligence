"use client";

import { useMemo, useState } from "react";

import { BarChart } from "@/components/charts/bar-chart";
import { Heatmap, HeatmapLegend } from "@/components/charts/heatmap";
import type { MissingData } from "@/lib/types";
import { formatPercent } from "@/lib/utils";

const METHODS = ["Complete case", "Multiple imputation", "Delta-adjusted MI (δ=1)", "Delta-adjusted MI (δ=2)"];

export function MissingnessBars({ data }: { data: MissingData["by_outcome_visit"] }) {
  const rows = data.filter((row) => row.outcome === "COMI");
  return (
    <BarChart
      data={rows.map((row) => ({
        visit: row.visit_months === 0 ? "Baseline" : row.visit_months === 0.25 ? "6 weeks" : `${row.visit_months} months`,
        missing: row.missing_fraction,
      }))}
      series={[{ key: "missing", label: "Missing", color: "#c26a3a" }]}
      xKey="visit"
      height={240}
      yFormatter={(value) => `${Math.round(value * 100)}%`}
    />
  );
}

export function BiasHeatmap({ data }: { data: MissingData["simulation"]["rows"] }) {
  const rows = METHODS;
  const columns = Array.from(new Set(data.map((row) => `${row.mechanism} ${Math.round(row.rate * 100)}%`)));
  const values: Record<string, Record<string, number>> = {};
  for (const method of rows) {
    values[method] = {};
    for (const column of columns) {
      const [mechanism, rate] = column.split(" ");
      const row = data.find(
        (item) => item.method === method && item.mechanism === mechanism && Math.round(item.rate * 100) === Number(rate?.replace("%", "")),
      );
      values[method]![column] = row ? row.bias : 0;
    }
  }
  return (
    <div>
      <Heatmap rows={rows} columns={columns} values={values} format="decimal" height={300} color="#1f4e8c" showZero />
      <div className="mt-2 flex justify-end">
        <HeatmapLegend low="negative bias" high="positive bias" color="#1f4e8c" />
      </div>
    </div>
  );
}

export function MissingLab({ data }: { data: MissingData["simulation"]["rows"] }) {
  const [mechanism, setMechanism] = useState("MAR");
  const [rate, setRate] = useState(0.35);
  const [method, setMethod] = useState("Multiple imputation");
  const scenario = useMemo(
    () => data.filter((row) => row.mechanism === mechanism && Math.abs(row.rate - rate) < 0.01),
    [data, mechanism, rate],
  );
  const selected = scenario.find((row) => row.method === method) ?? scenario[0];
  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <div className="card p-4 lg:col-span-5">
        <div className="eyebrow mb-2">Missing-data lab</div>
        <div className="space-y-3">
          <label className="block text-[11px] text-muted">
            Mechanism
            <select className="input mt-1" value={mechanism} onChange={(event) => setMechanism(event.target.value)}>
              {["MCAR", "MAR", "MNAR"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="block text-[11px] text-muted">
            Missingness at 12 months: <span className="mono text-ink">{Math.round(rate * 100)}%</span>
            <input
              type="range"
              min={20}
              max={35}
              step={15}
              value={Math.round(rate * 100)}
              onChange={(event) => setRate(Number(event.target.value) / 100)}
              className="mt-1 w-full"
            />
          </label>
          <label className="block text-[11px] text-muted">
            Estimator
            <select className="input mt-1" value={method} onChange={(event) => setMethod(event.target.value)}>
              {METHODS.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-md border border-line bg-paper/60 p-2.5">
            <div className="text-[9px] uppercase tracking-[0.1em] text-muted">Bias</div>
            <div className="mono mt-1 text-sm text-ink">{selected ? selected.bias.toFixed(3) : "—"}</div>
          </div>
          <div className="rounded-md border border-line bg-paper/60 p-2.5">
            <div className="text-[9px] uppercase tracking-[0.1em] text-muted">Coverage</div>
            <div className="mono mt-1 text-sm text-ink">{selected ? formatPercent(selected.coverage, 0) : "—"}</div>
          </div>
          <div className="rounded-md border border-line bg-paper/60 p-2.5">
            <div className="text-[9px] uppercase tracking-[0.1em] text-muted">CI width</div>
            <div className="mono mt-1 text-sm text-ink">{selected ? selected.mean_ci_width.toFixed(2) : "—"}</div>
          </div>
        </div>
        <p className="mt-3 text-[10px] leading-relaxed text-muted">
          The true mean is fixed at {selected?.true_mean.toFixed(2) ?? "—"}. The “best” method depends on an untestable
          missingness assumption; no estimator is universally safe.
        </p>
      </div>
      <div className="card p-4 lg:col-span-7">
        <div className="flex items-center justify-between">
          <div>
            <div className="eyebrow mb-1">Method comparison</div>
            <h3 className="text-[13px] font-semibold text-ink">{mechanism} · {Math.round(rate * 100)}% missing</h3>
          </div>
          <span className="chip chip-cobalt">{selected?.true_mean.toFixed(2) ?? "—"} true mean</span>
        </div>
        <div className="mt-3">
          <BarChart
            data={scenario.map((row) => ({ method: row.method.replace("Delta-adjusted MI", "δ-MI"), bias: row.bias, coverage: row.coverage }))}
            series={[{ key: "bias", label: "Bias", color: "#c26a3a" }]}
            xKey="method"
            height={250}
            layout="vertical"
            yFormatter={(value) => value.toFixed(2)}
          />
        </div>
        <p className="mt-2 text-[10px] leading-relaxed text-muted">
          Bias is the average estimate minus the known true mean across 200 replications. Coverage is the share of 95%
          intervals that contain the truth.
        </p>
      </div>
    </div>
  );
}
