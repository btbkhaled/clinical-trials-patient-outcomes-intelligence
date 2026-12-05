"""Responder prediction with honest cross-validation and calibration."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from sklearn.calibration import calibration_curve
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    average_precision_score,
    brier_score_loss,
    roc_auc_score,
    roc_curve,
)
from sklearn.model_selection import StratifiedKFold
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from xgboost import XGBClassifier

FEATURES = [
    "comi_0",
    "comi_6w",
    "comi_change_6w",
    "promis_0",
    "nrs_0",
    "age",
    "female",
    "depression",
    "fusion",
    "complication",
]
MCID = 2.0


def build_dataset(long: pd.DataFrame, patients: pd.DataFrame) -> pd.DataFrame:
    spine = long[long["cohort"] == "SYN-SPINE-01"]
    wide = (
        spine.pivot_table(index="patient_id", columns=["outcome", "visit_months"], values="value", aggfunc="first")
        .reset_index()
    )
    columns = []
    for column in wide.columns:
        if isinstance(column, tuple):
            outcome, visit = column
            columns.append(f"{outcome.lower()}_{visit}" if isinstance(visit, float) else str(outcome))
        else:
            columns.append(str(column))
    wide.columns = columns
    rename = {
        "comi_0.0": "comi_0",
        "comi_0.25": "comi_6w",
        "comi_3.0": "comi_3",
        "comi_12.0": "comi_12",
        "promis_pf_0.0": "promis_0",
        "promis_pf_0.25": "promis_6w",
        "nrs_0.0": "nrs_0",
        "nrs_0.25": "nrs_6w",
        "pain_nrs_0.0": "nrs_0",
        "pain_nrs_0.25": "nrs_6w",
        "eq5d_index_0.0": "eq5d_0",
        "eq5d_index_0.25": "eq5d_6w",
    }
    wide = wide.rename(columns=rename)
    wide = wide.merge(
        patients[
            [
                "patient_id",
                "age",
                "sex",
                "bmi",
                "depression",
                "smoker",
                "asa",
                "procedure",
                "levels",
                "complication",
                "baseline_comi",
                "responder_class",
            ]
        ],
        on="patient_id",
        how="left",
    )
    wide["female"] = (wide["sex"] == "Female").astype(int)
    wide["fusion"] = (wide["procedure"] == "Decompression + fusion").astype(int)
    wide["comi_change_6w"] = wide["comi_6w"] - wide["comi_0"]
    wide["promis_change_6w"] = wide["promis_6w"] - wide["promis_0"]
    wide["nrs_change_6w"] = wide["nrs_6w"] - wide["nrs_0"]
    wide["non_response"] = ((wide["comi_0"] - wide["comi_12"]) < MCID).astype(int)
    return wide


def _calibration(y_true: np.ndarray, probability: np.ndarray) -> dict[str, Any]:
    if len(np.unique(y_true)) < 2:
        return {"slope": None, "intercept": None, "brier": None}
    eps = 1e-6
    logit = np.log(np.clip(probability, eps, 1 - eps) / np.clip(1 - probability, eps, 1 - eps))
    design = np.column_stack([np.ones(len(logit)), logit])
    coefficients, *_ = np.linalg.lstsq(design, y_true, rcond=None)
    fraction, mean_predicted = calibration_curve(y_true, probability, n_bins=10, strategy="quantile")
    return {
        "slope": float(coefficients[1]),
        "intercept": float(coefficients[0]),
        "brier": float(brier_score_loss(y_true, probability)),
        "curve": [{"predicted": float(p), "observed": float(o)} for p, o in zip(mean_predicted, fraction, strict=True)],
    }


def cross_validate(dataset: pd.DataFrame, model_name: str = "logistic") -> dict[str, Any]:
    data = dataset.dropna(subset=["non_response", "comi_0", "comi_6w", "comi_12"]).copy()
    predictors = [feature for feature in FEATURES if feature in data.columns]
    X = data[predictors].fillna(data[predictors].median())
    y = data["non_response"].to_numpy()
    splitter = StratifiedKFold(n_splits=5, shuffle=True, random_state=20261205)
    probabilities = np.zeros(len(data))
    for train, test in splitter.split(X, y):
        if model_name == "logistic":
            model = Pipeline(
                [
                    ("scale", StandardScaler()),
                    ("model", LogisticRegression(max_iter=2000, class_weight="balanced", C=1.0)),
                ]
            )
        elif model_name == "xgboost":
            model = XGBClassifier(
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
        elif model_name == "random_forest":
            model = RandomForestClassifier(
                n_estimators=400,
                max_depth=5,
                min_samples_leaf=20,
                class_weight="balanced_subsample",
                random_state=20261205,
                n_jobs=-1,
            )
        else:
            raise ValueError(model_name)
        model.fit(X.iloc[train], y[train])
        probabilities[test] = model.predict_proba(X.iloc[test])[:, 1]
    auc = roc_auc_score(y, probabilities)
    auprc = average_precision_score(y, probabilities)
    fpr, tpr, thresholds = roc_curve(y, probabilities)
    calibration = _calibration(y, probabilities)
    return {
        "model": model_name,
        "n": len(data),
        "prevalence": float(y.mean()),
        "auroc": float(auc),
        "auprc": float(auprc),
        "brier": calibration["brier"],
        "calibration_slope": calibration["slope"],
        "calibration_intercept": calibration["intercept"],
        "calibration_curve": calibration["curve"],
        "roc": [{"fpr": float(a), "tpr": float(b)} for a, b in zip(fpr[::5], tpr[::5], strict=True)],
        "thresholds": [float(t) for t in thresholds[::5]],
        "predictions": probabilities.tolist(),
    }


def _fit_base_logistic(X: pd.DataFrame, y: np.ndarray) -> Pipeline:
    model = Pipeline(
        [
            ("scale", StandardScaler()),
            ("model", LogisticRegression(max_iter=2000, C=0.1)),
        ]
    )
    model.fit(X, y)
    return model


def _platt(logits: np.ndarray, y: np.ndarray) -> tuple[float, float]:
    model = LogisticRegression(max_iter=1000)
    model.fit(logits.reshape(-1, 1), y)
    return float(model.coef_[0, 0]), float(model.intercept_[0])


def _apply_platt(logits: np.ndarray, a: float, b: float) -> np.ndarray:
    return 1 / (1 + np.exp(-(a * logits + b)))


def cross_validate_calibrated(dataset: pd.DataFrame) -> dict[str, Any]:
    data = dataset.dropna(subset=["non_response", "comi_0", "comi_6w", "comi_12"]).copy()
    predictors = [feature for feature in FEATURES if feature in data.columns]
    X = data[predictors].fillna(data[predictors].median())
    y = data["non_response"].to_numpy()
    outer = StratifiedKFold(n_splits=5, shuffle=True, random_state=20261205)
    probabilities = np.zeros(len(data))
    for train, test in outer.split(X, y):
        inner = StratifiedKFold(n_splits=5, shuffle=True, random_state=20261206)
        base_train, calibration = next(inner.split(X.iloc[train], y[train]))
        base = _fit_base_logistic(X.iloc[train].iloc[base_train], y[train][base_train])
        cal_logits = base.decision_function(X.iloc[train].iloc[calibration])
        a, b = _platt(cal_logits, y[train][calibration])
        test_logits = base.decision_function(X.iloc[test])
        probabilities[test] = _apply_platt(test_logits, a, b)
    auc = roc_auc_score(y, probabilities)
    auprc = average_precision_score(y, probabilities)
    fpr, tpr, thresholds = roc_curve(y, probabilities)
    calibration = _calibration(y, probabilities)
    return {
        "model": "logistic_calibrated",
        "n": len(data),
        "prevalence": float(y.mean()),
        "auroc": float(auc),
        "auprc": float(auprc),
        "brier": calibration["brier"],
        "calibration_slope": calibration["slope"],
        "calibration_intercept": calibration["intercept"],
        "calibration_curve": calibration["curve"],
        "roc": [{"fpr": float(a), "tpr": float(b)} for a, b in zip(fpr[::5], tpr[::5], strict=True)],
        "thresholds": [float(t) for t in thresholds[::5]],
        "predictions": probabilities.tolist(),
    }


def fit_final_calibrated(dataset: pd.DataFrame) -> tuple[Pipeline, list[str], dict[str, Any], float, float]:
    data = dataset.dropna(subset=["non_response", "comi_0", "comi_6w", "comi_12"]).copy()
    predictors = [feature for feature in FEATURES if feature in data.columns]
    X = data[predictors].fillna(data[predictors].median())
    y = data["non_response"].to_numpy()
    base = _fit_base_logistic(X, y)
    splitter = StratifiedKFold(n_splits=5, shuffle=True, random_state=20261205)
    oof = np.zeros(len(data))
    for train, test in splitter.split(X, y):
        fold = _fit_base_logistic(X.iloc[train], y[train])
        oof[test] = fold.decision_function(X.iloc[test])
    a, b = _platt(oof, y)
    probability = _apply_platt(base.decision_function(X), a, b)
    metrics = {
        "n": len(data),
        "prevalence": float(y.mean()),
        "auroc_apparent": float(roc_auc_score(y, probability)),
        "calibration": _calibration(y, probability),
        "features": predictors,
    }
    return base, predictors, metrics, a, b


def bootstrap_coefficients(dataset: pd.DataFrame, n_boot: int = 200) -> list[dict[str, Any]]:
    data = dataset.dropna(subset=["non_response", "comi_0", "comi_6w", "comi_12"]).copy()
    predictors = [feature for feature in FEATURES if feature in data.columns]
    X = data[predictors].fillna(data[predictors].median())
    y = data["non_response"].to_numpy()
    rng = np.random.default_rng(20261205)
    models: list[dict[str, Any]] = []
    for _ in range(n_boot):
        indices = rng.integers(0, len(data), len(data))
        if len(np.unique(y[indices])) < 2:
            continue
        model = _fit_base_logistic(X.iloc[indices], y[indices])
        scaler = model.named_steps["scale"]
        classifier = model.named_steps["model"]
        models.append(
            {
                "coefficients": classifier.coef_[0].astype(float).tolist(),
                "intercept": float(classifier.intercept_[0]),
                "mean": scaler.mean_.astype(float).tolist(),
                "scale": scaler.scale_.astype(float).tolist(),
            }
        )
    return models


def export_logistic(
    model: Pipeline,
    predictors: list[str],
    path: Path,
    metadata: dict[str, Any],
    platt_a: float = 1.0,
    platt_b: float = 0.0,
    bootstrap: list[dict[str, Any]] | None = None,
) -> None:
    scaler = model.named_steps["scale"]
    classifier = model.named_steps["model"]
    payload = {
        "features": predictors,
        "mean": scaler.mean_.astype(float).tolist(),
        "scale": scaler.scale_.astype(float).tolist(),
        "coefficients": classifier.coef_[0].astype(float).tolist(),
        "intercept": float(classifier.intercept_[0]),
        "platt_a": float(platt_a),
        "platt_b": float(platt_b),
        "bootstrap": bootstrap or [],
        "threshold": 0.5,
        "metadata": metadata,
    }
    path.write_text(json.dumps(payload, indent=2) + "\n")
