# Clinical Trials & Patient Outcomes Intelligence

**Signature Project 04 — Clinical data science, trial intelligence and patient-reported outcomes**

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)](https://nextjs.org)
[![Vercel](https://img.shields.io/badge/Vercel-deployed-000000?logo=vercel)](https://vercel.com)
[![CI](https://github.com/btbkhaled/clinical-trials-patient-outcomes-intelligence/actions/workflows/ci.yml/badge.svg)](https://github.com/btbkhaled/clinical-trials-patient-outcomes-intelligence/actions/workflows/ci.yml)
[![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)](https://www.python.org)
[![ClinicalTrials.gov](https://img.shields.io/badge/ClinicalTrials.gov-API_v2-0E6B5C)](https://clinicaltrials.gov/data-api/api)
[![Research use only](https://img.shields.io/badge/research_use_only-not_clinical-b45309)](#limitations)

> **Status:** V1 complete · research use only  
> **Snapshot:** 2026-12-05 · 10,928 trials · 73,848 outcome measures  
> **Live dashboard:** <https://clinical-trials-patient-outcomes-in.vercel.app>  
> **Repository:** <https://github.com/btbkhaled/clinical-trials-patient-outcomes-intelligence>

A clinical evidence workspace that connects three explicitly separated evidence tiers:

1. **Real registry intelligence** — study design, endpoint choices and results reporting across
   ClinicalTrials.gov trials in musculoskeletal conditions.
2. **Real literature anchors** — published aggregate PROM summaries used to calibrate the
   synthetic cohort.
3. **Synthetic patient-level longitudinal data** — a documented, reproducible cohort used to
   demonstrate mixed-effects modelling, missing-data sensitivity and responder prediction.

The project is **not** a meta-analysis, a clinical decision tool, a regulatory submission, or a
source of real patient data. No employer or hospital data, EHR data or protected health information is
used.

---

## What this is

- A reproducible **ClinicalTrials.gov API v2 snapshot** with a dated manifest, SHA256 and data cards.
- A **study-design and endpoint landscape**: phases, masking, enrolment, PRO endpoints, results
  posting and a 12-item SPIRIT-like registry completeness score.
- A transparent **endpoint classifier** (PRO, ClinRO, ObsRO, PerfO, survival, biomarker, imaging,
  safety, composite, other) with a 270-outcome audited gold set and browser-side inference.
- A **synthetic longitudinal PROM cohort** (COMI, EQ-5D-5L, PROMIS PF, pain NRS, satisfaction)
  calibrated to published aggregates and generated from a versioned data-generating process.
- **Mixed-effects, GEE, survival and missing-data analyses**, cross-checked in R.
- A **responder calculator** with calibrated risk and a 200-bootstrap parameter-uncertainty band.
- An **11-route Next.js 16 dashboard** with provenance badges, live interactions and responsive
  design.
- An optional **FastAPI** surface and a PostgreSQL schema for local/enterprise use.

## What this is not

- Not real patient data; the cohort is synthetic and labelled as such everywhere.
- Not a causal analysis of treatment effects.
- Not a validated clinical prediction model or medical device.
- Not medical advice, triage, treatment selection or patient counselling.
- Not a systematic review, meta-analysis or regulatory submission.

---

## Results at a glance

| Evidence | Result | Interpretation |
|---|---:|---|
| Registry snapshot | **10,928 trials** · **73,848 outcomes** | Real public registry evidence |
| Trials with posted results | **13.7%** (1,502) | Results presence is not results quality |
| Endpoint classifier, audited gold set | **87.0% accuracy**, **0.772 macro-F1** | Weakly supervised; useful screening aid |
| Endpoint classifier, gold-only CV | 73.3% accuracy, 0.639 macro-F1 | Lower-bound check |
| Synthetic PROM cohort | **2,800 patients**, 96,000 observations | Calibrated to published aggregates |
| COMI baseline → 12 months | **7.90 → 4.62** | Target 8.03 → 4.69 |
| COMI missing at 12 / 24 months | **19.8% / 30.6%** | Generated, not observed |
| Mixed model | **ICC 0.59**, converged | Random-intercept MMRM |
| Time to MCID | median **3 months**; **24.9%** without MCID at 24m | Kaplan–Meier |
| Missing-data simulation | **200 replications × 24 scenarios** | Complete case biased under MAR/MNAR |
| Responder model | **AUROC 0.874**, AUPRC 0.735, Brier 0.128 | Synthetic; no external validation |
| SHAP / decision curve | 6-week COMI change dominates | Calibration remains imperfect |

The negative results are part of the deliverable. They define the applicability domain and the
experiments needed next.

---

## Presentation of the tool

| Overview | Trial landscape |
|:---:|:---:|
| ![Overview](marketing/dashboard/overview.png) | ![Trial landscape](marketing/dashboard/landscape.png) |
| **Clinical evidence studio** — three evidence tiers, registry pulse and what this is not. | **10,928-trial explorer** — local search, filters and design metadata. |

| Endpoints | Trajectories |
|:---:|:---:|
| ![Endpoints](marketing/dashboard/endpoints.png) | ![Trajectories](marketing/dashboard/trajectories.png) |
| **Endpoint workbench** — browser-side classifier and PRO/ClinRO/PerfO landscape. | **Patient trajectories** — mixed-effects mean, individual ribbons and MCID. |

| Missing data | Responder lab |
|:---:|:---:|
| ![Missing data](marketing/dashboard/missing.png) | ![Responder](marketing/dashboard/responder.png) |
| **Missing-data lab** — MCAR/MAR/MNAR, bias and coverage. | **Responder calculator** — baseline + 6-week change, with caveats. |

**→ [Open the full marketing gallery](marketing/README.md)**

---

## The dashboard

| # | Route | What it shows |
|---|---|---|
| 1 | `/` | Overview, evidence tiers, registry pulse, limits |
| 2 | `/landscape` | 10,928-trial search, growth, phases, sponsors, countries |
| 3 | `/design` | Allocation, masking, arms, enrollment |
| 4 | `/endpoints` | Taxonomy, live classifier, co-occurrence, confusion matrix |
| 5 | `/proms` | Instruments, distributions, correlations, calibration anchors |
| 6 | `/trajectories` | Mean and individual COMI trajectories, mixed model, MCID |
| 7 | `/missing` | Missingness patterns, simulation, interactive lab |
| 8 | `/models` | Leaderboard, ROC, calibration, decision curve, SHAP |
| 9 | `/responder` | Interactive 12-month non-response risk |
| 10 | `/reporting` | Results posting, time-to-results, SPIRIT-like score, EQUATOR |
| 11 | `/methods` | Provenance, hashes, reproducibility, limitations |

---

## Data sources

| Dataset | Role | Rows / scope | Licence / terms | Redistribution |
|---|---|---|---|---|
| **ClinicalTrials.gov API v2** | Real registry | 10,928 trials · 73,848 outcomes | Public registry terms | Derived aggregates; no bulk raw redistribution |
| **Published PROM cohorts** | Real aggregate anchors | 3 core cohorts + assumptions | Article licences | Summary statistics with citation |
| **PROMIS / HealthMeasures** | Instrument definitions | Domain scores / T-scores | Copyrighted instruments | No item text |
| **EQ-5D-5L / EuroQol** | Generic utility context | Synthetic index values | EuroQol licence | No questionnaire text |
| **EQUATOR Network** | Reporting guidance | SPIRIT, CONSORT, CONSORT-PRO, STROBE, TRIPOD+AI | Guideline terms | Links and summaries |
| **Synthetic PROM cohort** | Patient-level methods | 2,800 patients · 96,000 observations | CC BY 4.0 | Generated, clearly labelled |

The 16.9 GB Zenodo archive considered in early scoping was rejected. The working data set is
approximately **194 MB**, well below the 2 GB cap.

---

## Quick start

```bash
# Python environment and research pipeline
uv sync --python 3.12 --extra dev --extra api
uv run python scripts/prepare_data.py --snapshot 2026-12-05
uv run python scripts/normalize_data.py --snapshot 2026-12-05
uv run python -m clinical_intel.pipeline

# Dashboard
cd dashboard
pnpm install
pnpm dev
```

Or:

```bash
make install
make data
make pipeline
make dashboard
```

Tests and checks:

```bash
uv run pytest
uv run ruff check .
uv run mypy src
cd dashboard && pnpm typecheck && pnpm build
```

Docker:

```bash
docker build -t clinical-trials-dashboard:local .
docker run --rm -p 3001:3000 clinical-trials-dashboard:local
```

Optional API:

```bash
docker compose --profile api up --build
```

---

## Repository map

```text
config/                 endpoint rules, conditions, analysis config
data/manifests/         committed provenance, gold set, PROM anchors
src/clinical_intel/     ingestion, normalisation, endpoints, PROMs, models, API
r/                      independent survival and mixed-model checks
sql/                    optional PostgreSQL schema and integrity checks
reports/benchmarks/     metrics, calibration, simulation, model exports
reports/technical_report.md
docs/                   data dictionary, SAP, model cards, limits, acceptance
dashboard/              Next.js 16 app with 11 static routes
marketing/              screenshots, social card, launch copy, demo script
```

---

## Scientific choices

- **Three-tier evidence**: real registry, real literature anchors, synthetic patient data, plus
  illustrative scenarios. Every chart carries a provenance badge.
- **Endpoint taxonomy**: explicit rules + a weakly supervised model, evaluated on a separate
  audited set. ObsRO has no training examples and is not predicted.
- **PROM cohort**: calibrated to published means, SDs and response patterns; not a reconstruction
  of real patients.
- **Missing data**: MCAR/MAR/MNAR simulation with known truth; delta adjustment is a sensitivity
  analysis, not a preferred estimator.
- **Prediction**: nested cross-validation, calibration curve, decision curve and SHAP; no external
  validation.
- **No causal claims**: registry associations and synthetic trajectories are descriptive.

---

## Limitations

- The registry snapshot is dated and covers eight condition queries, not the entire registry.
- Condition groups are keyword-based and approximate.
- The endpoint gold set is single-annotator and rule-assisted; no inter-rater reliability.
- The PROM cohort is synthetic and calibrated to aggregate literature.
- The responder model is trained on synthetic data and has no external validation.
- Results presence is not results quality.
- Not GMP, GCP, FDA, EMA or clinically validated.
- Not medical advice.

See [`docs/limitations.md`](docs/limitations.md) and [`docs/statistical_analysis_plan.md`](docs/statistical_analysis_plan.md).

---

## Documentation

- [Phase 0 data audit](docs/phase0_data_audit.md)
- [Data dictionary](docs/data_dictionary.md)
- [Endpoint taxonomy](docs/endpoint_taxonomy.md)
- [Endpoint annotation guide](docs/endpoint_annotation_guide.md)
- [Statistical analysis plan](docs/statistical_analysis_plan.md)
- [Synthetic PROM cohort](docs/prom_synthetic_cohort.md)
- [Missing-data methods](docs/missing_data_methods.md)
- [Model cards](docs/model_cards.md)
- [Data cards](docs/data_cards.md)
- [Limitations](docs/limitations.md)
- [Acceptance checklist](docs/acceptance.md)
- [Reproducibility](docs/reproducibility.md)
- [Technical report](reports/technical_report.md)

---

## Licence

Code: MIT. Synthetic data and documentation: CC BY 4.0 unless otherwise stated. ClinicalTrials.gov
data are used under the registry's public terms; derived aggregates only. PROMIS® and EQ-5D-5L®
instruments are copyrighted; no item text or full questionnaire is redistributed.
