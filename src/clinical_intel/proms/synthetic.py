"""Documented synthetic longitudinal PROM cohort.

The cohort is not a reconstruction of real patients. It is a simulation whose
marginal trajectories are calibrated to published aggregate summaries. Every
row carries ``synthetic=True`` in the exported artefacts.
"""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd

VISITS = [0.0, 0.25, 3.0, 6.0, 12.0, 24.0]
VISIT_LABELS = ["Baseline", "6 weeks", "3 months", "6 months", "12 months", "24 months"]

# Marginal targets. Values are anchored where a source is available and marked
# as assumptions otherwise in data/manifests/prom_anchors.csv.
TARGETS = {
    "COMI": {
        "spine": [8.03, 7.03, 4.76, 4.72, 4.69, 4.61],
        "tka": [np.nan] * 6,
        "sd": 1.53,
        "noise": 0.55,
        "bounds": (0.0, 10.0),
        "direction": -1,
    },
    "EQ5D_INDEX": {
        "spine": [0.36, 0.45, 0.55, 0.60, 0.64, 0.64],
        "tka": [0.45, 0.52, 0.61, 0.68, 0.72, 0.72],
        "sd": 0.28,
        "noise": 0.07,
        "bounds": (-0.2, 1.0),
        "direction": 1,
    },
    "EQ_VAS": {
        "spine": [50.0, 56.0, 61.0, 64.0, 65.0, 65.0],
        "tka": [52.0, 58.0, 64.0, 68.0, 70.0, 70.0],
        "sd": 20.0,
        "noise": 7.0,
        "bounds": (0.0, 100.0),
        "direction": 1,
    },
    "PROMIS_PF": {
        "spine": [34.0, 37.0, 40.0, 42.0, 43.0, 43.0],
        "tka": [33.0, 36.0, 39.0, 41.0, 42.0, 42.0],
        "sd": 6.0,
        "noise": 3.5,
        "bounds": (20.0, 80.0),
        "direction": 1,
    },
    "PAIN_NRS": {
        "spine": [6.6, 5.6, 4.6, 4.4, 4.2, 4.2],
        "tka": [6.0, 5.2, 4.2, 3.5, 3.0, 3.0],
        "sd": 2.2,
        "noise": 0.9,
        "bounds": (0.0, 10.0),
        "direction": -1,
    },
    "SATISFACTION": {
        "spine": [2.5, 3.2, 3.7, 3.9, 4.0, 4.0],
        "tka": [2.5, 3.3, 3.8, 4.0, 4.1, 4.1],
        "sd": 1.0,
        "noise": 0.55,
        "bounds": (1.0, 5.0),
        "direction": 1,
    },
}


@dataclass(frozen=True)
class CohortConfig:
    n_spine: int = 2000
    n_tka: int = 800
    seed: int = 20261205
    missing_scale: float = 1.0
    mnar_strength: float = 0.55


def _trunc_normal(rng: np.random.Generator, mean: float, sd: float, low: float, high: float, size: int) -> np.ndarray:
    values = rng.normal(mean, sd, size=size)
    return np.clip(values, low, high)


def _patient_frame(config: CohortConfig) -> pd.DataFrame:
    rng = np.random.default_rng(config.seed)
    n = config.n_spine + config.n_tka
    cohort = np.array(["SYN-SPINE-01"] * config.n_spine + ["SYN-TKA-01"] * config.n_tka)
    age = np.where(
        cohort == "SYN-SPINE-01",
        _trunc_normal(rng, 62.0, 12.0, 18.0, 90.0, n),
        _trunc_normal(rng, 68.0, 9.0, 35.0, 90.0, n),
    )
    sex = rng.choice(["Female", "Male"], size=n, p=[0.55, 0.45])
    bmi = _trunc_normal(rng, 28.0, 5.0, 17.0, 45.0, n)
    smoker = rng.binomial(1, 0.18, n)
    depression = rng.binomial(1, 0.20, n)
    asa = rng.choice([1, 2, 3], size=n, p=[0.28, 0.56, 0.16])
    procedure = np.where(
        cohort == "SYN-SPINE-01",
        rng.choice(["Decompression", "Decompression + fusion"], size=n, p=[0.68, 0.32]),
        "Total knee arthroplasty",
    )
    levels = np.where(
        (cohort == "SYN-SPINE-01") & (procedure == "Decompression + fusion"),
        rng.choice([1, 2, 3], size=n, p=[0.55, 0.35, 0.10]),
        1,
    )
    complication = rng.binomial(1, np.where(cohort == "SYN-SPINE-01", 0.08, 0.06), n)
    baseline_comi = np.where(
        cohort == "SYN-SPINE-01",
        _trunc_normal(rng, 8.03, 1.53, 3.0, 10.0, n),
        np.nan,
    )
    patients = pd.DataFrame(
        {
            "patient_id": [f"SYN-{i:05d}" for i in range(1, n + 1)],
            "cohort": cohort,
            "synthetic": True,
            "age": np.round(age, 1),
            "sex": sex,
            "bmi": np.round(bmi, 1),
            "smoker": smoker,
            "depression": depression,
            "asa": asa,
            "procedure": procedure,
            "levels": levels,
            "complication": complication,
            "baseline_comi": np.round(baseline_comi, 2),
            "responder_class": rng.choice(["Early", "Late", "Non"], size=n, p=[0.61, 0.15, 0.24]),
            "epro_mode": rng.choice(["Smartphone", "Tablet", "Paper"], size=n, p=[0.60, 0.25, 0.15]),
        }
    )
    return patients


