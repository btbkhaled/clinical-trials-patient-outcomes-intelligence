import { Callout, EvidenceBadge, MetricCard, MethodNote, PageHeader, Section } from "@/components/ui";
import { methods } from "@/lib/data";
import { formatNumber } from "@/lib/utils";

export const metadata = {
  title: "Methods & Limits",
  description: "Provenance, reproducibility, data budget and the explicit limits of the project.",
};

export default function MethodsPage() {
  return (
    <div className="mx-auto max-w-[1380px]">
      <PageHeader
        eyebrow="Methods · provenance"
        title="What is real, what is simulated, and what remains unknown"
        description="A methodology page is only useful if it makes the boundary inspectable. This page lists the sources, the transformation chain, the artefacts and the claims the project refuses to make."
        badges={
          <>
            <EvidenceBadge tier="REAL · registry" />
            <EvidenceBadge tier="REAL · literature" />
            <EvidenceBadge tier="SYNTHETIC" />
            <span className="chip">Research use only</span>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Trials" value={formatNumber(methods.counts.trials)} note="Real registry snapshot" tone="teal" />
        <MetricCard label="Outcome measures" value={formatNumber(methods.counts.outcomes)} note="Classified registry text" tone="cobalt" />
        <MetricCard label="Synthetic patients" value={formatNumber(methods.counts.prom_patients)} note="No real patient data" tone="terracotta" />
        <MetricCard label="Data budget" value={methods.data_budget_mb.toFixed(0)} unit="MB" note="Working data, local and gitignored" tone="ink" />
      </div>

      <Section title="Evidence ledger" description="Every tier has a different warrant. None of them is interchangeable.">
        <div className="card overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Source</th>
                <th>Role</th>
                <th>Tier</th>
                <th>Link</th>
              </tr>
            </thead>
            <tbody>
              {methods.sources.map((source) => (
                <tr key={source.name}>
                  <td className="text-[11px] font-medium text-ink">{source.name}</td>
                  <td className="text-[11px] text-muted">{source.role}</td>
                  <td>
                    <EvidenceBadge tier={source.tier} />
                  </td>
                  <td>
                    {source.url ? (
                      <a className="link text-[10px]" href={source.url} target="_blank" rel="noreferrer">
                        Open
                      </a>
                    ) : (
                      <span className="text-[10px] text-muted">Local artefact</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Transformation chain" description="The dashboard reads committed JSON artefacts; it does not call the registry at runtime.">
        <div className="card p-4">
          <div className="grid gap-2 md:grid-cols-5">
            {[
              ["01", "Snapshot", "ClinicalTrials.gov API v2 → dated NDJSON + manifest"],
              ["02", "Normalise", "Parquet tables, schema checks, condition mapping"],
              ["03", "Analyse", "Endpoints, PROM DGP, mixed models, missing-data simulation"],
              ["04", "Export", "Pydantic-checked JSON + SHA256 manifest"],
              ["05", "Render", "Next.js static routes on Vercel"],
            ].map(([step, title, text]) => (
              <div key={step} className="rounded-lg border border-line bg-paper/50 p-3">
                <div className="mono text-[10px] text-teal">{step}</div>
                <div className="mt-1 text-[11px] font-semibold text-ink">{title}</div>
                <p className="mt-1 text-[10px] leading-relaxed text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <div className="grid gap-4 lg:grid-cols-12">
        <Section title="Artefact manifest" description="Hashes make the reported numbers traceable to a file." className="lg:col-span-7">
          <div className="card overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Artefact</th>
                  <th>Size</th>
                  <th>SHA256</th>
                </tr>
              </thead>
              <tbody>
                {methods.artifact_manifest.map((artifact) => (
                  <tr key={artifact.name}>
                    <td className="text-[10px] font-medium text-ink">{artifact.name}</td>
                    <td className="mono text-[10px] text-muted">{(artifact.bytes / 1024).toFixed(1)} KB</td>
                    <td className="mono max-w-[260px] truncate text-[9px] text-muted" title={artifact.sha256}>
                      {artifact.sha256}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="Reproducibility" description="One command for the research pipeline; one command for the dashboard." className="lg:col-span-5">
          <div className="card p-4">
            <div className="eyebrow mb-2">Environment</div>
            <div className="space-y-1.5 text-[11px] text-muted">
              <div className="flex justify-between gap-2"><span>Python</span><span className="mono text-ink">{methods.reproducibility.python}</span></div>
              <div className="flex justify-between gap-2"><span>Seed</span><span className="mono text-ink">{methods.reproducibility.seed}</span></div>
              <div className="flex justify-between gap-2"><span>Pipeline</span><span className="mono text-ink">{methods.reproducibility.pipeline}</span></div>
              <div className="flex justify-between gap-2"><span>Dashboard</span><span className="mono text-ink">{methods.reproducibility.dashboard}</span></div>
            </div>
            <pre className="mt-3 overflow-x-auto rounded-md bg-ink p-3 text-[10px] leading-relaxed text-white/90">
{`uv sync --extra dev
make all
cd dashboard && pnpm install && pnpm build`}
            </pre>
            <p className="mt-2 text-[10px] leading-relaxed text-muted">
              Raw and processed data are gitignored; committed artefacts are documented and hashed. The public dashboard
              is a static build.
            </p>
          </div>
        </Section>
      </div>

      <Section title="Limits" description="The list is part of the scientific claim, not a disclaimer at the bottom.">
        <div className="grid gap-2 md:grid-cols-2">
          {methods.limitations.map((limitation) => (
            <div key={limitation} className="rounded-lg border border-line bg-white/60 px-4 py-3 text-[11px] leading-relaxed text-muted">
              {limitation}
            </div>
          ))}
        </div>
      </Section>

      <div className="grid gap-4 lg:grid-cols-12">
        <Callout tone="teal" title="Privacy" className="lg:col-span-7">
          No employer or hospital data, EHR extracts, patient identifiers or protected health information are used. The
          longitudinal cohort is synthetic. Registry data are public metadata and outcome text; the dashboard shows
          derived aggregates and short public excerpts only.
        </Callout>
        <div className="lg:col-span-5">
          <MethodNote title="Licensing">
            Code is MIT. Synthetic data and documentation are CC BY 4.0 unless otherwise stated. PROMIS® and EQ-5D-5L®
            instruments are copyrighted; no item text or full questionnaire is reproduced. ClinicalTrials.gov data are
            used under the registry's public terms.
          </MethodNote>
        </div>
      </div>

      <Section title="What I would do next" description="The honest roadmap from a portfolio demonstration to a real study.">
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-4">
          {[
            ["Link to publications", "Resolve NCT IDs to papers, protocols and data availability statements."],
            ["Validate the endpoint classifier", "A second independent annotator, adjudication and a larger stratified gold set."],
            ["Obtain real PROM data", "A governed, de-identified longitudinal cohort with the same instruments and visit windows."],
            ["Pre-register the model", "A prospective protocol, external validation and a clinical utility study."],
          ].map(([title, text]) => (
            <div key={title} className="card p-4">
              <div className="text-[11px] font-semibold text-ink">{title}</div>
              <p className="mt-1.5 text-[10px] leading-relaxed text-muted">{text}</p>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}
