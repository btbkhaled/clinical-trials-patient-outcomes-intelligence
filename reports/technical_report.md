# Technical report

**Clinical Trials & Patient Outcomes Intelligence**  
**Snapshot:** 2026-12-05  
**Status:** V1 research portfolio  
**Research use only**

---

## 1. Executive summary

This project links three evidence planes that are often conflated:

1. **Real registry evidence** — 10,928 interventional musculoskeletal trials and 73,848 outcome measures from ClinicalTrials.gov.
2. **Real literature anchors** — published aggregate PROM summaries used to calibrate a patient-level simulation.
3. **A synthetic longitudinal cohort** — 2,800 patients, six visits, six patient-reported outcomes, with an explicit missing-data process.

The main deliverables are a reproducible Python pipeline, a 270-outcome endpoint gold set, a browser-side endpoint classifier, mixed-effects and time-to-event analyses, a 200-replication missing-data simulation, a calibrated responder model, and an 11-route Next.js dashboard.

The project deliberately reports negative and uncomfortable findings: most registered trials do not post results; the endpoint classifier is useful but imperfect; complete-case analysis is biased under MAR/MNAR; and the responder model has no external validation.

---

## 2. Registry landscape

| Metric | Value |
|---|---:|
| Trials | 10,928 |
| Outcome measures | 73,848 |
| Primary outcomes | 22,752 |
| Secondary outcomes | 51,096 |
| With results | 1,502 (13.7%) |
| Completed trials | 3,694 |
| Median enrollment | 65 |
| Countries | 107 |
| Time span | 2000–2026 |

Phase mix is dominated by “not applicable” studies (7,685), followed by phase 4 (1,117), phase 2 (796), phase 3 (746), phase 1 (480) and early phase 1 (96). Allocation is randomized in 82.1% of records, non-randomized in 5.6%, not applicable in 12.0%, and missing in 0.3%. Masking is reported as none in 33.4%, single in 25.4%, double in 21.8%, quadruple in 9.6%, triple in 9.6%, and missing in 0.3%.

Results posting is slow. Among completed trials, the Kaplan–Meier estimate of results posting is 2.4% at one year and 16.1% at five years. The median time is not reached. Industry and federal sponsors post more often than academic sponsors in this snapshot, but phase and size confounding is likely.

---

## 3. Endpoints

### Taxonomy and classifier

Ten classes: PRO, ClinRO, ObsRO, PerfO, Survival, Biomarker, Imaging, Safety, Composite, Other. ObsRO has no training examples and is not predicted.

The classifier is a TF-IDF (word 1–2 grams) multinomial logistic regression trained on 73,848 rule-labeled outcomes. On 270 audited outcomes:

| Metric | Value |
|---|---:|
| Accuracy | 87.0% |
| Macro-F1 | **0.772** |
| Weighted-F1 | 0.860 |
| Rule baseline accuracy | 76.3% |
| Gold-only 5-fold CV accuracy | 73.3% |
| Gold-only 5-fold CV macro-F1 | 0.639 |

The weak-supervised result is the headline; the gold-only CV is a lower bound. The classifier runs in the browser with exported coefficients and vocabulary.

### Endpoint distribution

PRO is the largest class (36,539), followed by Other (20,292), PerfO (5,585), Safety (3,496), Imaging (3,206), Biomarker (2,551), Survival (1,219), ClinRO (789) and Composite (171). PRO accounts for 49.5% of all outcomes.

---

## 4. Synthetic PROM cohort

| Element | Value |
|---|---|
| Patients | 2,800 (2,000 spine, 800 TKA) |
| Observations | 96,000 |
| Visits | 0, 0.25, 3, 6, 12, 24 months |
| Outcomes | COMI, EQ-5D-5L index, EQ-VAS, PROMIS PF, pain NRS, satisfaction |
| COMI baseline → 12m | 7.90 → 4.62 (target 8.03 → 4.69) |
| PROMIS PF baseline → 24m | 34 → 43 |
| EQ-5D index baseline → 12m | 0.36 → 0.64 |
| COMI missing at 12m | 19.8% |
| COMI missing at 24m | 30.6% |