def _latent_effects(patients: pd.DataFrame, rng: np.random.Generator) -> pd.DataFrame:
    """Patient-level deviations shared across outcomes (a recovery factor)."""
    n = len(patients)
    severity = (patients["baseline_comi"] - 8.03) / 1.53
    severity = severity.fillna(0.0)
    age_z = (patients["age"] - patients["age"].mean()) / patients["age"].std(ddof=0)
    bmi_z = (patients["bmi"] - patients["bmi"].mean()) / patients["bmi"].std(ddof=0)
    covariates = (
        0.18 * severity
        - 0.11 * age_z
        - 0.06 * bmi_z
        - 0.22 * patients["depression"]
        - 0.28 * patients["complication"]
        - 0.05 * patients["smoker"]
        + 0.04 * (patients["sex"] == "Female")
        + 0.05 * (patients["cohort"] == "SYN-TKA-01")
    )
    intercept = rng.normal(0.0, 0.38, n)
    slope = rng.normal(0.0, 0.28, n)
    # Correlated random effects: patients with a better intercept tend to have a flatter slope.
    slope = -0.25 * intercept + np.sqrt(1 - 0.25**2) * slope
    return pd.DataFrame(
        {
            "patient_id": patients["patient_id"],
            "recovery_factor": intercept + covariates.to_numpy(),
            "slope_factor": slope,
        }
    )


def _outcome_rows(patients: pd.DataFrame, effects: pd.DataFrame, config: CohortConfig) -> pd.DataFrame:
    rng = np.random.default_rng(config.seed + 1)
    merged = patients.merge(effects, on="patient_id", how="left")
    rows: list[pd.DataFrame] = []
    for outcome, spec in TARGETS.items():
        for cohort in ("SYN-SPINE-01", "SYN-TKA-01"):
            mask = merged["cohort"] == cohort
            subset = merged.loc[mask].copy()
            targets = np.array(spec["spine" if cohort == "SYN-SPINE-01" else "tka"], dtype=float)
            if np.isnan(targets).all():
                continue
            base_sd = float(spec["sd"])
            direction = int(spec["direction"])
            # Baseline values: COMI uses the measured baseline; others use the target mean.
            if outcome == "COMI":
                baseline = subset["baseline_comi"].to_numpy()
            else:
                baseline = targets[0] + rng.normal(0, base_sd * 0.55, len(subset))
            long_rows = []
            for j, (visit, label) in enumerate(zip(VISITS, VISIT_LABELS, strict=True)):
                target = targets[j]
                if np.isnan(target):
                    value = np.full(len(subset), np.nan)
                else:
                    if outcome == "COMI":
                        curves = {
                            "Early": [0.0, 1.6, 4.8, 4.7, 4.6, 4.6],
                            "Late": [0.0, 0.5, 1.5, 2.0, 2.5, 2.8],
                            "Non": [0.0, 0.2, 0.5, 0.5, 0.5, 0.5],
                        }
                        curve_map = pd.Series({str(key): values[j] for key, values in curves.items()})
                        class_curve = subset["responder_class"].map(curve_map).to_numpy(dtype=float)
                        value = (
                            baseline
                            - class_curve
                            + 0.12 * subset["recovery_factor"].to_numpy()
                            + 0.10 * subset["slope_factor"].to_numpy() * (visit / 24.0)
                            + rng.normal(0, float(spec["noise"]), len(subset))
                        )
                    else:
                        improvement = target - targets[0]
                        patient_curve = improvement * (1.0 + 0.10 * subset["recovery_factor"].to_numpy())
                        patient_curve += 0.35 * direction * subset["slope_factor"].to_numpy() * (visit / 24.0)
                        value = baseline + patient_curve + rng.normal(0, float(spec["noise"]), len(subset))
                    value = np.clip(value, spec["bounds"][0], spec["bounds"][1])
                long_rows.append(
                    pd.DataFrame(
                        {
                            "patient_id": subset["patient_id"].to_numpy(),
                            "cohort": cohort,
                            "visit_months": visit,
                            "visit_label": label,
                            "outcome": outcome,
                            "value": np.round(value, 3),
                        }
                    )
                )
            rows.append(pd.concat(long_rows, ignore_index=True))
    return pd.concat(rows, ignore_index=True)


