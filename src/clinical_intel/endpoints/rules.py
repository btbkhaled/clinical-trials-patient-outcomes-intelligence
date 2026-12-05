"""Transparent rule-based endpoint classification."""

from __future__ import annotations

import math
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import pandas as pd
import yaml

TOKEN_RE = re.compile(r"[a-z0-9]+(?:[-'][a-z0-9]+)?")


@dataclass(frozen=True)
class RuleConfig:
    classes: list[dict[str, str]]
    keywords: dict[str, dict[str, list[str]]]
    exclusions: dict[str, list[str]]
    negation_triggers: list[str]
    negation_window: int
    strong_weight: float
    weak_weight: float
    abstain_below: float


def load_rules(path: Path) -> RuleConfig:
    raw = yaml.safe_load(path.read_text())
    scoring = raw["scoring"]
    return RuleConfig(
        classes=raw["classes"],
        keywords=raw["keywords"],
        exclusions=raw["exclusions"],
        negation_triggers=raw["negation"]["triggers"],
        negation_window=int(raw["negation"]["window"]),
        strong_weight=float(scoring["strong_weight"]),
        weak_weight=float(scoring["weak_weight"]),
        abstain_below=float(scoring["abstain_below"]),
    )


def normalise_text(text: str) -> str:
    return re.sub(r"\s+", " ", text.lower()).strip()


def tokenize(text: str) -> list[str]:
    return TOKEN_RE.findall(normalise_text(text))


def _phrase_present(text: str, phrase: str) -> bool:
    phrase = normalise_text(phrase)
    if not phrase:
        return False
    if re.fullmatch(r"[a-z0-9]+", phrase):
        return re.search(rf"\b{re.escape(phrase)}\b", text) is not None
    return phrase in text


def _negated(text: str, phrase: str, triggers: list[str], window: int) -> bool:
    """Return True when a phrase is preceded by a negation trigger in a short window."""
    pos = text.find(normalise_text(phrase))
    if pos < 0:
        return False
    prefix = text[max(0, pos - 80) : pos]
    tokens = tokenize(prefix)
    for trigger in triggers:
        trigger_tokens = tokenize(trigger)
        if not trigger_tokens:
            continue
        if tokens[-window:] == trigger_tokens or trigger in " ".join(tokens[-window:]):
            return True
    return False


def score_text(text: str, config: RuleConfig) -> dict[str, float]:
    text = normalise_text(text)
    scores: dict[str, float] = {}
    for class_def in config.classes:
        class_id = class_def["id"]
        score = 0.0
        for phrase in config.keywords.get(class_id, {}).get("strong", []):
            if _phrase_present(text, phrase) and not _negated(text, phrase, config.negation_triggers, config.negation_window):
                score += config.strong_weight
        for phrase in config.keywords.get(class_id, {}).get("weak", []):
            if _phrase_present(text, phrase) and not _negated(text, phrase, config.negation_triggers, config.negation_window):
                score += config.weak_weight
        for phrase in config.exclusions.get(class_id, []):
            if _phrase_present(text, phrase):
                score -= config.strong_weight * 2
        scores[class_id] = max(0.0, score)
    return scores


def _softmax(scores: dict[str, float], temperature: float = 1.0) -> dict[str, float]:
    if not scores:
        return {}
    values = {k: v / max(temperature, 1e-6) for k, v in scores.items()}
    maximum = max(values.values())
    exps = {k: math.exp(v - maximum) for k, v in values.items()}
    total = sum(exps.values())
    return {k: v / total for k, v in exps.items()}


def classify_text(text: str, config: RuleConfig) -> dict[str, Any]:
    scores = score_text(text, config)
    probabilities = _softmax(scores)
    best_class = max(scores, key=scores.get) if scores else "Other"
    best_score = scores.get(best_class, 0.0)
    if best_score < config.abstain_below:
        best_class = "Other"
    return {
        "label": best_class,
        "confidence": round(probabilities.get(best_class, 0.0), 4),
        "scores": scores,
        "probabilities": probabilities,
        "abstain": best_score < config.abstain_below,
    }


def classify_frame(outcomes: pd.DataFrame, config: RuleConfig) -> pd.DataFrame:
    rows = []
    for row in outcomes.itertuples(index=False):
        text = " ".join(
            str(part)
            for part in (getattr(row, "measure", ""), getattr(row, "description", ""), getattr(row, "time_frame", ""))
            if part and str(part) != "nan"
        )
        result = classify_text(text, config)
        rows.append(
            {
                "rule_label": result["label"],
                "rule_confidence": result["confidence"],
                "rule_scores": result["scores"],
                "rule_abstain": result["abstain"],
            }
        )
    return pd.concat([outcomes.reset_index(drop=True), pd.DataFrame(rows)], axis=1)
