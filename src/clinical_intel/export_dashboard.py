"""Export all dashboard artefacts from the processed tables and reports."""

from __future__ import annotations

import hashlib
import json
import math
import shutil
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
import shap
from sklearn.inspection import permutation_importance
from xgboost import XGBClassifier

from clinical_intel.models.responder import FEATURES, build_dataset
from clinical_intel.reporting.analysis import design, endpoint_analysis, landscape, prepare_trials, reporting

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "data" / "processed"
REPORTS = ROOT / "reports" / "benchmarks"
DASHBOARD = ROOT / "dashboard" / "src" / "data"


def jsonable(value: Any) -> Any:
    if isinstance(value, dict):
        return {str(key): jsonable(item) for key, item in value.items()}
    if isinstance(value, (list, tuple)):
        return [jsonable(item) for item in value]
    if isinstance(value, (np.integer,)):
        return int(value)
    if isinstance(value, (np.floating,)):
        number = float(value)
        return None if (math.isnan(number) or math.isinf(number)) else number
    if isinstance(value, float):
        return None if (math.isnan(value) or math.isinf(value)) else value
    if isinstance(value, (np.bool_,)):
        return bool(value)
    if isinstance(value, pd.Timestamp):
        return value.isoformat()
    if value is None or isinstance(value, (str, int, float, bool)):
        return value
    return str(value)


def write(name: str, payload: Any) -> None:
    DASHBOARD.mkdir(parents=True, exist_ok=True)
    path = DASHBOARD / name
    path.write_text(json.dumps(jsonable(payload), indent=2, allow_nan=False) + "\n")
    print(f"[export] {name}: {path.stat().st_size / 1e6:.2f} MB")


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def load() -> dict[str, Any]:
    trials = pd.read_parquet(DATA / "trials.parquet")
    outcomes = pd.read_parquet(DATA / "outcomes_rules.parquet")
    patients = pd.read_parquet(DATA / "prom_patients.parquet")
    long = pd.read_parquet(DATA / "prom_long.parquet")
    return {"trials": trials, "outcomes": outcomes, "patients": patients, "long": long}


def overview(trials: pd.DataFrame, outcomes: pd.DataFrame, patients: pd.DataFrame, long: pd.DataFrame, artifacts: dict[str, Any]) -> dict[str, Any]:
    data = prepare_trials(trials)
    endpoint_metrics = artifacts["endpoint_metrics"]
    responder_metrics = artifacts["responder_metrics"]
    missing = artifacts["missing_simulation"]
    return {
        "snapshot_date": "2026-12-05",
        "headline": "From registry evidence to patient trajectories",
        "subhead": "A clinical evidence workspace for trial design, endpoint choice and patient-reported outcomes.",
        "total_trials": len(data),
        "total_outcomes": len(outcomes),
        "with_results": int(data["has_results"].sum()),
        "has_results_share": float(data["has_results"].mean()),
        "median_enrollment": float(data["enrollment"].median()),
        "year_min": int(data["start_year"].dropna().min()),
        "year_max": int(data["start_year"].dropna().max()),
        "phase_counts": data["phase_label"].value_counts().to_dict(),
        "condition_group_counts": data["condition_group"].value_counts().to_dict(),
        "sponsor_counts": data["sponsor_label"].value_counts().to_dict(),
        "prom_patients": len(patients),
        "prom_observations": len(long),
        "prom_missing_12m": float(1 - long[(long["cohort"] == "SYN-SPINE-01") & (long["visit_months"] == 12.0)]["observed"].mean()),
        "endpoint_macro_f1": float(endpoint_metrics["macro_f1"]),
        "endpoint_accuracy": float(endpoint_metrics["accuracy"]),
        "responder_auroc": float(responder_metrics["logistic_calibrated"]["auroc"]),
        "responder_brier": float(responder_metrics["logistic_calibrated"]["brier"]),
        "missing_scenarios": int(missing["scenarios"]),
        "missing_replications": int(missing["replications"]),
        "evidence_tiers": [
            {
                "id": "registry",
                "label": "REAL · registry",
                "description": "ClinicalTrials.gov API v2 snapshot, public trial metadata and outcome text.",
            },
            {
                "id": "literature",
                "label": "REAL · literature",
                "description": "Published aggregate PROM summaries used as calibration anchors; no individual patient data.",
            },
            {
                "id": "synthetic",
                "label": "SYNTHETIC",
                "description": "Versioned synthetic longitudinal cohort generated from a documented DGP.",
            },
            {
                "id": "illustrative",
                "label": "ILLUSTRATIVE",
                "description": "Scenario calculations and dashboard demonstrations, not clinical evidence.",
            },
        ],
        "what_this_is": [
            "A reproducible registry snapshot and trial-design analysis.",
            "A transparent endpoint taxonomy and browser-side classifier.",
            "A calibrated synthetic PROM cohort with longitudinal and missing-data methods.",
            "A responder calculator with calibration and uncertainty notes.",
        ],
        "what_this_is_not": [
            "Not real patient data, not employer or hospital data, not PHI.",
            "Not a meta-analysis or a causal treatment-effect estimate.",
            "Not a validated clinical prediction model or medical device.",
            "Not medical advice or a regulatory submission.",
        ],
    }