The cohort is calibrated to published aggregates, not to individual patients. The mean absolute calibration difference is approximately 0.10; the maximum is approximately 0.59 on the EQ-VAS 0–100 scale.

### Longitudinal model

Random-intercept mixed model with visit-specific effects, baseline severity, age, sex, depression, fusion, complication and visit × baseline interaction:

- 10,375 observed COMI rows, 2,000 patients.
- Converged.
- ICC 0.59.
- Residual variance 0.993.
- Log-likelihood −16,824.4.

### Time to MCID

- 1,947 patients with follow-up; 1,420 events.
- Median time to MCID: 3 months.
- 24.9% still without MCID at 24 months.
- Cox concordance 0.524; the latent response class dominates and is not observed.

---

## 5. Missing data

A 200-replication simulation across MCAR, MAR and MNAR, 20% and 35% missingness, and four estimators.

| Mechanism | Complete case | Multiple imputation | δ-MI 1 | δ-MI 2 |
|---|---:|---:|---:|---:|
| MCAR 20% | ~0 bias | ~0 bias | positive bias | larger positive bias |
| MAR 20% | negative bias | small negative bias | positive bias | larger positive bias |
| MNAR 20% | negative bias | negative bias | smaller positive bias | larger positive bias |

The key result is not a single “corrected” number. It is that the estimator’s bias depends on an untestable missingness assumption. Complete-case analysis is not safe by default, and delta adjustment can overcorrect.

---

## 6. Responder prediction

Target: 12-month non-response, COMI improvement < 2 points.

| Model | AUROC | AUPRC | Brier | Calibration slope |
|---|---:|---:|---:|---:|
| Calibrated logistic | **0.874** | **0.735** | **0.128** | 0.13 |
| XGBoost | 0.857 | 0.710 | 0.136 | 0.11 |
| Random forest | 0.865 | 0.697 | 0.149 | 0.20 |

The model discriminates well but is overconfident at the extremes. The calibration curve is shown on the Models page. A 200-bootstrap coefficient ensemble provides a parameter-uncertainty band in the Responder Lab.

The model is trained on synthetic data. Its performance is optimistic by construction and is not evidence of clinical utility.

---

## 7. Negative findings and limitations

- Only 13.7% of registry trials have posted results; time-to-results is slow.
- The endpoint classifier confuses ambiguous composites, PRO-versus-PerfO cases and safety-versus-biomarker cases.
- The gold set is single-annotator; no inter-rater reliability.
- The synthetic cohort is calibrated to means, not to real patient-level heterogeneity.
- Complete-case analysis is biased under MAR/MNAR.
- The Cox model has weak discrimination.
- The responder model is not externally validated.
- No causal treatment effect, no meta-analysis, no clinical utility claim.

---

## 8. R cross-check

The R scripts independently reproduce the main longitudinal and survival estimates:

| Check | Python | R |
|---|---:|---:|
| Mixed-model intercept | 7.845 | 7.845 |
| Baseline severity coefficient | 1.414 | 1.390 |
| Random-intercept SD | 1.195 | 1.195 |
| Residual SD | 0.996 | 0.996 |
| Cox concordance | 0.524 | 0.524 |

The small baseline-severity difference reflects optimizer and parameterization differences. It is documented rather than hidden.

## 9. Reproducibility

- `make install && make data && make pipeline`
- Seeds: 20261205 (global), 20261206 (calibration).
- Artefacts and hashes: `reports/benchmarks/`, `data/manifests/`.
- Tests: 20 Python tests; ruff; mypy; Next.js typecheck and build.
- Static dashboard: Next.js 16, 11 routes, Vercel.

---

## 10. Conclusion

The project demonstrates a complete clinical data-science workflow: public registry ingestion, endpoint science, synthetic patient-level methods, missing-data sensitivity, prediction with calibration, and a user-facing evidence workspace. Its most important design choice is not the model — it is the refusal to blur real, literature-derived and synthetic evidence.
