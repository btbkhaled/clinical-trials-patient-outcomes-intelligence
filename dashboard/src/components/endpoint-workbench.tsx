"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";

import { classifyEndpoint } from "@/lib/endpoint-classifier";
import { CLASS_COLORS, formatPercent } from "@/lib/utils";

const examples = [
  "Change from baseline in PROMIS Physical Function T-score at 12 months",
  "Incidence of surgical site infection within 30 days",
  "Time to reoperation or revision at 24 months",
  "Harris Hip Score at 6 weeks",
  "Six-minute walk test distance",
  "EQ-5D-5L index score",
];

export function EndpointWorkbench() {
  const [text, setText] = useState(examples[0]!);
  const [submitted, setSubmitted] = useState(0);
  const result = useMemo(() => classifyEndpoint(text), [text, submitted]);

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <div className="card p-4 lg:col-span-7">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="eyebrow mb-1">Classifier workbench</div>
            <h3 className="text-[13px] font-semibold text-ink">Paste an outcome measure</h3>
          </div>
          <span className="chip chip-cobalt">browser-side</span>
        </div>
        <textarea
          className="input mt-3 min-h-[104px] resize-y font-mono text-[11px] leading-relaxed"
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-label="Outcome measure text"
        />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button type="button" className="btn btn-primary text-[11px]" onClick={() => setSubmitted((value) => value + 1)}>
            <Sparkles className="h-3.5 w-3.5" /> Classify endpoint
          </button>
          <span className="text-[10px] text-muted">Model runs locally; no text leaves the browser.</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {examples.map((example) => (
            <button
              key={example}
              type="button"
              className="chip max-w-full truncate hover:border-teal/40 hover:text-teal"
              onClick={() => {
                setText(example);
                setSubmitted((value) => value + 1);
              }}
              title={example}
            >
              {example}
            </button>
          ))}
        </div>
      </div>

      <div className="card p-4 lg:col-span-5">
        <div className="eyebrow mb-2">Prediction</div>
        <div className="flex items-baseline gap-2">
          <span className="display text-[2rem] leading-none" style={{ color: CLASS_COLORS[result.label] ?? "#14212b" }}>
            {result.label}
          </span>
          <span className="mono text-[11px] text-muted">{formatPercent(result.confidence, 1)}</span>
        </div>
        <div className="mt-3 space-y-1.5">
          {result.probabilities.slice(0, 5).map((row) => (
            <div key={row.label}>
              <div className="flex items-center justify-between text-[10px] text-muted">
                <span>{row.label}</span>
                <span className="mono">{formatPercent(row.probability, 1)}</span>
              </div>
              <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-paper">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${Math.max(1, row.probability * 100)}%`, background: CLASS_COLORS[row.label] ?? "#14212b" }}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 border-t border-line pt-3">
          <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">Top model features</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {result.topFeatures.map((feature) => (
              <span key={feature.term} className="chip" title={`Contribution ${feature.contribution.toFixed(4)}`}>
                {feature.term}
                <ArrowRight className="h-2.5 w-2.5" />
                <span className="mono text-[9px]">{feature.contribution > 0 ? "+" : ""}{feature.contribution.toFixed(3)}</span>
              </span>
            ))}
          </div>
        </div>
        <p className="mt-4 text-[10px] leading-relaxed text-muted">
          Trained on 73,848 rule-labeled outcomes and evaluated on 270 audited outcomes. The classifier is a screening
          aid, not a validated endpoint ontology or a regulatory classifier.
        </p>
      </div>
    </div>
  );
}