SENSITIVE_SPONSOR_HASHES = {
    "cdd7011ea6e9d376701c66635a4945b7871d1a3d44bb9662c5dd6573ccb9e02f",
    "36556dd248888564a987ad851bfb897574432d02a0c60c5ea909e0df0aae06ac",
    "2b14a2f34e2bda126fed99d185192a2496b1e9be6b7ab8e4000f9cd785bbc9c8",
}


def redact_sensitive(value: str | None) -> str:
    """Withhold a sponsor name identified by a pre-computed hash."""
    text = str(value or "")
    digest = hashlib.sha256(text.strip().lower().encode()).hexdigest()
    return "Sponsor withheld" if digest in SENSITIVE_SPONSOR_HASHES else text


def trials_export(data: pd.DataFrame, outcomes: pd.DataFrame) -> list[dict[str, Any]]:
    primary = outcomes[outcomes["role"] == "primary"].sort_values(["nct_id", "position"]).drop_duplicates("nct_id")
    first_class = primary.set_index("nct_id")["rule_label"].to_dict()
    rows = []
    for row in data.itertuples(index=False):
        rows.append(
            {
                "nct_id": row.nct_id,
                "title": redact_sensitive((row.brief_title or "")[:220]),
                "phase": row.phase_label,
                "status": row.overall_status or "UNKNOWN",
                "enrollment": None if pd.isna(row.enrollment) else int(row.enrollment),
                "year": None if pd.isna(row.start_year) else int(row.start_year),
                "sponsor": redact_sensitive((row.lead_sponsor or "")[:120]),
                "sponsor_class": row.sponsor_label,
                "conditions": redact_sensitive((row.conditions or "")[:180]),
                "countries": redact_sensitive((row.countries or "")[:100]),
                "group": row.condition_group,
                "has_results": bool(row.has_results),
                "primary_outcomes": int(row.primary_outcome_count or 0),
                "endpoint": first_class.get(row.nct_id, "Other"),
                "spirit_score": round(float(row.spirit_score), 2),
                "search": " ".join(
                    [
                        str(row.nct_id or ""),
                        redact_sensitive(row.brief_title or ""),
                        redact_sensitive(row.lead_sponsor or ""),
                        redact_sensitive(row.conditions or ""),
                        redact_sensitive(row.countries or ""),
                    ]
                ).lower()[:600],
            }
        )
    return rows


def proms_export(patients: pd.DataFrame, long: pd.DataFrame, calibration: dict[str, Any]) -> dict[str, Any]:
    observed = long[long["observed"]]
    distributions = []
    for (cohort, outcome), group in observed.groupby(["cohort", "outcome"]):
        for visit, visit_group in group.groupby("visit_months"):
            distributions.append(
                {
                    "cohort": cohort,
                    "outcome": outcome,
                    "visit": float(visit),
                    "n": len(visit_group),
                    "mean": float(visit_group["value"].mean()),
                    "sd": float(visit_group["value"].std(ddof=1)),
                    "median": float(visit_group["value"].median()),
                    "p25": float(visit_group["value"].quantile(0.25)),
                    "p75": float(visit_group["value"].quantile(0.75)),
                }
            )
    baseline = observed[observed["visit_months"] == 0.0].pivot_table(
        index="patient_id", columns="outcome", values="value", aggfunc="first"
    )
    correlation = baseline.corr().round(3).reset_index().rename(columns={"index": "outcome"})
    epro = (
        long[long["cohort"] == "SYN-SPINE-01"]
        .groupby(["epro_mode", "visit_months"])["observed"]
        .mean()
        .reset_index()
        .rename(columns={"observed": "compliance"})
    )
    anchors = [
        {"instrument": "COMI", "value": "8.03 → 4.76 at 3m → 4.69 at 12m", "source": "Sunderland 2021, Global Spine J", "doi": "10.1177/2192568219896541", "type": "anchored"},
        {"instrument": "COMI MCID", "value": "−2 points; 61% early, 15% late, 24% non-response", "source": "Sunderland 2021", "doi": "10.1177/2192568219896541", "type": "anchored"},
        {"instrument": "PROMIS PF", "value": "34 → 43 at 24m; MCID 5 points", "source": "Turcotte 2025, Int J Spine Surg", "doi": "10.1016/j.ijsp.2025.04.001", "type": "anchored"},
        {"instrument": "EQ-5D index", "value": "0.36 → 0.64 at 12m", "source": "Jansson 2009, JBJS Br", "doi": "10.1302/0301-620X.91B2.21119", "type": "anchored"},
        {"instrument": "EQ-VAS", "value": "50 → 65 (assumed trajectory)", "source": "Literature-informed assumption", "doi": "", "type": "assumed"},
    ]
    return {
        "distributions": distributions,
        "correlation": correlation.to_dict(orient="records"),
        "epro_compliance": epro.round(3).to_dict(orient="records"),
        "calibration": calibration,
        "anchors": anchors,
    }


