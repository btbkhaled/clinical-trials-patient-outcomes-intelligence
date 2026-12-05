import { ClassBars, CooccurrenceHeatmap, InstrumentBars, MetricTable, ProShareBars } from "@/components/endpoint-charts";
import { EndpointWorkbench } from "@/components/endpoint-workbench";
import { Heatmap, HeatmapLegend } from "@/components/charts/heatmap";
import { Callout, ChartFrame, EvidenceBadge, MetricCard, MethodNote, PageHeader, Section } from "@/components/ui";
import { endpointMetrics, endpoints } from "@/lib/data";
import { CLASS_COLORS, formatNumber, formatPercent } from "@/lib/utils";

export const metadata = {
  title: "Endpoints",
  description: "Endpoint taxonomy, classifier workbench and the PRO/ClinRO/PerfO landscape.",
};

const taxonomy = [
  ["PRO", "Patient-reported outcome", "Reported directly by the patient: questionnaire, diary, ePRO, rating scale."],
  ["ClinRO", "Clinician-reported outcome", "Assessed and reported by a clinician or trained rater."],
  ["ObsRO", "Observer-reported outcome", "Reported by a parent, caregiver or other non-clinician observer."],
  ["PerfO", "Performance outcome", "Standardised task or physical measurement performed by the patient."],
  ["Survival", "Time-to-event", "Time to revision, readmission, death or another censored event."],
  ["Biomarker", "Biomarker / laboratory", "Blood, serum, tissue, pharmacokinetic or other laboratory measurement."],
  ["Imaging", "Imaging", "MRI, CT, radiograph, ultrasound or other imaging endpoint."],
  ["Safety", "Safety / adverse events", "Adverse events, complications, infections, transfusions or harms."],
  ["Composite", "Composite endpoint", "Pre-specified combination of outcomes or responder index."],
  ["Other", "Other / administrative", "Resource use, cost, adherence, process or unclassifiable outcome."],
] as const;

