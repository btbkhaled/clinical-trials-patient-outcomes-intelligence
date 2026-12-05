"use client";

import { BarChart } from "@/components/charts/bar-chart";
import { CalibrationPlot } from "@/components/charts/calibration-plot";
import { LineChart } from "@/components/charts/line-chart";
import { RocChart } from "@/components/charts/roc-chart";
import type { ModelsData } from "@/lib/types";

export function ModelRoc({ data }: { data: ModelsData }) {
  const logistic = data.responder.logistic_calibrated;
  return <RocChart data={logistic.roc} auc={logistic.auroc} height={280} />;
}

export function ModelCalibration({ data }: { data: ModelsData }) {
  return <CalibrationPlot data={data.responder.logistic_calibrated.calibration_curve} height={280} />;
}

export function DecisionCurve({ data }: { data: ModelsData["decision_curve"] }) {
  return (
    <LineChart
      data={data.map((row) => ({ x: row.threshold, model: row.model, all: row.treat_all, none: row.treat_none }))}
      series={[
        { key: "model", label: "XGBoost", color: "#0e6b5c" },
        { key: "all", label: "Treat all", color: "#c26a3a", dashed: true },
        { key: "none", label: "Treat none", color: "#b9b1a2", dashed: true },
      ]}
      height={280}
      xFormatter={(value) => `${Math.round(Number(value) * 100)}%`}
      yFormatter={(value) => value.toFixed(2)}
      showLegend
    />
  );
}

export function ShapBars({ data }: { data: ModelsData["shap_importance"] }) {
  return (
    <BarChart
      data={data.map((row) => ({ feature: row.feature, value: row.mean_abs_shap }))}
      series={[{ key: "value", label: "Mean |SHAP|", color: "#1f4e8c" }]}
      xKey="feature"
      height={280}
      layout="vertical"
      yFormatter={(value) => value.toFixed(2)}
    />
  );
}