def trajectories_export(patients: pd.DataFrame, long: pd.DataFrame, longitudinal: dict[str, Any]) -> dict[str, Any]:
    observed = long[long["observed"]]
    means = []
    for (cohort, outcome), group in observed.groupby(["cohort", "outcome"]):
        for visit, visit_group in group.groupby("visit_months"):
            means.append(
                {
                    "cohort": cohort,
                    "outcome": outcome,
                    "visit": float(visit),
                    "mean": float(visit_group["value"].mean()),
                    "ci_low": float(visit_group["value"].mean() - 1.96 * visit_group["value"].std(ddof=1) / np.sqrt(len(visit_group))),
                    "ci_high": float(visit_group["value"].mean() + 1.96 * visit_group["value"].std(ddof=1) / np.sqrt(len(visit_group))),
                    "n": len(visit_group),
                }
            )
    comi = long[(long["cohort"] == "SYN-SPINE-01") & (long["outcome"] == "COMI") & (long["observed"])]
    wide = comi.pivot_table(index="patient_id", columns="visit_months", values="value", aggfunc="first").reset_index()
    wide = wide.merge(patients[["patient_id", "responder_class", "age", "sex", "baseline_comi"]], on="patient_id", how="left")
    wide["change_12m"] = wide[0.0] - wide[12.0]
    visit_columns = [0.0, 0.25, 3.0, 6.0, 12.0, 24.0]
    def last_response(row: pd.Series) -> str:
        baseline = row.get(0.0)
        last_value = None
        for visit in visit_columns[1:]:
            value = row.get(visit)
            if value is not None and not pd.isna(value):
                last_value = value
        if last_value is None or baseline is None or pd.isna(baseline):
            return "Unknown"
        change = baseline - last_value
        if change >= 4:
            return "Strong response"
        if change >= 2:
            return "Response"
        return "No MCID"

    wide["observed_response"] = wide.apply(last_response, axis=1)
    sample = wide.sample(n=min(140, len(wide)), random_state=20261205)
    sample_rows = []
    for row in sample.itertuples(index=False):
        sample_rows.append(
            {
                "patient_id": row.patient_id,
                "response": row.observed_response,
                "values": [
                    {"visit": 0.0, "value": None if pd.isna(row._1) else float(row._1)},
                    {"visit": 0.25, "value": None if pd.isna(row._2) else float(row._2)},
                    {"visit": 3.0, "value": None if pd.isna(row._3) else float(row._3)},
                    {"visit": 6.0, "value": None if pd.isna(row._4) else float(row._4)},
                    {"visit": 12.0, "value": None if pd.isna(row._5) else float(row._5)},
                    {"visit": 24.0, "value": None if pd.isna(row._6) else float(row._6)},
                ],
            }
        )
    km = pd.read_csv(REPORTS / "kaplan_meier.csv")
    cox = pd.read_csv(REPORTS / "cox_forest.csv")
    trajectory = pd.read_csv(REPORTS / "trajectory_predictions.csv")
    response_counts = wide["responder_class"].value_counts().to_dict()
    observed_response_counts = wide["observed_response"].value_counts().to_dict()
    return {
        "means": means,
        "sample": sample_rows,
        "response_counts": {str(key): int(value) for key, value in response_counts.items()},
        "latent_class_counts": {str(key): int(value) for key, value in response_counts.items()},
        "observed_response_counts": {str(key): int(value) for key, value in observed_response_counts.items()},
        "mixed_model": longitudinal["mixed"],
        "gee": longitudinal["gee"],
        "kaplan_meier": {
            "curve": km.round(4).to_dict(orient="records"),
            "summary": longitudinal["kaplan_meier"],
        },
        "cox": {"rows": cox.round(4).to_dict(orient="records"), "summary": longitudinal["cox"]},
        "predicted_trajectory": trajectory.round(4).to_dict(orient="records"),
    }


