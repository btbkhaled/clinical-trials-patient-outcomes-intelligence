#!/usr/bin/env Rscript
# Independent random-intercept mixed-model check for COMI.
suppressPackageStartupMessages({
  library(nlme)
  library(jsonlite)
})

root <- getwd()
if (!dir.exists(file.path(root, "reports"))) root <- normalizePath("..")
data <- read.csv(file.path(root, "reports", "benchmarks", "spine_long.csv"))
data$visit <- factor(data$visit_months)
fit <- lme(
  value ~ visit + baseline_z + age_z + female + depression + fusion + complication,
  random = ~ 1 | patient_id,
  data = data,
  na.action = na.omit
)
fixed <- fixed.effects(fit)
output <- list(
  n_observations = nrow(data),
  n_patients = length(unique(data$patient_id)),
  fixed_effects = as.list(fixed),
  random_intercept_sd = as.numeric(VarCorr(fit)[1, 2]),
  residual_sd = as.numeric(fit$sigma),
  log_likelihood = as.numeric(logLik(fit))
)
write_json(output, file.path(root, "reports", "benchmarks", "r_mixed.json"), auto_unbox = TRUE, pretty = TRUE, digits = 6)
cat("R mixed-model check written\n")
