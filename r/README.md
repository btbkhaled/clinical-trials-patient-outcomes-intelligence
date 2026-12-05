# R cross-checks

R is used as an independent implementation check, not as the production runtime.

| Script | Check | Output |
|---|---|---|
| `01_survival.R` | Cox model for time to MCID | `reports/benchmarks/r_survival.json` |
| `02_mixed_models.R` | Random-intercept mixed model for COMI | `reports/benchmarks/r_mixed.json` |

Run:

```bash
Rscript r/01_survival.R
Rscript r/02_mixed_models.R
```

Both scripts read committed CSV artefacts. Differences from the Python estimates are expected to be small; they are documented rather than hidden. R packages are not required for the dashboard or the CI core; the R check is an optional reproducibility layer.
