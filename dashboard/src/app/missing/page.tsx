import { BiasHeatmap, MissingLab, MissingnessBars } from "@/components/missing-charts";
import { UpsetPlot } from "@/components/charts/upset-plot";
import { Callout, ChartFrame, EvidenceBadge, MetricCard, MethodNote, PageHeader, Section } from "@/components/ui";
import { missing } from "@/lib/data";
import { formatNumber, formatPercent } from "@/lib/utils";

export const metadata = {
  title: "Missing Data",
  description: "Missingness patterns, MCAR/MAR/MNAR simulations and estimator bias.",
};

export default function MissingPage() {
  const patternLabels = ["BL", "6w", "3m", "6m", "12m", "24m"];
  const patterns = missing.patterns.slice(0, 8);
  const missing12 = missing.by_outcome_visit.find((row) => row.outcome === "COMI" && row.visit_months === 12)?.missing_fraction ?? 0;
  return (
    <div className="mx-auto max-w-[1380px]">
      <PageHeader
        eyebrow="Patients · missing data"
        title="The data that are not there"
        description={`${formatPercent(missing12, 1)} of 12-month COMI observations are missing in the synthetic cohort. This page shows the patterns, the mechanisms that could have produced them, and what each estimator does to the answer.`}
        badges={
          <>
            <EvidenceBadge tier="SYNTHETIC" />
            <span className="chip">200 replications</span>
            <span className="chip">24 scenarios</span>
            <span className="chip">MCAR · MAR · MNAR</span>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Missing at 12 months" value={formatPercent(missing12, 1)} unit="" note="Spine cohort; COMI observations" tone="terracotta" />
        <MetricCard label="Complete cases" value={formatNumber(missing.complete_cases)} note={`${formatNumber(missing.patients)} patients in the spine cohort`} tone="cobalt" />
        <MetricCard label="Simulation replications" value={formatNumber(missing.simulation.replications)} note="Per scenario, with known ground truth" tone="teal" />
        <MetricCard label="Scenarios" value={formatNumber(missing.simulation.scenarios)} note="3 mechanisms × 2 missingness rates × 4 estimators" tone="ink" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <ChartFrame
          title="Missingness by visit"
          description="Attrition is monotone for some patients and intermittent for others; both are present."
          source="SYNTHETIC · observed COMI"
          className="lg:col-span-5"
        >
          <MissingnessBars data={missing.by_outcome_visit} />
        </ChartFrame>
        <ChartFrame
          title="Observed visit patterns"
          description="Each column is a pattern of observed visits; the bar is the number of patients with that pattern."
          source="SYNTHETIC · spine cohort"
          className="lg:col-span-7"
        >
          <UpsetPlot patterns={patterns} labels={patternLabels} />
        </ChartFrame>
      </div>

      <Section title="What missingness does to the estimate" description="Bias is measured against the known full-data mean; coverage is the share of 95% intervals containing it.">
        <div className="grid gap-4 lg:grid-cols-12">
          <ChartFrame
            title="Bias by mechanism and estimator"
            description="Complete-case analysis is unbiased under MCAR, biased under MAR/MNAR. Multiple imputation helps under MAR but not automatically under MNAR."
            source="200 replications per cell"
            className="lg:col-span-8"
          >
            <BiasHeatmap data={missing.simulation.rows} />
          </ChartFrame>
          <div className="space-y-3 lg:col-span-4">
            <Callout tone="amber" title="No free lunch">
              Missing-data mechanisms are not identifiable from observed data. A MAR model can be wrong; a delta
              adjustment can overcorrect. The honest output is a sensitivity analysis, not a single “corrected” number.
            </Callout>
            <div className="card p-4">
              <div className="eyebrow mb-2">Headline patterns</div>
              <ul className="space-y-2 text-[11px] leading-relaxed text-muted">
                <li>MCAR: complete case and MI are approximately unbiased.</li>
                <li>MAR: complete case is biased; MI recovers most of the truth.</li>
                <li>MNAR: MI remains biased; delta adjustment trades bias for assumption.</li>
                <li>δ = 1 is closer than δ = 2 in this simulation; the right δ is not known in practice.</li>
              </ul>
            </div>
          </div>
        </div>
      </Section>

      <Section title="Try the missing-data lab" description="Change the mechanism, rate and estimator to see bias, coverage and interval width.">
        <MissingLab data={missing.simulation.rows} />
      </Section>

      <div className="grid gap-4 lg:grid-cols-12">
        <Callout tone="cobalt" title="What this simulation is — and is not" className="lg:col-span-7">
          The simulation uses a known synthetic truth, which lets us measure bias and coverage directly. It is a methods
          demonstration, not an estimate of missingness in any real hospital or registry. Real missingness also depends
          on discharge patterns, questionnaire logistics and patient burden, which are only crudely represented here.
        </Callout>
        <div className="lg:col-span-5">
          <MethodNote title="Estimators and assumptions">
            Complete case uses patients with observed 12-month COMI. Multiple imputation uses 10 imputations from a
            linear model with baseline, 3-month, 6-month, age, sex, depression, fusion and complication, with Rubin's
            rules. Delta-adjusted MI adds δ × missingness fraction to the imputed mean as a sensitivity analysis. MMRM is
            the primary longitudinal model on the Trajectories page. No method is presented as universally preferred.
          </MethodNote>
        </div>
      </div>
    </div>
  );
}
