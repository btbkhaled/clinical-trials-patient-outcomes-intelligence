import { ComiFan, CoxForest, KmCurve, ResponseDonut, Spaghetti } from "@/components/trajectory-charts";
import { Callout, ChartFrame, EvidenceBadge, MetricCard, MethodNote, PageHeader, Section } from "@/components/ui";
import { trajectories } from "@/lib/data";
import { formatNumber, formatPercent } from "@/lib/utils";

export const metadata = {
  title: "Trajectories",
  description: "Mixed-effects COMI trajectories, MCID response and time-to-response in a synthetic cohort.",
};

export default function TrajectoriesPage() {
  const mixed = trajectories.mixed_model;
  const keyEffects = ["Intercept", "baseline_z", "age_z", "female", "depression", "fusion", "complication"];
  return (
    <div className="mx-auto max-w-[1380px]">
      <PageHeader
        eyebrow="Patients · longitudinal"
        title="Recovery is not one curve"
        description="A longitudinal view of the synthetic spine cohort: mean trajectories, individual variation, mixed-effects estimates and time to clinically important improvement."
        badges={
          <>
            <EvidenceBadge tier="SYNTHETIC" />
            <span className="chip">2,000 spine patients</span>
            <span className="chip">6 visits · 24 months</span>
            <span className="chip">MCID = 2 COMI points</span>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Spine observations" value={formatNumber(mixed.n_observations)} note={`${formatNumber(mixed.n_patients)} patients with observed COMI`} tone="teal" />
        <MetricCard label="Median time to MCID" value={trajectories.kaplan_meier.summary.median_time_to_mcid?.toFixed(0) ?? "—"} unit="months" note={`${formatPercent(trajectories.kaplan_meier.summary.survival_at_24m, 1)} still without MCID at 24m`} tone="cobalt" />
        <MetricCard label="Intraclass correlation" value={mixed.icc.toFixed(2)} note="Between-patient share of total variance" tone="terracotta" />
        <MetricCard label="Mixed model" value={mixed.converged ? "Converged" : "Check"} note="Random-intercept MMRM with visit-specific means" tone="ink" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <ChartFrame
          title="Mean COMI trajectory"
          description="Rapid improvement to three months, then a plateau. The band is a 95% confidence interval for the mean."
          source="SYNTHETIC · observed values"
          className="lg:col-span-7"
        >
          <ComiFan data={trajectories.means} />
        </ChartFrame>
        <ChartFrame
          title="MCID response mix"
          description="Response is defined as a COMI improvement of at least 2 points at the last observed visit."
          source="SYNTHETIC · latent response classes"
          className="lg:col-span-5"
        >
          <ResponseDonut counts={trajectories.observed_response_counts} />
        </ChartFrame>
      </div>

      <Section title="Individual trajectories" description="A random sample of 140 patients. Colour encodes observed 12-month response; missing visits are gaps.">
        <ChartFrame
          title="Patient ribbons"
          description="The mean is a summary, not a promise: some patients never reach MCID, and some improve late."
          source="SYNTHETIC · sample of 140"
          footer={
            <div className="flex flex-wrap gap-2">
              {Object.entries({ "Strong response": "#0e6b5c", Response: "#1f4e8c", "No MCID": "#c26a3a", Unknown: "#b9b1a2" }).map(([label, color]) => (
                <span key={label} className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
                  {label}
                </span>
              ))}
            </div>
          }
        >
          <Spaghetti data={trajectories.sample} />
        </ChartFrame>
      </Section>

      <div className="grid gap-4 lg:grid-cols-12">
        <ChartFrame
          title="Time to MCID"
          description="Kaplan–Meier curve for the first observed COMI improvement of at least 2 points."
          source="SYNTHETIC · n = 1,947 with follow-up"
          className="lg:col-span-6"
        >
          <KmCurve data={trajectories.kaplan_meier.curve} />
        </ChartFrame>
        <ChartFrame
          title="Cox model for time to MCID"
          description="Hazard ratios are close to 1; the latent response class dominates, and it is not observed in real data."
          source="Penalized Cox model · 95% CI"
          className="lg:col-span-6"
        >
          <CoxForest data={trajectories.cox.rows} />
        </ChartFrame>
      </div>

      <Section title="Mixed-effects estimates" description="The primary longitudinal model uses visit-specific means and a random intercept, with covariate adjustment.">
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="card overflow-x-auto lg:col-span-7">
            <table className="table">
              <thead>
                <tr>
                  <th>Term</th>
                  <th>Estimate</th>
                  <th>95% CI</th>
                  <th>p</th>
                </tr>
              </thead>
              <tbody>
                {keyEffects.map((name) => {
                  const effect = mixed.fixed_effects[name];
                  if (!effect) return null;
                  return (
                    <tr key={name}>
                      <td className="mono text-[10px] text-ink">{name}</td>
                      <td className="mono text-[11px]">{effect.estimate.toFixed(3)}</td>
                      <td className="mono text-[10px] text-muted">
                        {effect.ci_low.toFixed(2)} – {effect.ci_high.toFixed(2)}
                      </td>
                      <td className="mono text-[10px] text-muted">{effect.p_value < 0.001 ? "<0.001" : effect.p_value.toFixed(3)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="space-y-3 lg:col-span-5">
            <div className="card p-4">
              <div className="eyebrow mb-1">Model</div>
              <p className="mono text-[10px] leading-relaxed text-muted">{mixed.formula}</p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <div className="text-muted">Random-effect variance</div>
                  <div className="mono text-ink">{mixed.random_effect_variance.toFixed(3)}</div>
                </div>
                <div>
                  <div className="text-muted">Residual variance</div>
                  <div className="mono text-ink">{mixed.residual_variance.toFixed(3)}</div>
                </div>
                <div>
                  <div className="text-muted">Log-likelihood</div>
                  <div className="mono text-ink">{mixed.log_likelihood.toFixed(1)}</div>
                </div>
                <div>
                  <div className="text-muted">Observations</div>
                  <div className="mono text-ink">{formatNumber(mixed.n_observations)}</div>
                </div>
              </div>
            </div>
            <Callout tone="amber" title="The response classes are synthetic">
              The response distribution is generated by the simulation. It is useful for testing methods, not for
              estimating real-world response rates.
            </Callout>
          </div>
        </div>
      </Section>

      <div className="grid gap-4 lg:grid-cols-12">
        <Callout tone="cobalt" title="What the model estimates" className="lg:col-span-7">
          The model estimates visit-specific mean COMI under a missing-at-random assumption. It does not estimate a
          causal treatment effect, and it does not identify who will respond. The Cox model has weak discrimination
          because response class is latent.
        </Callout>
        <div className="lg:col-span-5">
          <MethodNote title="Estimand and missing data">
            The estimand is the mean COMI at each scheduled visit in the operated cohort. Intercurrent events such as
            dropout are handled by the MAR-based mixed model; a delta-adjusted multiple-imputation sensitivity analysis
            is shown on the Missing Data page. MCID is a 2-point COMI improvement, with a 2.5-point sensitivity check
            described in the SAP. No causal claim is made.
          </MethodNote>
        </div>
      </div>
    </div>
  );
}
