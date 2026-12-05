from pathlib import Path

from clinical_intel.endpoints.rules import classify_text, load_rules

ROOT = Path(__file__).resolve().parents[2]
CONFIG = load_rules(ROOT / "config" / "endpoints.yaml")


def test_pro_text() -> None:
    result = classify_text("Change from baseline in PROMIS Physical Function T-score at 12 months", CONFIG)
    assert result["label"] == "PRO"
    assert result["confidence"] > 0.5


def test_safety_text() -> None:
    assert classify_text("Incidence of surgical site infection within 30 days", CONFIG)["label"] == "Safety"


def test_survival_text() -> None:
    assert classify_text("Time to reoperation or revision at 24 months", CONFIG)["label"] == "Survival"


def test_performance_text() -> None:
    assert classify_text("Six-minute walk test distance", CONFIG)["label"] == "PerfO"


def test_other_text() -> None:
    assert classify_text("Cost per quality-adjusted life year", CONFIG)["label"] == "Other"


def test_empty_text_abstains() -> None:
    result = classify_text("", CONFIG)
    assert result["label"] == "Other"
    assert result["abstain"] is True
