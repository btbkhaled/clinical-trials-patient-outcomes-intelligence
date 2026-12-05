import { CalibrationScatter, CorrelationHeatmap, EproCompliance, OutcomeTrajectory } from "@/components/proms-charts";
import { Callout, ChartFrame, EvidenceBadge, MetricCard, MethodNote, PageHeader, Section } from "@/components/ui";
import { proms } from "@/lib/data";
import { formatNumber } from "@/lib/utils";

export const metadata = {
  title: "PROMs & ePROs",
  description: "Patient-reported outcome instruments, synthetic trajectories and calibration anchors.",
};

const outcomeLabels: Record<string, string> = {
  COMI: "COMI (0–10, lower better)",
  EQ5D_INDEX: "EQ-5D-5L index (0–1, higher better)",
  EQ_VAS: "EQ-VAS (0–100, higher better)",
  PROMIS_PF: "PROMIS PF T-score (higher better)",
  PAIN_NRS: "Pain NRS (0–10, lower better)",
  SATISFACTION: "Satisfaction (1–5, higher better)",
};

const instruments = [
  ["COMI", "Core Outcome Measures Index", "0–10, lower better", "Spine-specific; pain, function, symptom-specific well-being, QoL, disability."],
  ["EQ-5D-5L index", "EuroQol five-dimension", "0–1, higher better", "Generic health utility; dimensions mobility, self-care, usual activities, pain, anxiety."],
  ["EQ-VAS", "EuroQol visual analogue scale", "0–100, higher better", "Global self-rated health."],
  ["PROMIS PF", "PROMIS Physical Function", "T-score, higher better", "Generic physical function; population mean 50, SD 10."],
  ["NRS pain", "Numeric rating scale", "0–10, lower better", "Pain intensity."],
  ["Satisfaction", "Global satisfaction", "1–5, higher better", "Experience with treatment and outcome."],
];

