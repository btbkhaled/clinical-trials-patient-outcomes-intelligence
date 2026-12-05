"use client";

import { useMemo, useState } from "react";
import { Download, RotateCcw } from "lucide-react";

import { predictResponder, responderDefaults } from "@/lib/responder";
import { formatPercent } from "@/lib/utils";

const FEATURE_LABELS: Record<string, string> = {
  comi_0: "Baseline COMI",
  comi_6w: "6-week COMI",
  comi_change_6w: "6-week change",
  promis_0: "Baseline PROMIS PF",
  nrs_0: "Baseline pain NRS",
  age: "Age",
  female: "Female",
  depression: "Depression",
  fusion: "Fusion",
  complication: "Complication",
};

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  suffix,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  suffix?: string;
}) {
  return (
    <label className="block">
      <div className="flex items-center justify-between text-[10px] text-muted">
        <span>{label}</span>
        <span className="mono text-ink">
          {value}
          {suffix ?? ""}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-1 w-full"
      />
    </label>
  );
}

export function ResponderLab() {
  const [values, setValues] = useState({
    comi_0: responderDefaults.comi_0 ?? 8,
    comi_6w: responderDefaults.comi_6w ?? 7,
    promis_0: responderDefaults.promis_0 ?? 34,
    nrs_0: responderDefaults.nrs_0 ?? 6.6,
    age: responderDefaults.age ?? 62,
    female: responderDefaults.female ?? 1,
    depression: responderDefaults.depression ?? 0,
    fusion: responderDefaults.fusion ?? 0,
    complication: responderDefaults.complication ?? 0,
  });
  const result = useMemo(() => predictResponder(values), [values]);
  const set = (key: keyof typeof values, value: number) => setValues((current) => ({ ...current, [key]: value }));

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <div className="card p-4 lg:col-span-7">
        <div className="flex items-center justify-between">
          <div>
            <div className="eyebrow mb-1">Patient scenario</div>
            <h3 className="text-[13px] font-semibold text-ink">Baseline and 6-week response</h3>
          </div>
          <button
            type="button"
            className="btn h-8 px-2 text-[10px]"
            onClick={() =>
              setValues({
                comi_0: 8,
                comi_6w: 7,
                promis_0: 34,
                nrs_0: 6.6,
                age: 62,
                female: 1,
                depression: 0,
                fusion: 0,
                complication: 0,
              })
            }
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        </div>
        <div className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
          <Slider label="Baseline COMI" value={values.comi_0} min={4} max={10} step={0.1} onChange={(value) => set("comi_0", value)} />
          <Slider label="6-week COMI" value={values.comi_6w} min={0} max={10} step={0.1} onChange={(value) => set("comi_6w", value)} />
          <Slider label="Baseline PROMIS PF" value={values.promis_0} min={20} max={60} step={1} onChange={(value) => set("promis_0", value)} />
          <Slider label="Baseline pain NRS" value={values.nrs_0} min={0} max={10} step={0.1} onChange={(value) => set("nrs_0", value)} />
          <Slider label="Age" value={values.age} min={18} max={90} step={1} onChange={(value) => set("age", value)} suffix="y" />
          <div className="grid grid-cols-2 gap-2">
            {[
              ["female", "Female"],
              ["depression", "Depression"],
              ["fusion", "Fusion"],
              ["complication", "Complication"],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 rounded-md border border-line bg-white px-2.5 py-2 text-[10px] text-muted">
                <input
                  type="checkbox"
                  checked={values[key as keyof typeof values] === 1}
                  onChange={(event) => set(key as keyof typeof values, event.target.checked ? 1 : 0)}
                  className="h-3.5 w-3.5 accent-teal"
                />
                {label}
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="card p-4 lg:col-span-5">
        <div className="eyebrow mb-2">Predicted 12-month non-response</div>
        <div className="flex items-baseline gap-2">
          <span className="mono text-[2.4rem] leading-none text-terracotta">{formatPercent(result.probability, 1)}</span>
          <span className="text-[10px] text-muted">risk</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-paper">
          <div className="h-full rounded-full bg-terracotta" style={{ width: `${Math.max(2, result.probability * 100)}%` }} />
        </div>
        <div className="mt-2 flex items-center justify-between text-[10px] text-muted">
          <span>5th percentile {formatPercent(result.low, 1)}</span>
          <span>95th percentile {formatPercent(result.high, 1)}</span>
        </div>
        <p className="mt-2 text-[10px] leading-relaxed text-muted">
          The interval reflects model-parameter uncertainty from 200 bootstrap fits; it is not a prediction interval for
          an individual patient.
        </p>

        <div className="mt-4 border-t border-line pt-3">
          <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">What moves the prediction</div>
          <div className="mt-2 space-y-1.5">
            {result.contributions.map((row) => (
              <div key={row.feature}>
                <div className="flex items-center justify-between text-[10px] text-muted">
                  <span>{FEATURE_LABELS[row.feature] ?? row.feature}</span>
                  <span className="mono">{row.contribution > 0 ? "+" : ""}{row.contribution.toFixed(2)}</span>
                </div>
                <div className="mt-0.5 h-1 overflow-hidden rounded-full bg-paper">
                  <div
                    className={row.contribution > 0 ? "h-full rounded-full bg-terracotta" : "h-full rounded-full bg-teal"}
                    style={{ width: `${Math.min(100, Math.abs(row.contribution) * 28)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          className="btn mt-4 w-full text-[11px]"
          onClick={() => {
            const payload = { input: values, prediction: result, model: "logistic-calibrated", synthetic: true };
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = "responder-scenario.json";
            anchor.click();
            URL.revokeObjectURL(url);
          }}
        >
          <Download className="h-3.5 w-3.5" /> Export scenario JSON
        </button>
      </div>
    </div>
  );
}
