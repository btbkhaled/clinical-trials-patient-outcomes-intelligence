import { AllocationBars, ArmsBars, MaskingBars, ModelDonut, PhaseEnrollmentBars } from "@/components/design-charts";
import { Callout, ChartFrame, EvidenceBadge, MetricCard, MethodNote, PageHeader, Section } from "@/components/ui";
import { design } from "@/lib/data";
import { formatNumber, formatPercent } from "@/lib/utils";

export const metadata = {
  title: "Study Design",
  description: "Allocation, masking, arms and enrollment across the registry slice.",
};

export default function DesignPage() {
  const total = Object.values(design.allocation_counts).reduce((sum, value) => sum + value, 0);
  const randomized = design.allocation_counts.RANDOMIZED ?? 0;
  const masked = (design.masking_counts.SINGLE ?? 0) + (design.masking_counts.DOUBLE ?? 0) + (design.masking_counts.TRIPLE ?? 0) + (design.masking_counts.QUADRUPLE ?? 0);
  return (
    <div className="mx-auto max-w-[1380px]">
      <PageHeader
        eyebrow="Evidence · real registry"
        title="How the trials are built"
        description="Allocation, masking, arms and enrollment are the structural choices that determine what a trial can answer. This page reads those choices directly from registry metadata."
        badges={
          <>
            <EvidenceBadge tier="REAL · registry" />
            <span className="chip">10,928 trials</span>
            <span className="chip">Registry design fields</span>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Randomized" value={formatPercent(randomized / total, 1)} note={`${formatNumber(randomized)} trials report randomized allocation`} tone="teal" />
        <MetricCard label="Masked" value={formatPercent(masked / total, 1)} note="Single, double, triple or quadruple masking" tone="cobalt" />
        <MetricCard label="Parallel design" value={formatPercent((design.intervention_model_counts.PARALLEL ?? 0) / total, 1)} note="The dominant intervention model" tone="terracotta" />
        <MetricCard label="Two-arm trials" value={formatNumber(design.arms.find((row) => row.arms === 2)?.n ?? 0)} note="Most common arm count" tone="ink" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <ChartFrame
          title="Allocation"
          description="Randomized allocation is reported for most trials, but a substantial minority is non-randomized or missing."
          source="Design information module"
          className="lg:col-span-4"
        >
          <AllocationBars data={design.allocation_counts} />
        </ChartFrame>
        <ChartFrame
          title="Masking"
          description="Masking is common but not universal; open-label and missing designs remain visible."
          source="Masking information module"
          className="lg:col-span-4"
        >
          <MaskingBars data={design.masking_counts} />
        </ChartFrame>
        <ChartFrame
          title="Intervention model"
          description="Parallel-group designs dominate; crossover and factorial studies are rare."
          source="Design information module"
          className="lg:col-span-4"
        >
          <ModelDonut data={design.intervention_model_counts} />
        </ChartFrame>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <ChartFrame
          title="Enrollment by phase"
          description="Means are pulled upward by a small number of very large studies; medians are more representative."
          source="Enrollment count, where reported"
          className="lg:col-span-8"
        >
          <PhaseEnrollmentBars data={design.phase_enrollment} />
        </ChartFrame>
        <ChartFrame
          title="Arm count"
          description="Two-arm parallel trials are the modal design; single-group studies are the second largest group."
          source="Arm groups module"
          className="lg:col-span-4"
        >
          <ArmsBars data={design.arms} />
        </ChartFrame>
      </div>

      <Section title="Design decoder" description="Three fields that are easy to overread.">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="card p-4">
            <div className="eyebrow mb-2 text-teal">Allocation</div>
            <p className="text-xs leading-relaxed text-muted">
              “Randomized” describes the intended allocation method. It does not tell us whether the randomization was
              concealed, whether the analysis respected it, or whether the trial was adequately powered.
            </p>
          </div>
          <div className="card p-4">
            <div className="eyebrow mb-2 text-cobalt">Masking</div>
            <p className="text-xs leading-relaxed text-muted">
              “Double” can mean different things across registries and specialties. Masking reduces some biases but does
              not make a trial unbiased, and it is often impossible for surgical or behavioural interventions.
            </p>
          </div>
          <div className="card p-4">
            <div className="eyebrow mb-2 text-terracotta">Enrollment</div>
            <p className="text-xs leading-relaxed text-muted">
              Enrollment is a planned or actual count, not a measure of evidence quality. A large trial with a
              surrogate endpoint can be less informative than a small trial with a patient-important outcome.
            </p>
          </div>
        </div>
      </Section>

      <div className="grid gap-4 lg:grid-cols-12">
        <Callout tone="cobalt" title="What this page does not tell you" className="lg:col-span-7">
          Registry design fields are self-reported and can be incomplete or inconsistent. We do not infer risk of bias,
          methodological quality or protocol adherence from them. A separate reporting-completeness score is shown on
          the Reporting Quality page.
        </Callout>
        <div className="lg:col-span-5">
          <MethodNote title="Mapping and denominators">
            Phase labels are mapped from the registry vocabulary. Percentages use all 10,928 trials as the denominator,
            including trials with missing design fields. Allocation and masking categories are shown as reported, not
            harmonized beyond capitalization. Arm counts are the number of arm groups listed in the registry record.
          </MethodNote>
        </div>
      </div>
    </div>
  );
}