export default function PromsPage() {
  const comi = proms.distributions.filter((row) => row.outcome === "COMI" && row.cohort === "SYN-SPINE-01");
  const baseline = comi.find((row) => row.visit === 0);
  const month12 = comi.find((row) => row.visit === 12);
  return (
    <div className="mx-auto max-w-[1380px]">
      <PageHeader
        eyebrow="Patients · synthetic cohort"
        title="What patients report — and what we can learn from it"
        description="Six patient-reported instruments, a documented synthetic cohort calibrated to published aggregate summaries, and an explicit separation between real anchors and simulated trajectories."
        badges={
          <>
            <EvidenceBadge tier="REAL · literature" label="literature anchors" />
            <EvidenceBadge tier="SYNTHETIC" label="2,800 synthetic patients" />
            <span className="chip">No item text redistributed</span>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Synthetic patients" value={formatNumber(proms.calibration.patients)} note="Spine 2,000 · TKA 800" tone="teal" />
        <MetricCard label="Longitudinal observations" value={formatNumber(proms.calibration.observations)} note="Six visits, six outcomes" tone="cobalt" />
        <MetricCard label="COMI baseline → 12m" value={`${baseline?.mean.toFixed(2) ?? "—"} → ${month12?.mean.toFixed(2) ?? "—"}`} note="Target: 8.03 → 4.69" tone="terracotta" />
        <MetricCard label="Mean calibration error" value={proms.calibration.mean_abs_difference.toFixed(3)} note="Absolute difference across anchored cells" tone="ink" />
      </div>

      <Section title="Instrument library" description="Scores and domains are used; no copyrighted item text or full questionnaire is reproduced.">
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {instruments.map(([short, name, scale, description]) => (
            <div key={short} className="card p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="mono text-[11px] font-medium text-ink">{short}</div>
                  <div className="mt-0.5 text-[11px] text-muted">{name}</div>
                </div>
                <span className="chip">{scale}</span>
              </div>
              <p className="mt-2 text-[10px] leading-relaxed text-muted">{description}</p>
            </div>
          ))}
        </div>
      </Section>

      <div className="grid gap-4 lg:grid-cols-12">
        {["COMI", "PROMIS_PF", "EQ5D_INDEX", "PAIN_NRS"].map((outcome) => (
          <ChartFrame
            key={outcome}
            title={outcomeLabels[outcome] ?? outcome}
            description="Observed mean in the synthetic cohort; no imputation for this display."
            source="SYNTHETIC · calibrated cohort"
            className="lg:col-span-6"
          >
            <OutcomeTrajectory data={proms.distributions} outcome={outcome} />
          </ChartFrame>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <ChartFrame
          title="Baseline correlation structure"
          description="Instruments are correlated, but not interchangeable; this matters for composite endpoints and responder definitions."
          source="Synthetic spine cohort · baseline"
          className="lg:col-span-7"
        >
          <CorrelationHeatmap data={proms.correlation} />
        </ChartFrame>
        <ChartFrame
          title="ePRO compliance by mode"
          description="Paper collection loses observations faster than smartphone or tablet collection in the synthetic process."
          source="SYNTHETIC · ePRO mode"
          className="lg:col-span-5"
        >
          <EproCompliance data={proms.epro_compliance} />
        </ChartFrame>
      </div>

      <Section title="Real anchors vs simulated means" description="The synthetic cohort is calibrated to published aggregate summaries, not to individual patients.">
        <div className="grid gap-4 lg:grid-cols-12">
          <ChartFrame
            title="COMI calibration"
            description="Each point is a visit mean; the diagonal is perfect agreement with the literature target."
            source="Targets: Sunderland 2021"
            className="lg:col-span-4"
          >
            <CalibrationScatter data={proms.calibration.calibration} outcome="COMI" />
          </ChartFrame>
          <ChartFrame
            title="PROMIS PF calibration"
            description="The synthetic cohort tracks the published 34 → 43 T-score trajectory."
            source="Targets: Turcotte 2025"
            className="lg:col-span-4"
          >
            <CalibrationScatter data={proms.calibration.calibration} outcome="PROMIS_PF" />
          </ChartFrame>
          <ChartFrame
            title="EQ-5D calibration"
            description="Generic health utility improves rapidly in the first three months and plateaus."
            source="Targets: Jansson 2009"
            className="lg:col-span-4"
          >
            <CalibrationScatter data={proms.calibration.calibration} outcome="EQ5D_INDEX" />
          </ChartFrame>
        </div>
      </Section>

      <Section title="Anchor ledger" description="Every anchor is a published aggregate, an explicit assumption, or both.">
        <div className="card overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Instrument</th>
                <th>Anchor</th>
                <th>Source</th>
                <th>Type</th>
              </tr>
            </thead>
            <tbody>
              {proms.anchors.map((anchor) => (
                <tr key={anchor.instrument}>
                  <td className="whitespace-nowrap text-[11px] font-medium text-ink">{anchor.instrument}</td>
                  <td className="text-[11px] text-muted">{anchor.value}</td>
                  <td className="text-[11px] text-muted">
                    {anchor.source}
                    {anchor.doi ? <span className="mono ml-1 text-[9px] text-cobalt">doi:{anchor.doi}</span> : null}
                  </td>
                  <td>
                    <span className={anchor.type === "anchored" ? "chip chip-teal" : "chip chip-amber"}>{anchor.type}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <div className="grid gap-4 lg:grid-cols-12">
        <Callout tone="terracotta" title="Synthetic, not reconstructed" className="lg:col-span-7">
          The cohort is generated from a documented data-generating process. It is calibrated to published means, SDs and
          response patterns, but it is not a reconstruction of any real patient, hospital or trial. No employer or hospital data, EHR data or protected health information is used.
        </Callout>
        <div className="lg:col-span-5">
          <MethodNote title="Licensing and instrument use">
            PROMIS® instruments are copyrighted and require licensing for many uses. EQ-5D-5L® is a EuroQol instrument.
            This project uses domain scores, T-scores and synthetic index values only; it does not reproduce item text or
            administer the instruments. Any real-world use requires the appropriate licence and validation.
          </MethodNote>
        </div>
      </div>
    </div>
  );
}
