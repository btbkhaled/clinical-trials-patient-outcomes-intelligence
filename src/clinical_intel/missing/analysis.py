"""Missing-data diagnostics and a truth-known simulation study."""

from __future__ import annotations

from typing import Any

import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression


def wide_comi(long: pd.DataFrame, patients: pd.DataFrame) -> pd.DataFrame:
    comi = long[(long["cohort"] == "SYN-SPINE-01") & (long["outcome"] == "COMI")]
    wide = comi.pivot_table(index="patient_id", columns="visit_months", values="value", aggfunc="first")
    wide = wide.rename(columns={0.0: "comi_0", 0.25: "comi_6w", 3.0: "comi_3", 6.0: "comi_6", 12.0: "comi_12", 24.0: "comi_24"})
    wide = wide.reset_index().merge(
        patients[
            [
                "patient_id",
                "age",
                "sex",
                "depression",
                "procedure",
                "complication",
                "baseline_comi",
                "responder_class",
                "epro_mode",
            ]
        ],
        on="patient_id",
        how="left",
    )
    wide["female"] = (wide["sex"] == "Female").astype(int)
    wide["fusion"] = (wide["procedure"] == "Decompression + fusion").astype(int)
    wide["age_z"] = (wide["age"] - wide["age"].mean()) / wide["age"].std(ddof=0)
    wide["baseline_z"] = (wide["baseline_comi"] - wide["baseline_comi"].mean()) / wide["baseline_comi"].std(ddof=0)
    return wide


def missingness_summary(long: pd.DataFrame) -> dict[str, Any]:
    spine = long[long["cohort"] == "SYN-SPINE-01"]
    by_visit = (
        spine.groupby(["outcome", "visit_months"])["observed"]
        .mean()
        .reset_index()
        .rename(columns={"observed": "observed_fraction"})
    )
    by_visit["missing_fraction"] = 1 - by_visit["observed_fraction"]
    patterns = (
        spine[spine["outcome"] == "COMI"]
        .pivot_table(index="patient_id", columns="visit_months", values="observed", aggfunc="first")
        .astype(bool)
    )
    pattern_counts = patterns.apply(lambda row: "".join("1" if value else "0" for value in row), axis=1).value_counts()
    return {
        "by_outcome_visit": by_visit.round(4).to_dict(orient="records"),
        "patterns": [{"pattern": pattern, "n": int(n)} for pattern, n in pattern_counts.head(15).items()],
        "complete_cases": int(patterns.all(axis=1).sum()),
        "patients": len(patterns),
    }


def _calibrate_intercept(linear_predictor: np.ndarray, target_rate: float) -> float:
    low, high = -12.0, 12.0
    for _ in range(60):
        mid = (low + high) / 2
        rate = float(np.mean(1 / (1 + np.exp(-(linear_predictor + mid)))))
        if rate < target_rate:
            low = mid
        else:
            high = mid
    return (low + high) / 2


def impose_missing(
    wide: pd.DataFrame,
    mechanism: str,
    rate: float,
    rng: np.random.Generator,
) -> pd.Series:
    if mechanism == "MCAR":
        linear = np.zeros(len(wide))
    elif mechanism == "MAR":
        linear = (
            0.55 * wide["age_z"].fillna(0).to_numpy()
            + 0.45 * wide["baseline_z"].fillna(0).to_numpy()
            + 0.35 * wide["depression"].fillna(0).to_numpy()
            + 0.30 * ((wide["comi_3"].fillna(wide["comi_3"].median()) - wide["comi_3"].mean()) / wide["comi_3"].std(ddof=0)).to_numpy()
        )
    elif mechanism == "MNAR":
        linear = (
            0.75 * ((wide["comi_12"].fillna(wide["comi_12"].mean()) - wide["comi_12"].mean()) / wide["comi_12"].std(ddof=0)).to_numpy()
            + 0.20 * wide["age_z"].fillna(0).to_numpy()
        )
    else:
        raise ValueError(mechanism)
    intercept = _calibrate_intercept(linear, rate)
    probability = 1 / (1 + np.exp(-(linear + intercept)))
    return pd.Series(rng.random(len(wide)) < probability, index=wide.index)


def _fill_auxiliary(frame: pd.DataFrame, rng: np.random.Generator) -> pd.DataFrame:
    data = frame.copy()
    for column in ["comi_3", "comi_6"]:
        missing = data[column].isna()
        if missing.any():
            median = data[column].median()
            data.loc[missing, column] = median + rng.normal(0, data[column].std(ddof=0) * 0.25, missing.sum())
    return data


