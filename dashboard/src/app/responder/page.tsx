import { ResponderLab } from "@/components/responder-lab";
import { Callout, EvidenceBadge, MetricCard, MethodNote, PageHeader, Section } from "@/components/ui";
import { models } from "@/lib/data";
import { formatNumber, formatPercent } from "@/lib/utils";

export const metadata = {
  title: "Responder Lab",
  description: "Interactive 12-month non-response calculator with bootstrap uncertainty.",
};

export default function ResponderPage() {
  const logistic = models.responder.logistic_calibrated;
  const thresholds = models.threshold_metrics;
  return (
    <div className="mx-auto max-w-[1380px]">
      <PageHeader
        eyebrow="Patients · illustrative calculator"
        title="A responder scenario, with the caveats attached"
        description="Move the baseline and 6-week inputs to see how a calibrated logistic model updates its 12-month non-response risk. The model is synthetic, not externally validated, and not a clinical tool."
        badges={
          <>
            <EvidenceBadge tier="ILLUSTRATIVE" />
            <span className="chip chip-terracotta">SYNTHETIC training data</span>
            <span className="chip">200 bootstrap fits</span>
            <span className="chip">No PHI</span>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Model AUROC" value={logistic.auroc.toFixed(3)} note="5-fold cross-validation" tone="teal" />
        <MetricCard label="Non-response prevalence" value={formatPercent(logistic.prevalence, 1)} note={`${formatNumber(logistic.n)} synthetic patients`} tone="cobalt" />
        <MetricCard label="Brier score" value={logistic.brier.toFixed(3)} note="Probability accuracy, not just ranking" tone="terracotta" />
        <MetricCard label="Bootstrap models" value="200" note="Used for the parameter-uncertainty band" tone="ink" />
      </div>

      <Section title="Scenario" description="The calculator uses baseline COMI, 6-week COMI, baseline PROMIS PF, baseline pain NRS, age, sex, depression, fusion and complication.">
        <ResponderLab />
      </Section>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="card p-4 lg:col-span-7">
          <div className="eyebrow mb-2">Threshold behaviour</div>
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Threshold</th>
                  <th>Sensitivity</th>
                  <th>Specificity</th>
                  <th>PPV</th>
                  <th>NPV</th>
                  <th>Flagged</th>
                </tr>
              </thead>
              <tbody>
                {thresholds.map((row) => (
                  <tr key={row.threshold}>
                    <td className="mono text-[11px]">{formatPercent(row.threshold, 0)}</td>
                    <td className="mono text-[11px]">{formatPercent(row.sensitivity, 0)}</td>
                    <td className="mono text-[11px]">{formatPercent(row.specificity, 0)}</td>
                    <td className="mono text-[11px]">{formatPercent(row.ppv, 0)}</td>
                    <td className="mono text-[11px]">{formatPercent(row.npv, 0)}</td>
                    <td className="mono text-[11px]">{formatNumber(row.flagged)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-muted">
            Threshold metrics are computed from XGBoost cross-validated predictions, not from the logistic calculator.
            They show the trade-off, not a recommended action threshold.
          </p>
        </div>
        <div className="space-y-3 lg:col-span-5">
          <Callout tone="danger" title="Not for clinical use">
            This calculator must not be used to triage, counsel, select or withhold treatment. It is a portfolio
            demonstration on synthetic data with no external validation, no prospective evaluation and no regulatory
            review.
          </Callout>
          <MethodNote title="Model card">
            Target: non-response at 12 months, defined as a COMI improvement below 2 points. Predictors: baseline COMI,
            6-week COMI, 6-week change, baseline PROMIS PF, baseline pain NRS, age, sex, depression, fusion and
            complication. Validation: 5-fold stratified cross-validation with nested Platt calibration. The calibration
            slope is far from 1, which signals overconfidence; the calibration curve is shown on the Models page. The
            bootstrap band reflects parameter uncertainty only.
          </MethodNote>
        </div>
      </div>
    </div>
  );
}
