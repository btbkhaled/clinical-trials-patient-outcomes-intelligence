import { ReportingCox, ReportingKm, ResultsByPhaseBars, ResultsBySponsorBars, SpiritBars } from "@/components/reporting-charts";
import { Callout, ChartFrame, EvidenceBadge, MetricCard, MethodNote, PageHeader, Section } from "@/components/ui";
import { reporting } from "@/lib/data";
import { formatNumber, formatPercent } from "@/lib/utils";

export const metadata = {
  title: "Reporting Quality",
  description: "Results posting, time to results and registry reporting completeness.",
};

const spiritItems = [
  "Official title",
  "Lead sponsor",
  "Study type",
  "Phase",
  "Eligibility sex",
  "Interventions",
  "Primary outcomes",
  "Secondary outcomes",
  "Enrollment",
  "Start date",
  "Completion date",
  "Allocation",
];

const equator = [
  ["SPIRIT", "Trial protocols", "Protocol content and registry items", "https://www.equator-network.org/reporting-guidelines/spirit-2013-statement-defining-standard-protocol-items-for-clinical-trials/"],
  ["CONSORT", "Randomised trials", "Minimum reporting set for parallel-group RCTs", "https://www.equator-network.org/reporting-guidelines/consort/"],
  ["CONSORT-PRO", "Trials with PROs", "PRO-specific reporting extensions", "https://www.equator-network.org/reporting-guidelines/consort-pro/"],
  ["STROBE", "Observational studies", "Cohort, case-control and cross-sectional studies", "https://www.equator-network.org/reporting-guidelines/strobe/"],
  ["TRIPOD+AI", "Prediction models", "Reporting for prediction models using AI", "https://www.equator-network.org/reporting-guidelines/tripod-statement/"],
];