def _impute_12m(frame: pd.DataFrame, mask: pd.Series, m: int, rng: np.random.Generator) -> list[tuple[float, float]]:
    predictors = ["comi_0", "comi_3", "comi_6", "age", "female", "depression", "fusion", "complication"]
    estimates: list[tuple[float, float]] = []
    for _ in range(m):
        data = _fill_auxiliary(frame, rng)
        observed = (~mask) & data["comi_12"].notna()
        model = LinearRegression()
        model.fit(data.loc[observed, predictors], data.loc[observed, "comi_12"])
        predicted = model.predict(data.loc[mask, predictors])
        residual_sd = float(np.std(data.loc[observed, "comi_12"] - model.predict(data.loc[observed, predictors]), ddof=1))
        imputed = predicted + rng.normal(0, residual_sd, len(predicted))
        full = data["comi_12"].copy()
        full.loc[mask] = imputed
        estimates.append((float(full.mean()), float(full.var(ddof=1) / len(full))))
    return estimates


def _rubin(estimates: list[float], variances: list[float]) -> tuple[float, float]:
    m = len(estimates)
    qbar = float(np.mean(estimates))
    ubar = float(np.mean(variances))
    b = float(np.var(estimates, ddof=1))
    total = ubar + (1 + 1 / m) * b
    return qbar, float(np.sqrt(total))


def estimate_methods(wide: pd.DataFrame, mask: pd.Series, delta: float, rng: np.random.Generator) -> dict[str, float]:
    observed = (~mask) & wide["comi_12"].notna()
    y = wide.loc[observed, "comi_12"]
    cc_mean = float(y.mean())
    cc_se = float(y.std(ddof=1) / np.sqrt(len(y)))
    imputations = _impute_12m(wide, mask, m=10, rng=rng)
    mi_mean, mi_se = _rubin([value[0] for value in imputations], [value[1] for value in imputations])
    delta1_mean = mi_mean + 1.0 * float(mask.mean())
    delta1_se = mi_se
    delta2_mean = mi_mean + 2.0 * float(mask.mean())
    delta2_se = mi_se
    return {
        "cc_mean": cc_mean,
        "cc_se": cc_se,
        "mi_mean": mi_mean,
        "mi_se": mi_se,
        "delta1_mean": delta1_mean,
        "delta1_se": delta1_se,
        "delta2_mean": delta2_mean,
        "delta2_se": delta2_se,
    }


def simulate(wide: pd.DataFrame, reps: int = 200, seed: int = 20261205) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    true_mean = float(wide["comi_12"].mean())
    rows = []
    for mechanism in ("MCAR", "MAR", "MNAR"):
        for rate in (0.20, 0.35):
            for rep in range(reps):
                mask = impose_missing(wide, mechanism, rate, rng)
                # Auxiliary visits are also missing, to make MI realistic.
                aux_mask = rng.random(len(wide)) < 0.10
                frame = wide.copy()
                frame.loc[aux_mask, ["comi_3", "comi_6"]] = np.nan
                estimates = estimate_methods(frame, mask, delta=2.0, rng=rng)
                rows.append(
                    {
                        "mechanism": mechanism,
                        "rate": rate,
                        "rep": rep,
                        "true_mean": true_mean,
                        **estimates,
                    }
                )
    return pd.DataFrame(rows)


def summarise_simulation(results: pd.DataFrame) -> dict[str, Any]:
    rows = []
    for (mechanism, rate), group in results.groupby(["mechanism", "rate"]):
        for method, mean_col, se_col in (
            ("Complete case", "cc_mean", "cc_se"),
            ("Multiple imputation", "mi_mean", "mi_se"),
            ("Delta-adjusted MI (δ=1)", "delta1_mean", "delta1_se"),
            ("Delta-adjusted MI (δ=2)", "delta2_mean", "delta2_se"),
        ):
            estimate = group[mean_col]
            se = group[se_col]
            bias = float((estimate - group["true_mean"]).mean())
            rmse = float(np.sqrt(np.mean((estimate - group["true_mean"]) ** 2)))
            coverage = float(np.mean(np.abs(estimate - group["true_mean"]) <= 1.96 * se))
            rows.append(
                {
                    "mechanism": mechanism,
                    "rate": float(rate),
                    "method": method,
                    "bias": bias,
                    "rmse": rmse,
                    "coverage": coverage,
                    "mean_ci_width": float((2 * 1.96 * se).mean()),
                    "true_mean": float(group["true_mean"].iloc[0]),
                }
            )
    summary = pd.DataFrame(rows)
    return {
        "rows": summary.round(4).to_dict(orient="records"),
        "replications": int(results["rep"].nunique()),
        "scenarios": len(summary),
    }
