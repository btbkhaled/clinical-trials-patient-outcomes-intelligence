import { DecisionCurve, ModelCalibration, ModelRoc, ShapBars } from "@/components/model-charts";
import { Callout, ChartFrame, EvidenceBadge, MetricCard, MethodNote, PageHeader, Section } from "@/components/ui";
import { models } from "@/lib/data";
import { formatNumber, formatPercent } from "@/lib/utils";

export const metadata = {
  title: "Models & Prediction",
  description: "Responder prediction, calibration, decision curves and SHAP attribution.",
};

const prettyFeature: Record<string, string> = {
  comi_0: "Baseline COMI",
  comi_6w: "6-week COMI",
  comi_change_6w: "6-week COMI change",
  promis_0: "Baseline PROMIS PF",
  nrs_0: "Baseline pain NRS",
  age: "Age",
  female: "Female",
  depression: "Depression",
  fusion: "Fusion procedure",
  complication: "Complication",
};

export default function ModelsPage() {
  const logistic = models.responder.logistic_calibrated;
  const xgb = models.responder.xgboost;
  const rf = models.responder.random_forest;
  const rows = [
    { name: "Calibrated logistic", ...logistic, note: "Primary calculator model" },
    { name: "XGBoost", ...xgb, note: "Benchmark" },
    { name: "Random forest", ...rf, note: "Benchmark" },
  ];
  return (
    <div className="mx-auto max-w-[1380px]">
      <PageHeader
        eyebrow="Patients · prediction"
        title="Predicting who will not respond"
        description="A 12-month non-response model using baseline and 6-week change in the synthetic spine cohort. The point is not the number; it is the discipline around calibration, discrimination and decision utility."
        badges={
          <>
            <EvidenceBadge tier="SYNTHETIC" />
            <span className="chip">5-fold CV</span>
            <span className="chip">Target: COMI improvement &lt; 2</span>
            <span className="chip">No external validation</span>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="AUROC" value={logistic.auroc.toFixed(3)} note="Calibrated logistic, 5-fold CV" tone="teal" />
        <MetricCard label="AUPRC" value={logistic.auprc.toFixed(3)} note={`Prevalence ${formatPercent(logistic.prevalence, 1)}`} tone="cobalt" />
        <MetricCard label="Brier score" value={logistic.brier.toFixed(3)} note="Lower is better; calibration matters" tone="terracotta" />
        <MetricCard label="Calibration slope" value={logistic.calibration_slope.toFixed(2)} note="Values far from 1 indicate overconfidence" tone="ink" />
      </div>

      <Section title="Model leaderboard" description="Discrimination is similar across models; calibration is not.">
        <div className="card overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Model</th>
                <th>AUROC</th>
                <th>AUPRC</th>
                <th>Brier</th>
                <th>Calibration slope</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.name}>
                  <td className="text-[11px] font-medium text-ink">{row.name}</td>
                  <td className="mono text-[11px]">{row.auroc.toFixed(3)}</td>
                  <td className="mono text-[11px]">{row.auprc.toFixed(3)}</td>
                  <td className="mono text-[11px]">{row.brier.toFixed(3)}</td>
                  <td className="mono text-[11px]">{row.calibration_slope.toFixed(2)}</td>
                  <td className="text-[10px] text-muted">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <div className="grid gap-4 lg:grid-cols-12">
        <ChartFrame
          title="ROC curve"
          description="Discrimination is strong, but this is a synthetic cohort with a strong early-response signal."
          source="Calibrated logistic · 5-fold CV"
          className="lg:col-span-6"
        >
          <ModelRoc data={models} />
        </ChartFrame>
        <ChartFrame
          title="Calibration"
          description="The calibration curve is more informative than the slope here; the model is overconfident at the extremes."
          source="Deciles of predicted risk"
          className="lg:col-span-6"
        >
          <ModelCalibration data={models} />
        </ChartFrame>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <ChartFrame
          title="Decision curve analysis"
          description="Net benefit across decision thresholds. The model beats treat-all over most of the range, but the absolute benefit is small."
          source="XGBoost cross-validated predictions"
          className="lg:col-span-7"
        >
          <DecisionCurve data={models.decision_curve} />
        </ChartFrame>
        <ChartFrame
          title="SHAP attribution"
          description="Mean absolute SHAP value by feature. The 6-week COMI change dominates, as designed."
          source="XGBoost · synthetic cohort"
          className="lg:col-span-5"
        >
          <ShapBars data={models.shap_importance} />
        </ChartFrame>
      </div>

      <Section title="What would make this a real model?" description="The gap between a portfolio demonstration and a clinical prediction tool.">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {[
            ["External validation", "A prospective or external cohort with the same instruments, definitions and time windows."],
            ["Protocol and SAP", "Pre-specified predictors, outcome, handling of intercurrent events and analysis population."],
            ["Calibration and fairness", "Calibration-in-the-large, slope, subgroup performance and a pre-specified update strategy."],
            ["Clinical utility", "A decision-curve benefit that survives prospective evaluation and a clear action threshold."],
          ].map(([title, text]) => (
            <div key={title} className="card p-4">
              <div className="text-[11px] font-semibold text-ink">{title}</div>
              <p className="mt-1.5 text-[10px] leading-relaxed text-muted">{text}</p>
            </div>
          ))}
        </div>
      </Section>

      <div className="grid gap-4 lg:grid-cols-12">
        <Callout tone="danger" title="Not a clinical tool" className="lg:col-span-7">
          The model is trained on synthetic data. Its performance is optimistic by construction and says nothing about
          real patients. It must not be used for triage, treatment decisions, patient counselling or resource allocation.
        </Callout>
        <div className="lg:col-span-5">
          <MethodNote title="TRIPOD+AI alignment">
            The page reports the target population, outcome definition, predictors, sample size, cross-validation,
            discrimination, calibration and decision curves. It does not report external validation, prospective
            evaluation, fairness across real subgroups, or a formal risk-of-bias assessment — because those require real
            data and a protocol.
          </MethodNote>
        </div>
      </div>

      <div className="mt-4 card p-4">
        <div className="eyebrow mb-2">Feature names in the exported calculator</div>
        <div className="flex flex-wrap gap-1.5">
          {models.shap_importance.map((row) => (
            <span key={row.feature} className="chip">
              {prettyFeature[row.feature] ?? row.feature}
            </span>
          ))}
        </div>
        <p className="mt-2 text-[10px] text-muted">
          {formatNumber(logistic.n)} patients with observed 12-month COMI; {formatNumber(Math.round(logistic.n * logistic.prevalence))} non-responders.
        </p>
      </div>
    </div>
  );
}