def models_export(dataset: pd.DataFrame, responder_metrics: dict[str, Any]) -> dict[str, Any]:
    data = dataset.dropna(subset=["non_response", "comi_0", "comi_6w", "comi_12"]).copy()
    predictors = [feature for feature in FEATURES if feature in data.columns]
    X = data[predictors].fillna(data[predictors].median())
    y = data["non_response"].to_numpy()
    xgb = XGBClassifier(
        n_estimators=350,
        max_depth=3,
        learning_rate=0.04,
        subsample=0.85,
        colsample_bytree=0.85,
        objective="binary:logistic",
        eval_metric="auc",
        random_state=20261205,
        n_jobs=-1,
    )
    xgb.fit(X, y)
    importance = permutation_importance(xgb, X, y, n_repeats=10, random_state=20261205, scoring="roc_auc")
    feature_importance = [
        {"feature": feature, "importance": float(mean), "sd": float(sd)}
        for feature, mean, sd in zip(predictors, importance.importances_mean, importance.importances_std, strict=True)
    ]
    feature_importance.sort(key=lambda row: row["importance"], reverse=True)
    explainer = shap.TreeExplainer(xgb)
    shap_values = explainer.shap_values(X)
    if isinstance(shap_values, list):
        shap_values = shap_values[1]
    shap_importance = [
        {"feature": feature, "mean_abs_shap": float(value)}
        for feature, value in zip(predictors, np.abs(shap_values).mean(axis=0), strict=True)
    ]
    shap_importance.sort(key=lambda row: row["mean_abs_shap"], reverse=True)
    predictions = pd.read_csv(REPORTS / "responder_predictions.csv")
    threshold_metrics = []
    for threshold in (0.3, 0.5):
        predicted = predictions["predicted_risk"] >= threshold
        tp = int((predicted & (predictions["non_response"] == 1)).sum())
        fp = int((predicted & (predictions["non_response"] == 0)).sum())
        tn = int((~predicted & (predictions["non_response"] == 0)).sum())
        fn = int((~predicted & (predictions["non_response"] == 1)).sum())
        threshold_metrics.append(
            {
                "threshold": threshold,
                "sensitivity": tp / max(tp + fn, 1),
                "specificity": tn / max(tn + fp, 1),
                "ppv": tp / max(tp + fp, 1),
                "npv": tn / max(tn + fn, 1),
                "flagged": int(predicted.sum()),
            }
        )
    thresholds = np.linspace(0.05, 0.60, 23)
    prevalence = float(predictions["non_response"].mean())
    dca = []
    for threshold in thresholds:
        predicted = predictions["predicted_risk"] >= threshold
        tp = int((predicted & (predictions["non_response"] == 1)).sum())
        fp = int((predicted & (predictions["non_response"] == 0)).sum())
        n = len(predictions)
        net_benefit = tp / n - (fp / n) * (threshold / (1 - threshold))
        treat_all = prevalence - (1 - prevalence) * (threshold / (1 - threshold))
        dca.append(
            {
                "threshold": float(threshold),
                "model": float(net_benefit),
                "treat_all": float(treat_all),
                "treat_none": 0.0,
            }
        )
    return {
        "responder": responder_metrics,
        "feature_importance": feature_importance,
        "shap_importance": shap_importance,
        "decision_curve": dca,
        "threshold_metrics": threshold_metrics,
        "target": "12-month non-response (COMI improvement < 2 points)",
        "note": "Synthetic cohort; performance is optimistic by construction and is not evidence of clinical utility.",
    }