export default function EndpointsPage() {
  const pro = endpoints.class_counts.find((row) => row.class === "PRO")?.n ?? 0;
  const labels = endpointMetrics.labels;
  const confusion: Record<string, Record<string, number>> = {};
  labels.forEach((row, rowIndex) => {
    confusion[row] = {};
    labels.forEach((column, columnIndex) => {
      confusion[row]![column] = endpointMetrics.confusion_matrix[rowIndex]?.[columnIndex] ?? 0;
    });
  });
  return (
    <div className="mx-auto max-w-[1380px]">
      <PageHeader
        eyebrow="Evidence · endpoints"
        title="What is actually being measured?"
        description="An endpoint taxonomy built from registry outcome text, a transparent classifier, and the distribution of patient-reported, clinician-reported and performance outcomes across 73,848 measures."
        badges={
          <>
            <EvidenceBadge tier="REAL · registry" />
            <EvidenceBadge tier="SYNTHETIC" label="weak labels + audited gold" />
            <span className="chip">73,848 outcomes</span>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Outcome measures" value={formatNumber(endpoints.total_outcomes)} note={`${formatNumber(endpoints.primary_outcomes)} primary · ${formatNumber(endpoints.secondary_outcomes)} secondary`} tone="teal" />
        <MetricCard label="PRO outcomes" value={formatPercent(pro / endpoints.total_outcomes, 1)} note={`${formatNumber(pro)} patient-reported measures`} tone="cobalt" />
        <MetricCard label="Classifier macro-F1" value={endpointMetrics.macro_f1.toFixed(3)} note={`${formatPercent(endpointMetrics.accuracy, 1)} accuracy on 270 audited outcomes`} tone="terracotta" />
        <MetricCard label="Training corpus" value={formatNumber(endpointMetrics.n_training_outcomes)} note="Weakly supervised rule labels; gold set is a separate audit" tone="ink" />
      </div>

      <Section title="Try the classifier" description="A local TF-IDF logistic model runs entirely in the browser. It is a screening aid, not an ontology.">
        <EndpointWorkbench />
      </Section>

      <Section title="Taxonomy" description="Ten classes, with explicit definitions and known ambiguity.">
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
          {taxonomy.map(([label, title, description]) => (
            <div key={label} className="card p-3.5">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ background: CLASS_COLORS[label] }} />
                <span className="mono text-[11px] font-medium text-ink">{label}</span>
              </div>
              <div className="mt-1 text-[11px] font-medium text-ink">{title}</div>
              <p className="mt-1 text-[10px] leading-relaxed text-muted">{description}</p>
            </div>
          ))}
        </div>
      </Section>

      <div className="grid gap-4 lg:grid-cols-12">
        <ChartFrame
          title="Endpoint classes across all outcomes"
          description="PRO dominates the corpus, but a large share of measures remain unclassified or administrative."
          source="Rule-based labels · 73,848 outcomes"
          className="lg:col-span-7"
        >
          <ClassBars data={endpoints.class_counts} />
        </ChartFrame>
        <ChartFrame
          title="PRO share by condition group"
          description="Primary and secondary outcomes behave differently; joint studies report more PROs overall."
          source="Keyword condition groups"
          className="lg:col-span-5"
        >
          <ProShareBars data={endpoints.pro_by_group} />
        </ChartFrame>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <ChartFrame
          title="Most frequent named instruments"
          description="Counts are keyword-based mentions in primary outcome text; they are not validated instrument usage."
          source="Primary outcomes only"
          className="lg:col-span-5"
        >
          <InstrumentBars data={endpoints.instruments} />
        </ChartFrame>
        <ChartFrame
          title="Endpoint co-occurrence"
          description="How often two endpoint classes appear together in the same trial's primary outcome set."
          source="Primary outcomes · pairwise counts"
          className="lg:col-span-7"
        >
          <CooccurrenceHeatmap data={endpoints.cooccurrence} />
        </ChartFrame>
      </div>

      <Section title="Classifier performance" description="The headline metric is macro-F1; per-class recall matters more for rare classes.">
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="card p-4 lg:col-span-5">
            <MetricTable metrics={endpointMetrics} />
            <p className="mt-3 text-[10px] leading-relaxed text-muted">
              Evaluated on 270 audited outcomes. The model was trained on weak rule labels, so this is not a clean
              independent test; it is a useful stress test of the taxonomy and the text signal.
            </p>
          </div>
          <ChartFrame
            title="Confusion matrix"
            description="Rows are audited labels; columns are model predictions. Off-diagonal cells are the taxonomy's hard cases."
            source="Gold set · 270 outcomes"
            className="lg:col-span-7"
          >
            <Heatmap rows={labels} columns={labels} values={confusion} format="integer" height={360} />
            <div className="mt-2 flex justify-end">
              <HeatmapLegend />
            </div>
          </ChartFrame>
        </div>
      </Section>

      <div className="grid gap-4 lg:grid-cols-12">
        <Callout tone="amber" title="What the classifier cannot do" className="lg:col-span-7">
          It cannot resolve ambiguous composite endpoints, infer the instrument behind a vague “clinical score”, or
          replace a coding manual. The audited gold set is single-annotator and rule-assisted; no inter-rater
          reliability is claimed. ObsRO has no training examples in this snapshot and is not predicted.
        </Callout>
        <div className="lg:col-span-5">
          <MethodNote title="Weak supervision and audit">
            Rules use an instrument dictionary, keyword phrases, exclusions and negation windows. A TF-IDF logistic
            model is trained on 73,848 rule-labeled outcomes. A stratified sample of 270 outcomes was reviewed against the
            taxonomy; rule accuracy was 76.3% and the model reached 87.0% accuracy / 0.772 macro-F1 on that audit. The
            dashboard's live model uses the same exported coefficients and vocabulary.
          </MethodNote>
        </div>
      </div>
    </div>
  );
}