def _missingness(long: pd.DataFrame, patients: pd.DataFrame, config: CohortConfig) -> pd.DataFrame:
    rng = np.random.default_rng(config.seed + 2)
    data = long.merge(patients[["patient_id", "age", "depression", "epro_mode"]], on="patient_id", how="left")
    age_z = (data["age"] - data["age"].mean()) / data["age"].std(ddof=0)
    base = {0.0: 0.0, 0.25: 0.04, 3.0: 0.07, 6.0: 0.10, 12.0: 0.14, 24.0: 0.22}
    data["missing_prob"] = data["visit_months"].map(base).astype(float) * config.missing_scale
    data["missing_prob"] += 0.035 * age_z
    data["missing_prob"] += 0.045 * data["depression"]
    data["missing_prob"] += np.where(data["epro_mode"] == "Paper", 0.045, 0.0)
    data["missing_prob"] += np.where(data["visit_months"] >= 12.0, 0.025, 0.0)
    # MNAR: worse-than-expected outcomes are more likely to be missing.
    if "COMI" in set(data["outcome"]):
        comi = data[data["outcome"] == "COMI"][["patient_id", "visit_months", "value"]].rename(columns={"value": "comi_value"})
        data = data.merge(comi, on=["patient_id", "visit_months"], how="left")
        z = (data["comi_value"] - data["comi_value"].mean()) / max(data["comi_value"].std(ddof=0), 1e-6)
        data["missing_prob"] += np.where(data["outcome"] == "COMI", config.mnar_strength * 0.06 * z.fillna(0), 0.0)
        data = data.drop(columns=["comi_value"])
    data["missing_prob"] = data["missing_prob"].clip(0.01, 0.75)
    data["missing"] = rng.random(len(data)) < data["missing_prob"]
    # Monotone dropout for a subset of patients after the first missing visit.
    dropout_patients = set(
        rng.choice(data.loc[data["visit_months"] >= 3.0, "patient_id"].unique(), size=int(0.20 * data["patient_id"].nunique()), replace=False)
    )
    data = data.sort_values(["patient_id", "outcome", "visit_months"]).reset_index(drop=True)
    dropped = data.groupby(["patient_id", "outcome"])["missing"].cummax().astype(bool)
    data["missing"] = np.where(data["patient_id"].isin(dropout_patients), dropped, data["missing"])
    data.loc[data["visit_months"] == 0.0, "missing"] = False
    data["observed"] = ~data["missing"]
    data["value_observed"] = np.where(data["observed"], data["value"], np.nan)
    return data.drop(columns=["missing_prob"])


def generate_cohort(config: CohortConfig | None = None) -> tuple[pd.DataFrame, pd.DataFrame]:
    config = config or CohortConfig()
    patients = _patient_frame(config)
    rng = np.random.default_rng(config.seed)
    effects = _latent_effects(patients, rng)
    long = _outcome_rows(patients, effects, config)
    long = _missingness(long, patients, config)
    patients = patients.merge(effects, on="patient_id", how="left")
    patients["synthetic"] = True
    return patients, long


def calibration_report(patients: pd.DataFrame, long: pd.DataFrame) -> dict[str, Any]:
    observed = long[(long["observed"]) & (long["visit_months"].isin([0.0, 0.25, 3.0, 6.0, 12.0, 24.0]))]
    rows = []
    for (cohort, outcome), group in observed.groupby(["cohort", "outcome"]):
        for _, visit_group in group.groupby("visit_months"):
            rows.append(
                {
                    "cohort": cohort,
                    "outcome": outcome,
                    "visit_months": float(visit_group["visit_months"].iloc[0]),
                    "n_observed": len(visit_group),
                    "mean": float(visit_group["value"].mean()),
                    "sd": float(visit_group["value"].std(ddof=1)),
                }
            )
    achieved = pd.DataFrame(rows)
    targets = []
    for outcome, spec in TARGETS.items():
        for cohort, key in (("SYN-SPINE-01", "spine"), ("SYN-TKA-01", "tka")):
            for visit, value in zip(VISITS, spec[key], strict=True):
                if not np.isnan(value):
                    targets.append({"cohort": cohort, "outcome": outcome, "visit_months": visit, "target": value})
    target_df = pd.DataFrame(targets)
    merged = achieved.merge(target_df, on=["cohort", "outcome", "visit_months"], how="left")
    merged["difference"] = merged["mean"] - merged["target"]
    missing = (
        long.groupby(["cohort", "visit_months"])["observed"]
        .mean()
        .reset_index()
        .rename(columns={"observed": "observed_fraction"})
    )
    missing["missing_fraction"] = 1 - missing["observed_fraction"]
    return {
        "patients": len(patients),
        "observations": len(long),
        "synthetic": True,
        "calibration": merged.round(4).to_dict(orient="records"),
        "missingness": missing.round(4).to_dict(orient="records"),
        "max_abs_difference": float(merged["difference"].abs().max()),
        "mean_abs_difference": float(merged["difference"].abs().mean()),
    }


def save_cohort(patients: pd.DataFrame, long: pd.DataFrame, out_dir: Path) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    patients.to_parquet(out_dir / "prom_patients.parquet", index=False)
    long.to_parquet(out_dir / "prom_long.parquet", index=False)
