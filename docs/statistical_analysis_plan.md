# Statistical analysis plan

**Version:** 1.0  
**Frozen:** 2026-12-05  
**Status:** Matches the artefacts in `reports/benchmarks/`  
**Research use only**

## 1. Objectives

### Registry objective

Describe the design, endpoint mix and results-posting behaviour of interventional musculoskeletal trials registered on ClinicalTrials.gov between 2000 and 2026.

### Patient-level objective

In a synthetic longitudinal cohort calibrated to published aggregate summaries, evaluate:

1. mean patient-reported outcome trajectories;
2. time to clinically important improvement;
3. the bias and coverage of estimators under MCAR, MAR and MNAR missingness;
4. the discrimination and calibration of a 12-month non-response model.

## 2. Populations

| Population | Definition |
|---|---|
| Registry cohort | All 10,928 unique NCT records in the snapshot |
| Completed-trial cohort | Registry records with completion date ≤ 2026-12-05 |
| Synthetic spine cohort | 2,000 patients with observed or generated COMI |
| Synthetic TKA cohort | 800 patients, used for transportability displays only |
| Prediction cohort | Spine patients with observed 12-month COMI |

## 3. Outcomes

### Primary patient-level outcome

COMI at 12 months. MCID is a decrease of at least 2 points from baseline.

### Secondary patient-level outcomes

- COMI at 3, 6 and 24 months.
- EQ-5D-5L index, EQ-VAS, PROMIS PF, pain NRS, satisfaction.
- Time to first MCID.
- 12-month non-response (binary).

### Registry outcomes

- Trial start year, phase, allocation, masking, arm count, enrollment.
- Endpoint class, role, instrument mention.
- Results section presence and time from completion to results posting.
- 12-item SPIRIT-like registry completeness score.

## 4. Estimands

### Longitudinal estimand

The mean COMI at each scheduled visit in the operated cohort, under a missing-at-random assumption. Intercurrent events:

- **Dropout** — handled by the MAR-based mixed model; sensitivity analyses use delta-adjusted MI.
- **Reoperation** — not explicitly modelled; a limitation.
- **Death** — not modelled; the synthetic cohort does not include mortality.

No causal treatment effect is estimated.

### Prediction estimand

The probability of 12-month non-response given baseline and 6-week information available in the synthetic cohort. This is a demonstration, not a validated prognostic model.

## 5. Statistical methods

### 5.1 Descriptive

- Counts, percentages, medians, IQR, means and SD.
- Missingness by outcome and visit.
- Registry landscape by year, phase, sponsor and condition group.

### 5.2 Longitudinal model

Primary model:

```text
COMI_ij = β0 + b0i + β_visit + β_baseline z + β_age z + β_female
          + β_depression + β_fusion + β_complication
          + β_visit×baseline z + ε_ij
b0i ~ N(0, τ²), ε_ij ~ N(0, σ²)
```

- Visit is a categorical fixed effect (baseline, 6 weeks, 3, 6, 12, 24 months).
- Random intercept by patient.
- REML-like maximum likelihood with `statsmodels.MixedLM`.
- ICC = τ² / (τ² + σ²).
- Diagnostics: convergence, residual variance, influence, alternative GEE.

### 5.3 Time to MCID

- First visit with COMI improvement ≥ 2 points.
- Censored at the last observed visit if no event.
- Kaplan–Meier curve with 95% CI.
- Penalized Cox model with age, sex, baseline severity, depression, fusion and complication.
- Proportional hazards test reported descriptively.

### 5.4 Missing data

Mechanisms:

- MCAR: constant probability.
- MAR: probability depends on age, baseline severity, depression and 3-month COMI.
- MNAR: probability depends on the latent 12-month COMI.
- Intermittent auxiliary missingness at 3 and 6 months.

Estimators:

- Complete case.
- Multiple imputation (10 imputations, linear model with auxiliary variables, Rubin's rules).
- Delta-adjusted MI with δ = 1 and δ = 2.

Simulation: 200 replications × 3 mechanisms × 2 rates × 4 estimators = 24 summary cells. Metrics: bias, RMSE, 95% CI coverage, mean CI width.

### 5.5 Prediction

- Target: COMI improvement < 2 at 12 months.
- Predictors: baseline COMI, 6-week COMI, 6-week change, baseline PROMIS PF, baseline pain NRS, age, sex, depression, fusion, complication.
- Models: calibrated logistic regression (primary), XGBoost, random forest.
- Validation: 5-fold stratified cross-validation; Platt calibration nested inside each outer fold.
- Metrics: AUROC, AUPRC, Brier, calibration slope/intercept, calibration curve, decision curve.
- Uncertainty: 200 bootstrap coefficient sets for the calculator band.
- Fairness: not evaluated on real subgroups; the synthetic cohort is not evidence of fairness.

### 5.6 Registry reporting

- Results posting: share with a results section, Kaplan–Meier time-to-results, penalized Cox.
- SPIRIT-like score: 12 binary registry-observable items.
- EQUATOR mapping: guideline selection by design.

## 6. Multiplicity

- One primary patient-level outcome (12-month COMI).
- Secondary outcomes are descriptive; no confirmatory claim.
- Registry analyses are descriptive/exploratory.
- No p-value is presented as a definitive treatment effect.

## 7. Sensitivity analyses

- MCID threshold 2.5 instead of 2.0 (planned; not all displayed).
- GEE with exchangeable working correlation.
- Delta-adjusted MI δ = 1 and δ = 2.
- Excluding the TKA cohort from PROM calibration displays.
- Alternative phase grouping (phase 3/4 vs others) in reporting models.

## 8. Deviations and limitations

- The synthetic cohort is calibrated to aggregate literature, not to a real patient sample.
- The endpoint gold set is single-annotator and rule-assisted.
- The responder model has no external validation.
- The registry snapshot is a single date; results posting changes over time.
- No causal inference, no meta-analysis, no clinical utility claim.

## 9. Reproducibility

- Seeds: 20261205 (global), 20261206 (nested calibration).
- Pipeline: `make all` or `uv run python -m clinical_intel.pipeline`.
- Artefact hashes: `reports/benchmarks/` and `dashboard/src/data/`.
- Code and data versions are recorded in `CHANGELOG.md` and `CITATION.cff`.
