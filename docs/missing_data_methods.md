# Missing-data methods

## Why this page exists

A complete-case analysis can be unbiased under MCAR and badly biased under MAR or MNAR. The project makes the assumption visible and quantifies what each estimator does when the truth is known.

## Mechanisms

| Mechanism | Assumption | Simulation |
|---|---|---|
| MCAR | Missingness independent of outcomes and covariates | Constant probability |
| MAR | Missingness explained by observed variables | Age, baseline severity, depression, 3-month COMI |
| MNAR | Missingness depends on the unobserved outcome | Latent 12-month COMI |
| Intermittent | Some visits missing, later visits observed | 10% auxiliary missingness at 3 and 6 months |

## Estimators

1. **Complete case** — mean 12-month COMI among patients with observed 12-month data.
2. **Multiple imputation** — 10 imputations from a linear model with baseline, 3-month, 6-month, age, sex, depression, fusion and complication; Rubin's rules.
3. **Delta-adjusted MI** — adds δ × missingness fraction to the imputed mean; δ = 1 and δ = 2 are sensitivity analyses, not preferred estimators.

MMRM is the primary longitudinal model on the Trajectories page; it is not repeated inside the 200-replication simulation because of runtime.

## Simulation design

| Parameter | Value |
|---|---|
| Replications | 200 |
| Mechanisms | MCAR, MAR, MNAR |
| Missingness rates | 20%, 35% |
| Estimators | CC, MI, δ-MI 1, δ-MI 2 |
| Summary cells | 24 |
| Metrics | Bias, RMSE, 95% CI coverage, mean CI width |

## Headline results

- **MCAR**: complete case and MI are approximately unbiased; coverage is near nominal.
- **MAR**: complete case is biased downward; MI removes most of the bias.
- **MNAR**: MI remains biased; delta adjustment trades bias for an untestable assumption.
- **δ choice**: δ = 1 is closer than δ = 2 in this simulation; the correct δ is not knowable from the data.

## Interpretation

The simulation is a methods demonstration, not an estimate of missingness in a real hospital. Real missingness also depends on discharge logistics, questionnaire burden, ePRO platform behaviour and patient preferences, which are only crudely represented.

## Artefacts

- `reports/benchmarks/missing_summary.json`
- `reports/benchmarks/missing_simulation.json`
- `reports/benchmarks/missing_simulation_replications.csv`
- `dashboard/src/data/missing.json`
