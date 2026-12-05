"""Longitudinal PROM models: mixed effects, GEE, time-to-MCID and Cox."""

from __future__ import annotations

from typing import Any

import numpy as np
import pandas as pd
import patsy
import statsmodels.api as sm
import statsmodels.formula.api as smf
from lifelines import CoxPHFitter, KaplanMeierFitter
from lifelines.statistics import proportional_hazard_test

MCID_COMI = 2.0


def prepare_spine(long: pd.DataFrame, patients: pd.DataFrame) -> pd.DataFrame:
    comi = long[(long["cohort"] == "SYN-SPINE-01") & (long["outcome"] == "COMI") & (long["observed"])].copy()
    data = comi.merge(
        patients[["patient_id", "sex", "procedure", "complication", "baseline_comi"]],
        on="patient_id",
        how="left",
    )
    data["recovery"] = 1 - np.exp(-data["visit_months"] / 2.5)
    data["time_scaled"] = data["visit_months"] / 24.0
    data["baseline_z"] = (data["baseline_comi"] - data["baseline_comi"].mean()) / data["baseline_comi"].std(ddof=0)
    data["age_z"] = (data["age"] - data["age"].mean()) / data["age"].std(ddof=0)
    data["female"] = (data["sex"] == "Female").astype(int)
    data["fusion"] = (data["procedure"] == "Decompression + fusion").astype(int)
    return data


def fit_mixed(data: pd.DataFrame) -> tuple[Any, dict[str, Any]]:
    formula = (
        "value ~ C(visit_months, Treatment(reference=0.0)) + baseline_z + age_z + female + depression + fusion + complication "
        "+ C(visit_months, Treatment(reference=0.0)):baseline_z"
    )
    model = smf.mixedlm(formula, data, groups=data["patient_id"], re_formula="~1")
    result = model.fit(method="lbfgs", maxiter=600, disp=False)
    variance = float(result.cov_re.iloc[0, 0])
    residual = float(result.scale)
    icc = float(variance / (variance + residual)) if (variance + residual) > 0 else 0.0
    fixed = {
        name: {
            "estimate": float(result.params[name]),
            "se": float(result.bse[name]),
            "ci_low": float(result.conf_int().loc[name, 0]),
            "ci_high": float(result.conf_int().loc[name, 1]),
            "p_value": float(result.pvalues[name]),
        }
        for name in result.params.index
    }
    return result, {
        "formula": formula,
        "n_observations": len(data),
        "n_patients": int(data["patient_id"].nunique()),
        "fixed_effects": fixed,
        "random_effect_variance": variance,
        "residual_variance": residual,
        "icc": icc,
        "converged": bool(result.converged),
        "log_likelihood": float(result.llf),
        "aic": float(result.aic),
    }


def fit_gee(data: pd.DataFrame) -> dict[str, Any]:
    formula = (
        "value ~ C(visit_months, Treatment(reference=0.0)) + baseline_z + age_z + female + depression + fusion + complication"
    )
    model = smf.gee(
        formula,
        groups="patient_id",
        data=data,
        family=sm.families.Gaussian(),
        cov_struct=sm.cov_struct.Exchangeable(),
    )
    result = model.fit()
    return {
        "formula": formula,
        "params": {name: float(value) for name, value in result.params.items()},
        "bse": {name: float(value) for name, value in result.bse.items()},
        "ci_low": {name: float(value) for name, value in result.conf_int()[0].items()},
        "ci_high": {name: float(value) for name, value in result.conf_int()[1].items()},
        "n_observations": len(data),
        "n_patients": int(data["patient_id"].nunique()),
    }


