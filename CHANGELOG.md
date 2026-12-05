# Changelog

## v1.0.0 — 2026-12-05

### Added

- ClinicalTrials.gov API v2 ingestion with a dated snapshot, manifest and SHA256.
- Normalisation to trials, outcomes, conditions, interventions, sponsors and locations.
- Endpoint taxonomy with 10 classes and a 270-outcome audited gold set.
- Transparent rule baseline and TF-IDF logistic classifier; browser-side inference.
- Synthetic longitudinal PROM cohort: 2,800 patients, six visits, six outcomes.
- Calibration to published COMI, PROMIS PF and EQ-5D aggregate summaries.
- Mixed-effects COMI model, GEE sensitivity, Kaplan–Meier and penalized Cox.
- Missing-data simulation: 200 replications × 24 scenarios across MCAR, MAR, MNAR.
- Delta-adjusted multiple-imputation sensitivity analysis.
- Calibrated logistic responder model, XGBoost/RF benchmarks, SHAP and decision curve.
- 200-bootstrap parameter-uncertainty band in the responder calculator.
- 11-route Next.js 16 dashboard with responsive design and provenance badges.
- Optional FastAPI surface and PostgreSQL schema.
- Python tests, ruff, mypy, Next.js typecheck/build, Docker and GitHub Actions.
- Technical report, SAP, data cards, model cards, limitations and acceptance checklist.
- Marketing gallery, social card and launch copy.

### Known limitations

- The endpoint gold set is single-annotator and rule-assisted.
- The PROM cohort is synthetic; it is not a reconstruction of real patients.
- The responder model has no external validation and is optimistic by construction.
- Results presence is not results quality.
- No causal treatment effect or clinical utility claim.

## v0.1.0 — planning

- Phase 0 audit, data budget and scope.
- Decided on a static Next.js/Vercel dashboard with an optional API.
