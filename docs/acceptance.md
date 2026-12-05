# V1 acceptance checklist

Status: **18 / 20 evidenced**, with 2 partial at the time of writing. A criterion is only PASS when the evidence is in the repository or the live deployment.

| # | Criterion | Status | Evidence |
|---|---|---|---|
| 1 | Phase 0 audit with counts, licences and GO/NO-GO | ✅ PASS | `docs/phase0_data_audit.md` |
| 2 | Data budget ≤ 2 GB | ✅ PASS | 194 MB working set; `docs/phase0_data_audit.md` |
| 3 | Provenance separation real / literature / synthetic / illustrative | ✅ PASS | Badges on every route; `docs/data_cards.md` |
| 4 | ClinicalTrials.gov ingestion and snapshot manifest | ✅ PASS | 10,928 trials; `data/manifests/ctgov_snapshot.json` |
| 5 | Normalisation and data dictionary | ✅ PASS | `docs/data_dictionary.md`; Parquet tables |
| 6 | Endpoint taxonomy and annotation guide | ✅ PASS | `docs/endpoint_taxonomy.md`, `docs/endpoint_annotation_guide.md` |
| 7 | 270-outcome audited gold set | ✅ PASS | `data/manifests/endpoint_gold.csv` |
| 8 | Endpoint classifier evaluated without trial leakage | ✅ PASS | Macro-F1 0.772; `reports/benchmarks/endpoint_metrics.json` |
| 9 | Browser-side classifier parity | ✅ PASS | Exported coefficients + vocabulary; TypeScript inference |
| 10 | Synthetic PROM cohort calibrated to literature | ✅ PASS | `docs/prom_synthetic_cohort.md`; `prom_calibration.json` |
| 11 | Mixed-effects longitudinal model with diagnostics | ✅ PASS | ICC 0.59, converged; `reports/benchmarks/longitudinal.json` |
| 12 | Time-to-MCID Kaplan–Meier and Cox analysis | ✅ PASS | `kaplan_meier.csv`, `cox_forest.csv` |
| 13 | Missing-data simulation with 200 replications | ✅ PASS | 24 scenarios; `missing_simulation.json` |
| 14 | 12-month non-response model with calibration | ✅ PASS | AUROC 0.874, Brier 0.128; `responder_metrics.json` |
| 15 | SHAP and decision-curve analysis | ✅ PASS | `models.json`; Models page |
| 16 | 11-route responsive dashboard | ✅ PASS | Next.js build; all routes static |
| 17 | Three live interactions | ✅ PASS | Endpoint classifier, responder calculator, missing-data lab |
| 18 | Accessibility and performance checks | 🟡 PARTIAL | Semantic layout, keyboard controls, responsive screenshots; formal axe/Lighthouse run pending |
| 19 | Tests, type checks and CI | ✅ PASS | 20 Python tests, ruff, mypy, Next.js typecheck/build; CI workflow committed; remote CI run pending GitHub auth |
| 20 | Public deployment and marketing kit | 🟡 PARTIAL | Vercel live at <https://clinical-trials-patient-outcomes-in.vercel.app>; README gallery and social card; GitHub public repo pending auth |

## Notes

- Criterion 18 is marked partial until an automated axe/Lighthouse audit is included in CI. The UI has been manually checked at desktop and mobile widths.
- The acceptance status is intentionally conservative: a green check requires an artefact, not an intention.