def time_to_mcid(long: pd.DataFrame, patients: pd.DataFrame) -> pd.DataFrame:
    comi = long[(long["cohort"] == "SYN-SPINE-01") & (long["outcome"] == "COMI")].copy()
    baseline = comi[comi["visit_months"] == 0.0].set_index("patient_id")["value"].rename("baseline")
    comi = comi.merge(baseline, on="patient_id", how="left")
    comi["improvement"] = comi["baseline"] - comi["value"]
    comi = comi[comi["observed"] & (comi["visit_months"] > 0)].sort_values(["patient_id", "visit_months"])
    rows = []
    for patient_id, group in comi.groupby("patient_id"):
        event = group[group["improvement"] >= MCID_COMI]
        if len(event):
            rows.append({"patient_id": patient_id, "time": float(event["visit_months"].iloc[0]), "event": 1})
        else:
            rows.append({"patient_id": patient_id, "time": float(group["visit_months"].max()), "event": 0})
    survival = pd.DataFrame(rows)
    survival = survival.merge(
        patients[["patient_id", "age", "sex", "depression", "procedure", "complication", "baseline_comi"]],
        on="patient_id",
        how="left",
    )
    survival["age_z"] = (survival["age"] - survival["age"].mean()) / survival["age"].std(ddof=0)
    survival["baseline_z"] = (survival["baseline_comi"] - survival["baseline_comi"].mean()) / survival["baseline_comi"].std(
        ddof=0
    )
    survival["female"] = (survival["sex"] == "Female").astype(int)
    survival["fusion"] = (survival["procedure"] == "Decompression + fusion").astype(int)
    return survival


def kaplan_meier(survival: pd.DataFrame) -> tuple[pd.DataFrame, dict[str, Any]]:
    kmf = KaplanMeierFitter()
    kmf.fit(survival["time"], event_observed=survival["event"])
    timeline = kmf.survival_function_.reset_index()
    timeline.columns = ["time", "survival"]
    timeline["ci_low"] = kmf.confidence_interval_.iloc[:, 0].to_numpy()
    timeline["ci_high"] = kmf.confidence_interval_.iloc[:, 1].to_numpy()
    summary = {
        "n": len(survival),
        "events": int(survival["event"].sum()),
        "median_time_to_mcid": float(kmf.median_survival_time_) if np.isfinite(kmf.median_survival_time_) else None,
        "survival_at_3m": float(kmf.predict(3.0)),
        "survival_at_12m": float(kmf.predict(12.0)),
        "survival_at_24m": float(kmf.predict(24.0)),
    }
    return timeline, summary


def cox_model(survival: pd.DataFrame) -> tuple[pd.DataFrame, dict[str, Any]]:
    covariates = ["age_z", "female", "baseline_z", "depression", "fusion", "complication"]
    cph = CoxPHFitter(penalizer=0.1)
    cph.fit(survival[["time", "event", *covariates]], duration_col="time", event_col="event")
    summary = cph.summary.reset_index().rename(columns={"index": "covariate"})
    summary = summary[["covariate", "coef", "exp(coef)", "se(coef)", "exp(coef) lower 95%", "exp(coef) upper 95%", "p"]]
    summary.columns = ["covariate", "coef", "hr", "se", "hr_low", "hr_high", "p"]
    ph = proportional_hazard_test(cph, survival[["time", "event", *covariates]], time_transform="rank")
    ph_table = ph.summary.reset_index().rename(columns={"index": "covariate"})
    return summary, {
        "concordance": float(cph.concordance_index_),
        "n": len(survival),
        "events": int(survival["event"].sum()),
        "ph_test": ph_table.to_dict(orient="records"),
    }


def trajectory_predictions(result: Any, data: pd.DataFrame) -> pd.DataFrame:
    grid = []
    for months in [0.0, 0.25, 3.0, 6.0, 12.0, 24.0]:
        grid.append(
            {
                "visit_months": months,
                "recovery": 1 - np.exp(-months / 2.5),
                "baseline_z": 0.0,
                "age_z": 0.0,
                "female": 0,
                "depression": 0,
                "fusion": 0,
                "complication": 0,
            }
        )
    grid_df = pd.DataFrame(grid)
    grid_df["time_scaled"] = grid_df["visit_months"] / 24.0
    prediction = result.predict(grid_df)
    grid_df["predicted"] = prediction.to_numpy()
    formula = result.model.formula.split("~", 1)[1]
    design = patsy.dmatrix(formula, grid_df, return_type="dataframe")
    fe = result.fe_params
    design = design.reindex(columns=fe.index, fill_value=0.0)
    cov = result.cov_params().loc[fe.index, fe.index]
    se = np.sqrt(np.clip(np.einsum("ij,jk,ik->i", design.to_numpy(), cov.to_numpy(), design.to_numpy()), 0, None))
    grid_df["ci_low"] = grid_df["predicted"] - 1.96 * se
    grid_df["ci_high"] = grid_df["predicted"] + 1.96 * se
    return grid_df
