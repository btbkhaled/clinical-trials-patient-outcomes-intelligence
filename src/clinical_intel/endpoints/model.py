"""Supervised endpoint classifier and browser export."""

from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, f1_score
from sklearn.model_selection import StratifiedGroupKFold

LABELS = ["PRO", "ClinRO", "ObsRO", "PerfO", "Survival", "Biomarker", "Imaging", "Safety", "Composite", "Other"]


def build_text(frame: pd.DataFrame) -> pd.Series:
    return (
        frame["measure"].fillna("").astype(str)
        + " "
        + frame["description"].fillna("").astype(str)
        + " "
        + frame["time_frame"].fillna("").astype(str)
    ).str.slice(0, 1200)


@dataclass
class EndpointModel:
    vectorizer: TfidfVectorizer
    classifier: LogisticRegression
    labels: list[str]


def fit_model(texts: pd.Series, labels: pd.Series, max_features: int = 12000, C: float = 2.0) -> EndpointModel:
    vectorizer = TfidfVectorizer(
        lowercase=True,
        ngram_range=(1, 2),
        min_df=2,
        max_features=max_features,
        sublinear_tf=True,
        stop_words="english",
        token_pattern=r"(?u)\b\w\w+\b",
    )
    matrix = vectorizer.fit_transform(texts)
    classifier = LogisticRegression(
        max_iter=1200,
        class_weight="balanced",
        C=C,
        solver="lbfgs",
    )
    classifier.fit(matrix, labels)
    return EndpointModel(vectorizer=vectorizer, classifier=classifier, labels=list(classifier.classes_))


def predict(model: EndpointModel, texts: list[str]) -> tuple[list[str], np.ndarray]:
    matrix = model.vectorizer.transform(texts)
    probabilities = model.classifier.predict_proba(matrix)
    indices = probabilities.argmax(axis=1)
    return [model.labels[i] for i in indices], probabilities


def evaluate(y_true: pd.Series, y_pred: list[str], labels: list[str] | None = None) -> dict[str, Any]:
    labels = labels or sorted(set(y_true) | set(y_pred))
    return {
        "accuracy": float(accuracy_score(y_true, y_pred)),
        "macro_f1": float(f1_score(y_true, y_pred, average="macro", labels=labels, zero_division=0)),
        "weighted_f1": float(f1_score(y_true, y_pred, average="weighted", labels=labels, zero_division=0)),
        "report": classification_report(y_true, y_pred, labels=labels, output_dict=True, zero_division=0),
        "confusion_matrix": confusion_matrix(y_true, y_pred, labels=labels).tolist(),
        "labels": labels,
    }


def cross_validate_gold(gold: pd.DataFrame, n_splits: int = 5) -> dict[str, Any]:
    texts = build_text(gold)
    labels = gold["gold_label"]
    groups = gold["nct_id"]
    splitter = StratifiedGroupKFold(n_splits=n_splits, shuffle=True, random_state=20261205)
    predictions = pd.Series(index=gold.index, dtype="object")
    for train_idx, test_idx in splitter.split(texts, labels, groups):
        model = fit_model(texts.iloc[train_idx], labels.iloc[train_idx], max_features=4000, C=1.0)
        pred, _ = predict(model, texts.iloc[test_idx].tolist())
        predictions.iloc[test_idx] = pred
    return evaluate(labels, predictions.tolist(), LABELS)


def export_model(model: EndpointModel, path: Path, metadata: dict[str, Any] | None = None) -> None:
    vocabulary = {term: int(index) for term, index in model.vectorizer.vocabulary_.items()}
    idf = model.vectorizer.idf_.astype(float).tolist()
    coefficients = model.classifier.coef_.astype(float).tolist()
    intercept = model.classifier.intercept_.astype(float).tolist()
    payload = {
        "labels": model.labels,
        "vocabulary": vocabulary,
        "idf": idf,
        "coefficients": coefficients,
        "intercept": intercept,
        "token_pattern": r"(?u)\b\w\w+\b",
        "ngram_range": [1, 2],
        "lowercase": True,
        "sublinear_tf": True,
        "stop_words": sorted(model.vectorizer.get_stop_words() or []),
        "metadata": metadata or {},
    }
    path.write_text(json.dumps(payload, separators=(",", ":")) + "\n")
