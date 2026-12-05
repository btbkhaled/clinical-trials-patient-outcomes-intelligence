# Reproducibility

## Environment

- Python 3.12
- `uv` lockfile
- Node 22 / pnpm
- Next.js 16.5, React 19.3, Recharts 3.11, Tailwind 4.3
- scikit-learn, statsmodels, lifelines, XGBoost, SHAP
- Optional FastAPI

## One-command pipeline

```bash
make install
make data
make pipeline
```

Equivalent:

```bash
uv sync --python 3.12 --extra dev --extra api
uv run python scripts/prepare_data.py --snapshot 2026-12-05
uv run python scripts/normalize_data.py --snapshot 2026-12-05
uv run python -m clinical_intel.pipeline
cd dashboard && pnpm install && pnpm build
```

## Seeds

| Component | Seed |
|---|---:|
| Global | 20261205 |
| Nested Platt calibration | 20261206 |
| Bootstrap | 20261205 |
| Train/test splits | 20261205 |
| Missing-data simulation | 20261205 |

## Artefacts

| Artefact | Path |
|---|---|
| Registry snapshot manifest | `data/manifests/ctgov_snapshot.json` |
| Endpoint gold set | `data/manifests/endpoint_gold.csv` |
| PROM anchors | `data/manifests/prom_anchors.csv` |
| Endpoint metrics / model | `reports/benchmarks/endpoint_metrics.json`, `endpoint_model.json` |
| PROM calibration | `reports/benchmarks/prom_calibration.json` |
| Longitudinal model | `reports/benchmarks/longitudinal.json` |
| Kaplan–Meier / Cox | `reports/benchmarks/kaplan_meier.csv`, `cox_forest.csv` |
| Missing-data simulation | `reports/benchmarks/missing_simulation.json` |
| Responder metrics / model | `reports/benchmarks/responder_metrics.json`, `responder_model.json` |
| Dashboard JSON | `dashboard/src/data/` |
| Dashboard screenshots | `marketing/dashboard/` |

## Reproducibility checks

```bash
uv run pytest
uv run ruff check .
uv run mypy src
cd dashboard && pnpm typecheck && pnpm build
```

The integration tests verify that the committed artefacts agree on key counts and metrics. They skip gracefully when raw or processed data are absent.

## Data availability

Raw and processed registry data are gitignored because they are large and reproducible from the public API. Committed manifests contain counts, hashes, query parameters and retrieval dates. The synthetic cohort is regenerated from the DGP with the fixed seed.

## Docker

```bash
docker build -t clinical-trials-dashboard:local .
docker run --rm -p 3001:3000 clinical-trials-dashboard:local
```

The optional API:

```bash
docker compose --profile api up --build
```

## Known reproducibility limits

- ClinicalTrials.gov records change over time; the snapshot is dated.
- A future API change could require an ingestion update.
- The synthetic cohort depends on the exact NumPy/Pandas versions in `uv.lock`.
