"""Optional FastAPI surface for the clinical evidence artefacts.

The public dashboard is a static Next.js build. This API exists for local or
enterprise integration and for demonstrating a typed service layer.
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel, Field

from clinical_intel.endpoints.rules import classify_text, load_rules

ROOT = Path(__file__).resolve().parents[3]
DATA = ROOT / "dashboard" / "src" / "data"

app = FastAPI(
    title="Clinical Trials & Patient Outcomes Intelligence API",
    version="0.1.0",
    description="Research-use-only endpoints over a ClinicalTrials.gov snapshot and a synthetic PROM cohort.",
)


def _load(name: str) -> Any:
    path = DATA / f"{name}.json"
    if not path.exists():
        raise HTTPException(status_code=404, detail=f"Artifact {name} not found")
    return json.loads(path.read_text())


@app.get("/health")
def health() -> dict[str, Any]:
    overview = _load("overview")
    return {
        "status": "ok",
        "snapshot": overview["snapshot_date"],
        "trials": overview["total_trials"],
        "synthetic": True,
        "research_use_only": True,
    }


@app.get("/trials")
def trials(
    q: str | None = Query(default=None, max_length=120),
    limit: int = Query(default=25, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
) -> dict[str, Any]:
    rows = _load("trials")
    if q:
        needle = q.lower()
        rows = [row for row in rows if needle in str(row.get("search", ""))]
    total = len(rows)
    return {"total": total, "limit": limit, "offset": offset, "items": rows[offset : offset + limit]}


@app.get("/trials/{nct_id}")
def trial(nct_id: str) -> dict[str, Any]:
    rows = _load("trials")
    for row in rows:
        if row.get("nct_id") == nct_id:
            return row
    raise HTTPException(status_code=404, detail="Trial not found")


class EndpointRequest(BaseModel):
    text: str = Field(min_length=1, max_length=2000)


@app.post("/classify-endpoint")
def classify_endpoint(request: EndpointRequest) -> dict[str, Any]:
    config = load_rules(ROOT / "config" / "endpoints.yaml")
    result = classify_text(request.text, config)
    return {
        "label": result["label"],
        "confidence": result["confidence"],
        "abstain": result["abstain"],
        "method": "transparent keyword rules (API fallback); the dashboard uses the TF-IDF model",
    }


class ResponderRequest(BaseModel):
    comi_0: float = Field(ge=0, le=10)
    comi_6w: float = Field(ge=0, le=10)
    promis_0: float = Field(ge=20, le=80)
    nrs_0: float = Field(ge=0, le=10)
    age: float = Field(ge=18, le=100)
    female: int = Field(ge=0, le=1)
    depression: int = Field(ge=0, le=1)
    fusion: int = Field(ge=0, le=1)
    complication: int = Field(ge=0, le=1)


def _sigmoid(value: float) -> float:
    return 1 / (1 + math.exp(-value))


@app.post("/predict-responder")
def predict_responder(request: ResponderRequest) -> dict[str, Any]:
    payload = _load("responder")["model"]
    values = [
        request.comi_0,
        request.comi_6w,
        request.comi_6w - request.comi_0,
        request.promis_0,
        request.nrs_0,
        request.age,
        request.female,
        request.depression,
        request.fusion,
        request.complication,
    ]
    logit = float(payload["intercept"])
    for index, coefficient in enumerate(payload["coefficients"]):
        standardized = (values[index] - payload["mean"][index]) / (payload["scale"][index] or 1)
        logit += standardized * coefficient
    probability = _sigmoid(payload["platt_a"] * logit + payload["platt_b"])
    return {
        "risk_12m_non_response": probability,
        "risk_percent": round(100 * probability, 1),
        "synthetic": True,
        "research_use_only": True,
        "note": "Not a clinical tool; synthetic cohort; no external validation.",
    }
