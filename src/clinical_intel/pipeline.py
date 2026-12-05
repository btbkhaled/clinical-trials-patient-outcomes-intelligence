"""Reproducible research pipeline for the clinical evidence workspace."""

from __future__ import annotations

import json
import shutil
from pathlib import Path

import pandas as pd

from clinical_intel.endpoints.model import (
    LABELS,
    build_text,
    cross_validate_gold,
    evaluate,
    export_model,
    fit_model,
    predict,
)
from clinical_intel.endpoints.rules import classify_frame, load_rules
from clinical_intel.longitudinal.models import (
    cox_model,
    fit_gee,
    fit_mixed,
    kaplan_meier,
    prepare_spine,
    time_to_mcid,
    trajectory_predictions,
)
from clinical_intel.missing.analysis import missingness_summary, simulate, summarise_simulation, wide_comi
from clinical_intel.models.responder import (
    bootstrap_coefficients,
    build_dataset,
    cross_validate,
    cross_validate_calibrated,
    export_logistic,
    fit_final_calibrated,
)
from clinical_intel.proms.synthetic import calibration_report, generate_cohort, save_cohort

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "data" / "processed"
REPORTS = ROOT / "reports" / "benchmarks"
DASHBOARD = ROOT / "dashboard" / "src" / "data"


def _write_json(path: Path, payload: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, indent=2, default=float) + "\n")


def run_endpoints() -> None:
    outcomes = pd.read_parquet(DATA / "outcomes.parquet")
    config = load_rules(ROOT / "config" / "endpoints.yaml")
    classified = classify_frame(outcomes, config)
    classified.drop(columns=["rule_scores"]).to_parquet(DATA / "outcomes_rules.parquet", index=False)
    gold = pd.read_csv(ROOT / "data" / "manifests" / "endpoint_gold.csv")
    model = fit_model(build_text(classified), classified["rule_label"])
    predicted, probabilities = predict(model, build_text(gold).tolist())
    metrics = evaluate(gold["gold_label"], predicted, LABELS)
    cv = cross_validate_gold(gold)
    metrics["weak_supervised"] = {
        "accuracy": metrics["accuracy"],
        "macro_f1": metrics["macro_f1"],
        "weighted_f1": metrics["weighted_f1"],
    }
    metrics["gold_cv"] = {"accuracy": cv["accuracy"], "macro_f1": cv["macro_f1"], "weighted_f1": cv["weighted_f1"]}
    metrics["gold_cv_report"] = cv["report"]
    metrics["gold_cv_confusion"] = cv["confusion_matrix"]
    metrics["n_gold"] = len(gold)
    metrics["n_training_outcomes"] = len(classified)
    metrics["class_distribution_gold"] = gold["gold_label"].value_counts().to_dict()
    metrics["class_distribution_weak"] = classified["rule_label"].value_counts().to_dict()
    _write_json(REPORTS / "endpoint_metrics.json", metrics)
    export_model(
        model,
        REPORTS / "endpoint_model.json",
        metadata={"trained_on": "weak rule labels", "gold_set": "270 audited outcomes", "date": "2026-12-05"},
    )
    gold_out = gold[["nct_id", "role", "measure", "gold_label"]].copy()
    gold_out["predicted_label"] = predicted
    gold_out["confidence"] = probabilities.max(axis=1).round(4)
    gold_out.to_csv(REPORTS / "endpoint_gold_predictions.csv", index=False)
    DASHBOARD.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(REPORTS / "endpoint_model.json", DASHBOARD / "endpoint_model.json")
    print(f"[pipeline] endpoint macro-F1 {metrics['macro_f1']:.3f}")


def run_proms() -> None:
    patients, long = generate_cohort()
    save_cohort(patients, long, DATA)
    report = calibration_report(patients, long)
    _write_json(REPORTS / "prom_calibration.json", report)
    print(f"[pipeline] PROM calibration max |diff| {report['max_abs_difference']:.3f}")