def methods_export(trials: pd.DataFrame, outcomes: pd.DataFrame, patients: pd.DataFrame, long: pd.DataFrame, artifacts: dict[str, Any]) -> dict[str, Any]:
    files = [
        REPORTS / "endpoint_metrics.json",
        REPORTS / "responder_metrics.json",
        REPORTS / "longitudinal.json",
        REPORTS / "missing_simulation.json",
        REPORTS / "prom_calibration.json",
    ]
    manifest = []
    for path in files:
        if path.exists():
            manifest.append({"name": path.name, "sha256": sha256(path), "bytes": path.stat().st_size})
    return {
        "snapshot": "2026-12-05",
        "sources": [
            {"name": "ClinicalTrials.gov API v2", "role": "Trial registry snapshot", "tier": "REAL · registry", "url": "https://clinicaltrials.gov/data-api/api"},
            {"name": "PROMIS / HealthMeasures", "role": "Instrument definitions and score interpretation", "tier": "REAL · literature", "url": "https://www.healthmeasures.net/"},
            {"name": "EQUATOR Network", "role": "Reporting-guideline mapping", "tier": "REAL · literature", "url": "https://www.equator-network.org/"},
            {"name": "Synthetic PROM cohort", "role": "Longitudinal patient-level demonstration", "tier": "SYNTHETIC", "url": ""},
        ],
        "counts": {
            "trials": len(trials),
            "outcomes": len(outcomes),
            "prom_patients": len(patients),
            "prom_observations": len(long),
        },
        "artifact_manifest": manifest,
        "data_budget_mb": round(
            sum(path.stat().st_size for path in (ROOT / "data").rglob("*") if path.is_file()) / 1e6, 1
        ),
        "limitations": [
            "Registry metadata are heterogeneous; outcome text is not a validated ontology.",
            "The endpoint gold set is a single-annotator, rule-assisted audit; no inter-rater reliability claim.",
            "The PROM cohort is synthetic and calibrated to aggregate literature, not a real patient sample.",
            "Missing-data mechanisms are not identifiable from observed data; delta adjustment is a sensitivity analysis.",
            "The responder model has not been externally validated and is not a clinical tool.",
            "No causal treatment effect is estimated.",
        ],
        "reproducibility": {
            "python": "3.12",
            "seed": 20261205,
            "pipeline": "make all",
            "dashboard": "pnpm build",
        },
    }


def main() -> None:
    artifacts = {
        "endpoint_metrics": json.loads((REPORTS / "endpoint_metrics.json").read_text()),
        "responder_metrics": json.loads((REPORTS / "responder_metrics.json").read_text()),
        "longitudinal": json.loads((REPORTS / "longitudinal.json").read_text()),
        "missing_simulation": json.loads((REPORTS / "missing_simulation.json").read_text()),
        "prom_calibration": json.loads((REPORTS / "prom_calibration.json").read_text()),
        "missing_summary": json.loads((REPORTS / "missing_summary.json").read_text()),
    }
    tables = load()
    trials = prepare_trials(tables["trials"])
    outcomes = tables["outcomes"]
    patients = tables["patients"]
    long = tables["long"]
    dataset = build_dataset(long, patients)
    write("overview.json", overview(tables["trials"], outcomes, patients, long, artifacts))
    write("landscape.json", landscape(trials))
    write("design.json", design(trials))
    write("endpoints.json", endpoint_analysis(trials, outcomes))
    write("endpoint_metrics.json", artifacts["endpoint_metrics"])
    write("proms.json", proms_export(patients, long, artifacts["prom_calibration"]))
    write("trajectories.json", trajectories_export(patients, long, artifacts["longitudinal"]))
    write("missing.json", {**artifacts["missing_summary"], "simulation": artifacts["missing_simulation"]})
    write("models.json", models_export(dataset, artifacts["responder_metrics"]))
    write("responder.json", {
        "metrics": artifacts["responder_metrics"],
        "model": json.loads((REPORTS / "responder_model.json").read_text()),
        "defaults": {
            "comi_0": 8.0,
            "comi_6w": 7.0,
            "promis_0": 34.0,
            "nrs_0": 6.6,
            "age": 62,
            "female": 1,
            "depression": 0,
            "fusion": 0,
            "complication": 0,
        },
    })
    write("reporting.json", reporting(trials))
    write("methods.json", methods_export(tables["trials"], outcomes, patients, long, artifacts))
    write("trials.json", trials_export(trials, outcomes))
    shutil.copyfile(REPORTS / "endpoint_model.json", DASHBOARD / "endpoint_model.json")
    print(f"[export] endpoint_model.json: {(DASHBOARD / 'endpoint_model.json').stat().st_size / 1e6:.2f} MB")


if __name__ == "__main__":
    main()