export default function ReportingPage() {
  const km = reporting.km_summary;
  return (
    <div className="mx-auto max-w-[1380px]">
      <PageHeader
        eyebrow="Evidence · reporting"
        title="Registered is not the same as reported"
        description="Results posting is a visible, measurable gap. This page shows how often results appear, how long they take, and which registry fields are complete enough to audit."
        badges={
          <>
            <EvidenceBadge tier="REAL · registry" />
            <span className="chip">1,502 with results</span>
            <span className="chip">3,694 completed trials</span>
            <span className="chip">SPIRIT-like score</span>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="With posted results" value={formatPercent(reporting.has_results_share, 1)} note={`${formatNumber(reporting.with_results)} of 10,928 trials`} tone="teal" />
        <MetricCard label="Completed trials" value={formatNumber(reporting.completed)} note="Completion date on or before snapshot" tone="cobalt" />
        <MetricCard label="Results at 1 year" value={formatPercent(1 - km.at_1y, 1)} note="Kaplan–Meier estimate of posting by 1 year" tone="terracotta" />
        <MetricCard label="Results at 5 years" value={formatPercent(1 - km.at_5y, 1)} note="Still far from universal" tone="ink" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <ChartFrame
          title="Time from completion to results"
          description="Kaplan–Meier curve with censoring for completed trials that have not posted results by the snapshot date."
          source="REAL · registry completion and results dates"
          className="lg:col-span-6"
        >
          <ReportingKm data={reporting.km_curve} />
        </ChartFrame>
        <ChartFrame
          title="Predictors of posting"
          description="Penalized Cox model; hazard ratios above 1 mean faster posting. Effects are modest and registry-based."
          source="REAL · 95% CI"
          className="lg:col-span-6"
        >
          <ReportingCox data={reporting.cox} />
        </ChartFrame>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <ChartFrame
          title="Results by phase"
          description="Phase 3 and 4 trials are more likely to post results, but the gap is not a clean quality signal."
          source="REAL · share with a results section"
          className="lg:col-span-6"
        >
          <ResultsByPhaseBars data={reporting.results_by_phase} />
        </ChartFrame>
        <ChartFrame
          title="Results by sponsor"
          description="Industry-sponsored trials post results more often in this snapshot; confounding by phase and size is likely."
          source="REAL · lead sponsor class"
          className="lg:col-span-6"
        >
          <ResultsBySponsorBars data={reporting.results_by_sponsor} />
        </ChartFrame>
      </div>

      <Section title="Registry completeness" description="A transparent 12-item SPIRIT-like score, not a claim of protocol compliance.">
        <div className="grid gap-4 lg:grid-cols-12">
          <ChartFrame
            title="Mean score by phase"
            description="Scores reflect fields observable in the registry; a missing field may exist in the protocol but not be registered."
            source="REAL · 12 binary items"
            className="lg:col-span-7"
          >
            <SpiritBars data={reporting.spirit_by_phase} />
          </ChartFrame>
          <div className="card p-4 lg:col-span-5">
            <div className="eyebrow mb-2">The 12 items</div>
            <div className="grid grid-cols-2 gap-1.5">
              {spiritItems.map((item) => (
                <div key={item} className="rounded border border-line bg-paper/50 px-2 py-1.5 text-[10px] text-muted">
                  {item}
                </div>
              ))}
            </div>
            <div className="mt-3 border-t border-line pt-3">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-muted">Mean score</span>
                <span className="mono text-ink">{formatPercent(reporting.spirit_mean, 1)}</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px]">
                <span className="text-muted">Median score</span>
                <span className="mono text-ink">{formatPercent(reporting.spirit_median, 1)}</span>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section title="Trial audit cards" description="Twelve registry records across the SPIRIT-like score distribution. Score is not quality.">
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
          {reporting.audit_trials.map((trial) => (
            <a
              key={trial.nct_id}
              href={`https://clinicaltrials.gov/study/${trial.nct_id}`}
              target="_blank"
              rel="noreferrer"
              className="card p-3.5 transition hover:border-teal/30"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="mono text-[10px] text-cobalt">{trial.nct_id}</span>
                <span className={trial.has_results ? "chip chip-teal" : "chip"}>{trial.has_results ? "Results" : "No results"}</span>
              </div>
              <div className="mt-1.5 line-clamp-2 text-[11px] font-medium leading-snug text-ink">{trial.title}</div>
              <div className="mt-2 flex items-center justify-between text-[10px] text-muted">
                <span>{trial.phase}</span>
                <span className="mono">{formatPercent(trial.spirit_score, 0)} complete</span>
              </div>
            </a>
          ))}
        </div>
      </Section>

      <Section title="EQUATOR selector" description="The right reporting guideline depends on the design, not on the dashboard's preference.">
        <div className="card overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Guideline</th>
                <th>Design</th>
                <th>Use</th>
                <th>Link</th>
              </tr>
            </thead>
            <tbody>
              {equator.map(([name, design, use, url]) => (
                <tr key={name}>
                  <td className="text-[11px] font-medium text-ink">{name}</td>
                  <td className="text-[11px] text-muted">{design}</td>
                  <td className="text-[11px] text-muted">{use}</td>
                  <td>
                    <a className="link text-[10px]" href={url} target="_blank" rel="noreferrer">
                      Open
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <div className="grid gap-4 lg:grid-cols-12">
        <Callout tone="amber" title="Results presence is not results quality" className="lg:col-span-7">
          A posted results section can be incomplete, inconsistent or selectively reported. This page measures presence
          and timing, not the trustworthiness of the analysis. Linking registry records to publications and protocols
          would be the next step.
        </Callout>
        <div className="lg:col-span-5">
          <MethodNote title="Definitions">
            “With results” means the registry record contains a results section at the snapshot date. The time-to-results
            analysis uses completion date and results-first-post date, censoring at 2026-12-05. The SPIRIT-like score is
            a 12-item registry-completeness count, not a validated SPIRIT compliance instrument. Cox estimates are
            penalized and descriptive.
          </MethodNote>
        </div>
      </div>
    </div>
  );
}
