import { ArrowUpRight, BookOpen, Calculator, Tags } from "lucide-react";
import Link from "next/link";

import { ConditionBars, PhaseDonut, YearArea } from "@/components/overview-charts";
import { Callout, ChartFrame, EvidenceBadge, MetricCard, Section } from "@/components/ui";
import { endpoints, landscape, overview, reporting } from "@/lib/data";
import { formatNumber, formatPercent } from "@/lib/utils";

const routeCards = [
  {
    href: "/landscape",
    icon: BookOpen,
    title: "Trial landscape",
    text: "10,928 interventional studies, their design, sponsors, geography and results posting.",
    meta: "REAL · registry",
  },
  {
    href: "/endpoints",
    icon: Tags,
    title: "Endpoint workbench",
    text: "Classify an outcome measure in the browser and inspect the PRO/ClinRO/PerfO landscape.",
    meta: "REAL + model",
  },
  {
    href: "/trajectories",
    icon: ArrowUpRight,
    title: "Patient trajectories",
    text: "Mixed-effects trajectories, MCID response and synthetic individual patient ribbons.",
    meta: "SYNTHETIC",
  },
  {
    href: "/responder",
    icon: Calculator,
    title: "Responder lab",
    text: "Baseline and 6-week change to 12-month non-response risk, with calibration caveats.",
    meta: "ILLUSTRATIVE",
  },
];

