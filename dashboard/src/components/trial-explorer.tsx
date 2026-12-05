"use client";

import { useMemo, useState } from "react";
import MiniSearch from "minisearch";
import { ExternalLink, Search, X } from "lucide-react";

import type { TrialRow } from "@/lib/types";
import { formatNumber } from "@/lib/utils";

const phases = ["All phases", "Phase 1", "Phase 2", "Phase 3", "Phase 4", "Not applicable", "Early phase 1", "Missing"];
const groups = ["All groups", "Spine", "Joint", "Other"];

export function TrialExplorer({ trials }: { trials: TrialRow[] }) {
  const [query, setQuery] = useState("");
  const [phase, setPhase] = useState("All phases");
  const [group, setGroup] = useState("All groups");
  const [resultsOnly, setResultsOnly] = useState(false);
  const [selected, setSelected] = useState<TrialRow | null>(null);
  const [limit, setLimit] = useState(100);

  const index = useMemo(() => {
    const search = new MiniSearch<TrialRow>({
      idField: "nct_id",
      fields: ["title", "sponsor", "conditions", "nct_id", "countries", "search"],
      storeFields: ["nct_id"],
      searchOptions: { boost: { title: 2, conditions: 1.5 }, fuzzy: 0.2, prefix: true },
    });
    search.addAll(trials);
    return search;
  }, [trials]);

  const filtered = useMemo(() => {
    let rows = trials;
    if (query.trim()) {
      const ids = new Set(index.search(query).map((result) => result.id));
      rows = rows.filter((row) => ids.has(row.nct_id));
    }
    if (phase !== "All phases") rows = rows.filter((row) => row.phase === phase);
    if (group !== "All groups") rows = rows.filter((row) => row.group === group);
    if (resultsOnly) rows = rows.filter((row) => row.has_results);
    return [...rows].sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
  }, [trials, query, phase, group, resultsOnly, index]);

  const visible = filtered.slice(0, limit);

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-line p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex-1">
            <label htmlFor="trial-search" className="eyebrow mb-1.5 block">
              Search 10,928 trials
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                id="trial-search"
                className="input input-search"
                placeholder="NCT ID, title, condition, sponsor, country…"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setLimit(100);
                }}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:w-[520px]">
            <select className="input" value={phase} onChange={(event) => setPhase(event.target.value)} aria-label="Filter by phase">
              {phases.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <select className="input" value={group} onChange={(event) => setGroup(event.target.value)} aria-label="Filter by condition group">
              {groups.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <label className="flex items-center gap-2 rounded-md border border-line bg-white px-3 py-2 text-[11px] text-muted">
              <input
                type="checkbox"
                checked={resultsOnly}
                onChange={(event) => setResultsOnly(event.target.checked)}
                className="h-3.5 w-3.5 accent-teal"
              />
              Results only
            </label>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] text-muted">
          <span className="mono text-ink">{formatNumber(filtered.length)}</span> matching trials
          <span className="text-line">·</span>
          <span>Showing {formatNumber(visible.length)}</span>
          <span className="text-line">·</span>
          <span>Sorted by start year, newest first</span>
        </div>
      </div>

      <div className="max-h-[620px] overflow-auto scroll-thin">
        <table className="table">
          <thead className="sticky top-0 z-10 bg-paper/95 backdrop-blur">
            <tr>
              <th>NCT</th>
              <th>Title</th>
              <th className="hidden md:table-cell">Phase</th>
              <th className="hidden md:table-cell">Group</th>
              <th className="hidden md:table-cell">Enrollment</th>
              <th className="hidden md:table-cell">Year</th>
              <th className="hidden md:table-cell">Sponsor</th>
              <th>Results</th>
              <th className="hidden md:table-cell">Endpoint</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((trial) => (
              <tr
                key={trial.nct_id}
                className="cursor-pointer"
                onClick={() => setSelected(trial)}
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") setSelected(trial);
                }}
              >
                <td className="mono whitespace-nowrap text-[10px] text-cobalt">{trial.nct_id}</td>
                <td className="max-w-[360px]">
                  <div className="line-clamp-2 text-[11px] font-medium leading-snug text-ink">{trial.title}</div>
                  <div className="mt-0.5 line-clamp-1 text-[9px] text-muted">{trial.conditions}</div>
                </td>
                <td className="hidden whitespace-nowrap text-[10px] md:table-cell">{trial.phase}</td>
                <td className="hidden whitespace-nowrap text-[10px] md:table-cell">{trial.group}</td>
                <td className="mono hidden whitespace-nowrap text-[10px] md:table-cell">{trial.enrollment ?? "—"}</td>
                <td className="mono hidden whitespace-nowrap text-[10px] md:table-cell">{trial.year ?? "—"}</td>
                <td className="hidden max-w-[150px] truncate text-[10px] md:table-cell">{trial.sponsor}</td>
                <td>
                  <span className={trial.has_results ? "chip chip-teal" : "chip"}>
                    {trial.has_results ? "Yes" : "No"}
                  </span>
                </td>
                <td className="hidden md:table-cell">
                  <span className="chip">{trial.endpoint}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {visible.length === 0 ? (
          <div className="px-4 py-10 text-center text-xs text-muted">No trial matches these filters.</div>
        ) : null}
      </div>

      {filtered.length > visible.length ? (
        <div className="flex items-center justify-between border-t border-line px-4 py-3">
          <span className="text-[10px] text-muted">
            {formatNumber(filtered.length - visible.length)} more trials
          </span>
          <button type="button" className="btn text-[11px]" onClick={() => setLimit((value) => value + 200)}>
            Load 200 more
          </button>
        </div>
      ) : null}

      {selected ? (
        <div className="fixed inset-0 z-50 flex justify-end bg-ink/25 backdrop-blur-[2px]" onClick={() => setSelected(null)}>
          <aside
            className="h-full w-full max-w-lg overflow-y-auto border-l border-line bg-paper p-5 shadow-2xl scroll-thin"
            onClick={(event) => event.stopPropagation()}
            aria-label="Trial detail"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="mono text-[10px] text-cobalt">{selected.nct_id}</div>
                <h2 className="mt-1 text-sm font-semibold leading-snug text-ink">{selected.title}</h2>
              </div>
              <button type="button" className="btn h-8 w-8 p-0" onClick={() => setSelected(null)} aria-label="Close">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {[
                ["Phase", selected.phase],
                ["Status", selected.status],
                ["Group", selected.group],
                ["Enrollment", selected.enrollment ? formatNumber(selected.enrollment) : "—"],
                ["Start year", selected.year ? String(selected.year) : "—"],
                ["Sponsor class", selected.sponsor_class],
                ["Primary outcomes", String(selected.primary_outcomes)],
                ["SPIRIT-like score", `${Math.round(selected.spirit_score * 100)}%`],
              ].map(([label, value]) => (
                <div key={label} className="rounded-md border border-line bg-white/70 p-2.5">
                  <div className="text-[9px] uppercase tracking-[0.1em] text-muted">{label}</div>
                  <div className="mt-1 text-[11px] text-ink">{value}</div>
                </div>
              ))}
            </div>
            <div className="mt-4">
              <div className="eyebrow mb-1">Conditions</div>
              <p className="text-[11px] leading-relaxed text-muted">{selected.conditions || "—"}</p>
            </div>
            <div className="mt-3">
              <div className="eyebrow mb-1">Countries</div>
              <p className="text-[11px] leading-relaxed text-muted">{selected.countries || "—"}</p>
            </div>
            <div className="mt-3">
              <div className="eyebrow mb-1">Sponsor</div>
              <p className="text-[11px] leading-relaxed text-muted">{selected.sponsor || "—"}</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                className="btn btn-primary text-[11px]"
                href={`https://clinicaltrials.gov/study/${selected.nct_id}`}
                target="_blank"
                rel="noreferrer"
              >
                Open on ClinicalTrials.gov <ExternalLink className="h-3 w-3" />
              </a>
              <span className="chip">{selected.endpoint}</span>
            </div>
            <p className="mt-5 text-[10px] leading-relaxed text-muted">
              Registry record shown as captured in the 2026-12-05 snapshot. This is not an assessment of trial
              quality or clinical value.
            </p>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
