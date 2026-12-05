# Model cards

## 1. Endpoint classifier

**Purpose:** Assign a transparent endpoint class to ClinicalTrials.gov outcome text.

**Inputs:** Outcome measure, description and time frame.

**Outputs:** One of 9 predicted classes (PRO, ClinRO, PerfO, Survival, Biomarker, Imaging, Safety, Composite, Other). ObsRO is in the taxonomy but has no training examples.

**Training data:** 73,848 rule-labeled outcome measures from the 2026-12-05 snapshot.

**Evaluation data:** 270 audited outcomes stratified by rule class.

**Performance:** Accuracy 87.0%, macro-F1 0.772 on the audited set. Gold-only 5-fold CV: accuracy 73.3%, macro-F1 0.639.

**Limitations:** Weakly supervised labels; single-annotator audit; no inter-rater reliability; ambiguous composites; no ObsRO examples.

**Use:** Screening and exploration only. Not a regulatory classifier or a substitute for a coding manual.

---

## 2. 12-month non-response model

**Purpose:** Estimate the probability of COMI improvement below 2 points at 12 months in the synthetic spine cohort.

**Inputs:** Baseline COMI, 6-week COMI, 6-week COMI change, baseline PROMIS PF, baseline pain NRS, age, sex, depression, fusion, complication.

**Output:** Probability of non-response, with a 200-bootstrap parameter-uncertainty band.

**Training data:** 2,000 synthetic spine patients.

**Validation:** 5-fold stratified cross-validation with nested Platt calibration.

**Performance:** AUROC 0.874, AUPRC 0.735, Brier 0.128, calibration slope 0.13.

**Limitations:** Synthetic data; optimistic by construction; overconfident at the extremes; no external validation; no prospective evaluation; no clinical utility study.

**Use:** Portfolio demonstration only. Not for triage, treatment selection, counselling or resource allocation.

---

## 3. Longitudinal COMI model

**Purpose:** Estimate visit-specific mean COMI under a MAR assumption.

**Specification:** Random-intercept mixed model with visit-specific fixed effects, baseline severity, age, sex, depression, fusion, complication and visit × baseline interaction.

**Data:** 10,375 observed COMI rows from 2,000 synthetic spine patients.

**Performance:** Converged; ICC 0.59; residual variance 0.993; log-likelihood −16,824.4.

**Inference:** Standard errors are model-based; the model does not adjust for reoperation, death or non-random dropout beyond the MAR assumption.

**Use:** Methods demonstration, not a causal treatment-effect estimate.
