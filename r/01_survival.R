#!/usr/bin/env Rscript
# Independent Cox check for time to MCID.
suppressPackageStartupMessages({
  library(survival)
  library(jsonlite)
})

root <- getwd()
if (!dir.exists(file.path(root, "reports"))) root <- normalizePath("..")
data <- read.csv(file.path(root, "reports", "benchmarks", "survival_data.csv"))
fit <- coxph(
  Surv(time, event) ~ age_z + female + baseline_z + depression + fusion + complication,
  data = data
)
summary_fit <- summary(fit)
coefficients <- data.frame(
  covariate = rownames(summary_fit$coefficients),
  hr = summary_fit$coefficients[, "exp(coef)"],
  hr_low = summary_fit$conf.int[, "lower .95"],
  hr_high = summary_fit$conf.int[, "upper .95"],
  p = summary_fit$coefficients[, "Pr(>|z|)"],
  row.names = NULL
)
output <- list(
  n = nrow(data),
  events = sum(data$event),
  concordance = unname(summary_fit$concordance[1]),
  coefficients = coefficients
)
write_json(output, file.path(root, "reports", "benchmarks", "r_survival.json"), auto_unbox = TRUE, pretty = TRUE, digits = 6)
cat("R Cox check written\n")
