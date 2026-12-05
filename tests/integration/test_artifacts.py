import json
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
REPORTS = ROOT / "reports" / "benchmarks"
DASHBOARD = ROOT / "dashboard" / "src" / "data"


def _load(path: Path) -> dict:
    if not path.exists():
        pytest.skip(f"artifact not generated locally: {path.name}")
    return json.loads(path.read_text())


def test_endpoint_artifacts() -> None:
    metrics = _load(REPORTS / "endpoint_metrics.json")
    assert metrics["macro_f1"] >= 0.70
    assert metrics["n_gold"] == 270
    assert len(metrics["labels"]) >= 9


def test_responder_artifacts() -> None:
    metrics = _load(REPORTS / "responder_metrics.json")
    assert metrics["logistic_calibrated"]["auroc"] > 0.75
    assert 0 <= metrics["logistic_calibrated"]["brier"] <= 1
    model = _load(REPORTS / "responder_model.json")
    assert len(model["features"]) == len(model["coefficients"])


def test_longitudinal_artifacts() -> None:
    longitudinal = _load(REPORTS / "longitudinal.json")
    assert longitudinal["mixed"]["converged"] is True
    assert 0 <= longitudinal["mixed"]["icc"] <= 1
    assert longitudinal["kaplan_meier"]["n"] > 100


def test_missing_artifacts() -> None:
    simulation = _load(REPORTS / "missing_simulation.json")
    assert simulation["scenarios"] == 24
    assert simulation["replications"] == 200
    assert len(simulation["rows"]) == 24


def test_dashboard_contracts() -> None:
    overview = _load(DASHBOARD / "overview.json")
    assert overview["total_trials"] > 10_000
    assert overview["total_outcomes"] > 70_000
    assert overview["prom_patients"] == 2800
    trajectories = _load(DASHBOARD / "trajectories.json")
    assert len(trajectories["sample"]) == 140
    methods = _load(DASHBOARD / "methods.json")
    assert methods["counts"]["trials"] == overview["total_trials"]
