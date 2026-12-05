import { Download } from "lucide-react";

import { CountryBars, EnrollmentByPhase, SponsorDonut, YearPhaseStacked } from "@/components/landscape-charts";
import { TrialExplorer } from "@/components/trial-explorer";
import { ChartFrame, EvidenceBadge, MetricCard, MethodNote, PageHeader, Section } from "@/components/ui";
import { design, landscape, overview, trials } from "@/lib/data";
import { formatNumber, formatPercent } from "@/lib/utils";

export const metadata = {
  title: "Trial Landscape",
  description: "Explore 10,928 ClinicalTrials.gov studies: growth, phases, sponsors, geography and results.",
};

export default function LandscapePage() {
  return (
    <div className="mx-auto max-w-[1380px]">
      <PageHeader
        eyebrow="Evidence · real registry"
        title="The trial landscape"
        description="What the registry actually contains: 10,928 interventional musculoskeletal studies started between 2000 and 2026, with their design, sponsors, geography and results-posting behaviour."
        badges={
          <>
            <EvidenceBadge tier="REAL · registry" />
            <span className="chip">Snapshot 2026-12-05</span>
            <span className="chip">10,928 trials</span>
          </>
        }
        actions={
          <a className="btn text-[11px]" href="https://clinicaltrials.gov/data-api/api" target="_blank" rel="noreferrer">
            <Download className="h-3.5 w-3.5" /> API source
          </a>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Trials" value={formatNumber(landscape.total_trials)} note={`${landscape.year_min}–${landscape.year_max}`} tone="teal" />
        <MetricCard label="Median enrollment" value={formatNumber(landscape.enrollment.median)} unit="participants" note={`IQR ${formatNumber(landscape.enrollment.p25)}–${formatNumber(landscape.enrollment.p75)}`} tone="cobalt" />
        <MetricCard label="With posted results" value={formatPercent(overview.has_results_share, 1)} note={`${formatNumber(overview.with_results)} trials in this snapshot`} tone="terracotta" />
        <MetricCard label="Countries represented" value={formatNumber(landscape.country_total)} unit="countries" note="Top 25 shown below" tone="ink" />
      </div>

      <Section title="Search the registry" description="Full-text local search over titles, conditions, sponsors, countries and NCT IDs. No runtime API call.">
        <TrialExplorer trials={trials} />
      </Section>

      <div className="grid gap-4 lg:grid-cols-12">
        <ChartFrame
          title="Trial starts by year and phase"
          description="The phase mix is dominated by non-applicable and early-phase studies; phase 3 is a minority."
          source="ClinicalTrials.gov API v2 · 2000–2026"
          className="lg:col-span-8"
        >
          <YearPhaseStacked data={landscape.year_phase} />
        </ChartFrame>
        <ChartFrame
          title="Who runs the trials"
          description="Academic and other non-industry sponsors dominate the registry slice."
          source="Lead sponsor class"
          className="lg:col-span-4"
        >
          <SponsorDonut data={landscape.sponsor_counts} />
        </ChartFrame>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <ChartFrame
          title="Geographic footprint"
          description="Country counts are not mutually exclusive; a trial can list several countries."
          source="Locations module"
          className="lg:col-span-7"
        >
          <CountryBars data={landscape.country_counts} />
        </ChartFrame>
        <ChartFrame
          title="Median enrollment by phase"
          description="Phase 3 trials are larger, but the median remains modest."
          source="Enrollment count, where reported"
          className="lg:col-span-5"
        >
          <EnrollmentByPhase data={design.phase_enrollment} />
        </ChartFrame>
      </div>

      <div className="mt-4">
        <MethodNote title="How the registry slice was built">
          Eight condition queries were run against the ClinicalTrials.gov API v2 with an interventional-study and
          start-date filter. Results were deduplicated by NCT ID into a dated snapshot. Condition groups are keyword-based
          and approximate; they are not a formal ontology. Phase and sponsor labels are mapped from registry vocabulary.
          Results posting is measured as the presence of a results section, not as a publication or a quality judgment.
        </MethodNote>
      </div>
    </div>
  );
}