export default function HomePage() {
  const topCountries = landscape.country_counts.slice(0, 5);
  return (
    <div className="mx-auto max-w-[1380px]">
      <section className="relative overflow-hidden rounded-xl border border-line bg-white/55 px-5 py-7 sm:px-8 sm:py-10 lg:px-12">
        <div className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full border border-teal/15" />
        <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full border border-cobalt/15" />
        <div className="relative grid gap-9 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
          <div>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <EvidenceBadge tier="REAL · registry" label="REAL · registry" />
              <EvidenceBadge tier="REAL · literature" label="REAL · literature" />
              <EvidenceBadge tier="SYNTHETIC" label="SYNTHETIC cohort" />
            </div>
            <div className="eyebrow mb-3">Signature Project 04 · Clinical data science</div>
            <h1 className="display max-w-3xl text-[2.7rem] leading-[0.98] text-ink sm:text-[3.6rem] lg:text-[4.2rem]">
              Every trial is an argument.
              <span className="block italic text-teal">Every outcome is evidence.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-muted sm:text-[15px]">
              A clinical evidence workspace that connects twenty years of registered trials to the
              patient-reported outcomes they were meant to measure — and to the missing data that
              determines what we can actually conclude.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/endpoints" className="btn btn-primary">
                Open the endpoint workbench <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <Link href="/responder" className="btn">
                Try the responder lab
              </Link>
            </div>
          </div>

          <div className="card-quiet p-4">
            <div className="flex items-center justify-between">
              <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Registry pulse</div>
              <span className="mono text-[10px] text-muted">2000–2026</span>
            </div>
            <div className="mt-3 flex h-24 items-end gap-[3px]">
              {landscape.year_counts.map((row) => {
                const max = Math.max(...landscape.year_counts.map((item) => item.n));
                return (
                  <div
                    key={row.year}
                    className="group relative flex-1 rounded-t-[2px] bg-teal/75 transition hover:bg-teal"
                    style={{ height: `${Math.max(4, (row.n / max) * 92)}px` }}
                    title={`${row.year}: ${formatNumber(row.n)} trials`}
                  />
                );
              })}
            </div>
            <div className="mt-2 flex justify-between text-[9px] text-muted">
              <span>2000</span>
              <span>2013</span>
              <span>2026</span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-line pt-3">
              <div>
                <div className="mono text-lg text-ink">{formatNumber(overview.total_trials)}</div>
                <div className="text-[9px] uppercase tracking-[0.1em] text-muted">trials</div>
              </div>
              <div>
                <div className="mono text-lg text-ink">{formatNumber(overview.total_outcomes)}</div>
                <div className="text-[9px] uppercase tracking-[0.1em] text-muted">outcomes</div>
              </div>
              <div>
                <div className="mono text-lg text-ink">{formatPercent(overview.has_results_share, 1)}</div>
                <div className="text-[9px] uppercase tracking-[0.1em] text-muted">with results</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Registered trials"
          value={formatNumber(overview.total_trials)}
          note={`Interventional studies, ${overview.year_min}–${overview.year_max}; snapshot ${overview.snapshot_date}.`}
          tone="teal"
        />
        <MetricCard
          label="Endpoint classifier"
          value={overview.endpoint_macro_f1.toFixed(3)}
          unit="macro-F1"
          note={`${formatPercent(overview.endpoint_accuracy, 1)} accuracy on 270 audited outcomes; weak-supervised training.`}
          tone="cobalt"
        />
        <MetricCard
          label="Responder model"
          value={overview.responder_auroc.toFixed(3)}
          unit="AUROC"
          note={`12-month non-response; Brier ${overview.responder_brier.toFixed(3)}. Synthetic cohort, no external validation.`}
          tone="terracotta"
        />
        <MetricCard
          label="Missing-data study"
          value={formatNumber(overview.missing_replications)}
          unit="replications"
          note={`${overview.missing_scenarios} scenarios across MCAR, MAR and MNAR; bias and coverage reported.`}
          tone="ink"
        />
      </div>

      <Section
        title="A three-tier evidence system"
        description="The dashboard never blends real registry evidence, literature anchors and synthetic patient data without saying so."
        actions={<Link href="/methods" className="btn text-[11px]">Provenance & limits</Link>}
      >
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {overview.evidence_tiers.map((tier) => (
            <div key={tier.id} className="card p-4">
              <EvidenceBadge tier={tier.id} label={tier.label} />
              <p className="mt-3 text-xs leading-relaxed text-muted">{tier.description}</p>
            </div>
          ))}
        </div>
      </Section>

      <div className="grid gap-4 lg:grid-cols-12">
        <ChartFrame
          title="Where the evidence accumulates"
          description="Interventional trial starts per year in the locked musculoskeletal query."
          source="ClinicalTrials.gov API v2 · snapshot 2026-12-05"
          className="lg:col-span-7"
        >
          <YearArea data={landscape.year_counts} />
        </ChartFrame>
        <ChartFrame
          title="Phase mix"
          description="Most registered studies are not classical phase 2–4 RCTs."
          source="N = 10,928 trials"
          className="lg:col-span-5"
        >
          <PhaseDonut data={landscape.phase_counts} />
        </ChartFrame>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <ChartFrame
          title="Condition groups"
          description="A keyword-based grouping of the registry conditions; not a formal ontology."
          source="Spine, joint and other musculoskeletal conditions"
          className="lg:col-span-5"
        >
          <ConditionBars data={landscape.condition_group_counts} />
        </ChartFrame>
        <div className="card p-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[13px] font-semibold text-ink">Start with the evidence</h2>
              <p className="mt-1 text-[11px] text-muted">Four entry points into the workspace.</p>
            </div>
            <span className="chip">11 routes</span>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {routeCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.href}
                  href={card.href}
                  className="group rounded-lg border border-line bg-paper/50 p-3 transition hover:border-teal/30 hover:bg-tealsoft/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <Icon className="h-4 w-4 text-teal" strokeWidth={1.8} />
                    <span className="text-[9px] uppercase tracking-[0.1em] text-muted">{card.meta}</span>
                  </div>
                  <div className="mt-2 text-xs font-semibold text-ink group-hover:text-teal">{card.title}</div>
                  <p className="mt-1 text-[10px] leading-relaxed text-muted">{card.text}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <Section title="What this is — and what it is not" description="The boundary is part of the deliverable.">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card p-5">
            <div className="eyebrow mb-3 text-teal">What this is</div>
            <ul className="space-y-2.5">
              {overview.what_this_is.map((item) => (
                <li key={item} className="flex gap-2 text-xs leading-relaxed text-muted">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="card p-5">
            <div className="eyebrow mb-3 text-terracotta">What this is not</div>
            <ul className="space-y-2.5">
              {overview.what_this_is_not.map((item) => (
                <li key={item} className="flex gap-2 text-xs leading-relaxed text-muted">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <div className="grid gap-4 lg:grid-cols-12">
        <Callout tone="amber" title="The honest headline" className="lg:col-span-7">
          Only {formatPercent(overview.has_results_share, 1)} of the registered trials in this snapshot have posted results.
          Among completed trials, the Kaplan–Meier estimate of results posting is {formatPercent(1 - reporting.km_summary.at_1y, 1)} at
          one year and {formatPercent(1 - reporting.km_summary.at_5y, 1)} at five years. The missing-data simulation also shows that
          complete-case analysis can be biased even when missingness looks modest. These are the findings the dashboard is built
          to make visible, not hide.
        </Callout>
        <div className="card p-4 lg:col-span-5">
          <div className="eyebrow mb-2">Countries in the snapshot</div>
          <div className="space-y-1.5">
            {topCountries.map((country) => (
              <div key={country.country} className="flex items-center justify-between gap-2 text-[11px]">
                <span className="truncate text-muted">{country.country}</span>
                <span className="mono text-ink">{formatNumber(country.n)}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 border-t border-line pt-2 text-[10px] text-muted">
            {formatNumber(endpoints.total_outcomes)} outcomes classified across {formatNumber(overview.total_trials)} trials.
          </div>
        </div>
      </div>
    </div>
  );
}