def run_longitudinal() -> None:
    patients = pd.read_parquet(DATA / "prom_patients.parquet")
    long = pd.read_parquet(DATA / "prom_long.parquet")
    data = prepare_spine(long, patients)
    result, mixed = fit_mixed(data)
    gee = fit_gee(data)
    survival = time_to_mcid(long, patients)
    km, km_summary = kaplan_meier(survival)
    cox, cox_summary = cox_model(survival)
    trajectory = trajectory_predictions(result, data)
    _write_json(REPORTS / "longitudinal.json", {"mixed": mixed, "gee": gee, "kaplan_meier": km_summary, "cox": cox_summary})
    km.to_csv(REPORTS / "kaplan_meier.csv", index=False)
    cox.to_csv(REPORTS / "cox_forest.csv", index=False)
    trajectory.to_csv(REPORTS / "trajectory_predictions.csv", index=False)
    survival.to_csv(REPORTS / "survival_data.csv", index=False)
    data.to_csv(REPORTS / "spine_long.csv", index=False)
    print(f"[pipeline] mixed model converged={mixed['converged']} ICC={mixed['icc']:.3f}")


def run_missing(reps: int = 200) -> None:
    patients = pd.read_parquet(DATA / "prom_patients.parquet")
    long = pd.read_parquet(DATA / "prom_long.parquet")
    wide = wide_comi(long, patients)
    summary = missingness_summary(long)
    _write_json(REPORTS / "missing_summary.json", summary)
    results = simulate(wide, reps=reps)
    simulation = summarise_simulation(results)
    simulation["delta_note"] = (
        "Delta-adjusted MI is a sensitivity analysis, not a preferred estimator; the sign and size of delta encode an "
        "untestable MNAR assumption."
    )
    _write_json(REPORTS / "missing_simulation.json", simulation)
    results.to_csv(REPORTS / "missing_simulation_replications.csv", index=False)
    print(f"[pipeline] missing-data simulation {simulation['scenarios']} scenarios × {reps} replications")


def run_responder() -> None:
    patients = pd.read_parquet(DATA / "prom_patients.parquet")
    long = pd.read_parquet(DATA / "prom_long.parquet")
    data = build_dataset(long, patients)
    metrics: dict = {}
    logistic = cross_validate_calibrated(data)
    metrics["logistic_calibrated"] = {key: value for key, value in logistic.items() if key != "predictions"}
    for name in ("xgboost", "random_forest"):
        model_metrics = cross_validate(data, name)
        metrics[name] = {key: value for key, value in model_metrics.items() if key != "predictions"}
    model, predictors, final, platt_a, platt_b = fit_final_calibrated(data)
    metrics["final_calculator"] = final
    metrics["platt"] = {"a": platt_a, "b": platt_b}
    bootstrap = bootstrap_coefficients(data, n_boot=200)
    export_logistic(
        model,
        predictors,
        REPORTS / "responder_model.json",
        metadata={
            "target": "12-month non-response (COMI improvement < 2)",
            "cohort": "SYN-SPINE-01",
            "validation": "5-fold outer CV with nested Platt calibration",
            "note": "synthetic cohort; optimistic by construction",
        },
        platt_a=platt_a,
        platt_b=platt_b,
        bootstrap=bootstrap,
    )
    _write_json(REPORTS / "responder_metrics.json", metrics)
    best = cross_validate(data, "xgboost")
    predictions = data[["patient_id", "comi_0", "comi_6w", "comi_12", "non_response", "responder_class"]].copy()
    predictions["predicted_risk"] = best["predictions"]
    predictions.to_csv(REPORTS / "responder_predictions.csv", index=False)
    print(f"[pipeline] responder AUROC {logistic['auroc']:.3f}, Brier {logistic['brier']:.3f}")


def run_export() -> None:
    from clinical_intel import export_dashboard

    export_dashboard.main()


def run_all(reps: int = 200) -> None:
    run_proms()
    run_endpoints()
    run_longitudinal()
    run_missing(reps=reps)
    run_responder()
    run_export()


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--reps", type=int, default=200)
    arguments = parser.parse_args()
    run_all(reps=arguments.reps)
