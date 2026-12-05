# Synthetic PROM cohort

## What it is

A documented, versioned synthetic longitudinal cohort of 2,800 patients:

| Cohort | n | Procedure | Purpose |
|---|---:|---|---|
| `SYN-SPINE-01` | 2,000 | Lumbar decompression ± fusion | Primary longitudinal cohort |
| `SYN-TKA-01` | 800 | Total knee arthroplasty | Transportability comparator |

Six visits: baseline, 6 weeks, 3 months, 6 months, 12 months, 24 months. Six outcomes: COMI (spine only), EQ-5D-5L index, EQ-VAS, PROMIS PF, pain NRS, satisfaction. Total: 96,000 patient-visit-outcome rows.

## What it is not

- Not a reconstruction of real patients.
- Not a synthetic copy of any hospital, registry or trial.
- Not calibrated to individual patient data.
- Not a source of clinical evidence.

## Data-generating process

1. **Covariates** — age, sex, BMI, smoking, depression, ASA, procedure, levels, complication.
2. **Latent response class** — early (61%), late (15%), non-responder (24%), matching the published COMI response pattern.
3. **Class-specific COMI curves** — early responders improve rapidly and plateau; late responders improve slowly; non-responders improve minimally.
4. **Other outcomes** — calibrated mean trajectories plus patient-level deviations and measurement error.
5. **Correlated outcomes** — a shared recovery factor and correlated residuals preserve the cross-instrument structure.
6. **Missingness** — MCAR/MAR/MNAR mixture, monotone dropout for a subset, intermittent missingness, ePRO mode effects.

## Calibration

| Target | Value |
|---|---|
| COMI baseline | 8.03 |
| COMI 3 months | 4.76 |
| COMI 12 months | 4.69 |
| COMI 24 months | 4.61 |
| PROMIS PF baseline → 24 months | 34 → 43 |
| EQ-5D index baseline → 12 months | 0.36 → 0.64 |
| COMI MCID | 2 points |
| Early / late / non-response | 61% / 15% / 24% |

Achieved calibration error is reported in `reports/benchmarks/prom_calibration.json`. The mean absolute difference across anchored cells is approximately 0.10; the maximum is approximately 0.59 on the EQ-VAS 0–100 scale.

## Missingness

| Visit | Missing COMI |
|---|---:|
| Baseline | 0.0% |
| 6 weeks | 7.9% |
| 3 months | 9.8% |
| 6 months | 13.3% |
| 12 months | 19.8% |
| 24 months | 30.6% |

These rates are generated, not observed. They are chosen to exercise realistic longitudinal methods.

## Versioning

- Cohort ID: `SYN-2026.12-v1`
- Global seed: `20261205`
- DGP: `src/clinical_intel/proms/synthetic.py`
- Artefacts: `data/processed/prom_patients.parquet`, `prom_long.parquet`
- Calibration: `reports/benchmarks/prom_calibration.json`

## Ethical note

No real patient data are used. The cohort is synthetic and every patient-level artefact is labelled `synthetic: true`. Any apparent clinical pattern is a property of the simulation.
