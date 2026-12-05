"""Trial-level landscape, endpoint and reporting analyses."""

from __future__ import annotations

from collections import Counter
from datetime import date
from typing import Any

import numpy as np
import pandas as pd
from lifelines import CoxPHFitter, KaplanMeierFitter

SNAPSHOT_DATE = date(2026, 12, 5)

INSTRUMENTS = {
    "PROMIS": ["promis"],
    "EQ-5D": ["eq-5d", "eq5d", "euroqol"],
    "COMI": ["comi"],
    "ODI": ["oswestry", "odi"],
    "WOMAC": ["womac"],
    "KOOS": ["koos"],
    "HOOS": ["hoos"],
    "SF-36": ["sf-36", "sf36"],
    "SF-12": ["sf-12", "sf12"],
    "VAS": ["visual analogue", "visual analog", " vas"],
    "NRS": ["numeric rating", "nrs"],
}


def condition_group(text: str | None) -> str:
    value = (text or "").lower()
    spine = ["spine", "spinal", "lumbar", "disc", "back", "stenosis", "scoliosis", "vertebra", "fusion"]
    joint = ["knee", "hip", "osteoarthritis", "arthroplasty", "joint", "cartilage"]
    if any(term in value for term in spine):
        return "Spine"
    if any(term in value for term in joint):
        return "Joint"
    return "Other"


def phase_label(value: str | None) -> str:
    mapping = {
        "PHASE1": "Phase 1",
        "EARLY_PHASE1": "Early phase 1",
        "PHASE2": "Phase 2",
        "PHASE3": "Phase 3",
        "PHASE4": "Phase 4",
        "NA": "Not applicable",
    }
    return mapping.get(value or "", "Missing")


def sponsor_label(value: str | None) -> str:
    mapping = {
        "INDUSTRY": "Industry",
        "NIH": "Academic / NIH",
        "OTHER": "Academic / other",
        "NETWORK": "Network",
        "FED": "Federal",
    }
    return mapping.get(value or "", "Unknown")


def year_of(value: Any) -> int | None:
    if value is None or (isinstance(value, float) and np.isnan(value)):
        return None
    text = str(value)
    if len(text) >= 4 and text[:4].isdigit():
        return int(text[:4])
    return None


def prepare_trials(trials: pd.DataFrame) -> pd.DataFrame:
    data = trials.copy()
    data["phase_label"] = data["phase"].map(phase_label)
    data["sponsor_label"] = data["lead_sponsor_class"].map(sponsor_label)
    data["start_year"] = data["start_date"].map(year_of)
    data["completion_year"] = data["completion_date"].map(year_of)
    data["condition_group"] = data["conditions"].map(condition_group)
    data["enrollment"] = pd.to_numeric(data["enrollment_count"], errors="coerce")
    data["spirit_items"] = (
        data["official_title"].notna().astype(int)
        + data["lead_sponsor"].notna().astype(int)
        + data["study_type"].notna().astype(int)
        + (data["phase"].notna() & (data["phase"] != "NA")).astype(int)
        + data["sex"].notna().astype(int)
        + (data["intervention_count"].fillna(0) > 0).astype(int)
        + (data["primary_outcome_count"].fillna(0) > 0).astype(int)
        + (data["secondary_outcome_count"].fillna(0) > 0).astype(int)
        + data["enrollment"].notna().astype(int)
        + data["start_date"].notna().astype(int)
        + data["completion_date"].notna().astype(int)
        + data["allocation"].notna().astype(int)
    )
    data["spirit_score"] = data["spirit_items"] / 12.0
    return data


def landscape(data: pd.DataFrame) -> dict[str, Any]:
    years = data["start_year"].dropna().astype(int)
    year_counts = years.value_counts().sort_index()
    year_phase = (
        data.dropna(subset=["start_year"])
        .groupby(["start_year", "phase_label"])
        .size()
        .unstack(fill_value=0)
        .sort_index()
    )
    country_counts: Counter[str] = Counter()
    for value in data["countries"].dropna():
        for country in str(value).split("; "):
            if country:
                country_counts[country] += 1
    return {
        "total_trials": len(data),
        "year_min": int(year_counts.index.min()) if len(year_counts) else None,
        "year_max": int(year_counts.index.max()) if len(year_counts) else None,
        "year_counts": [{"year": int(year), "n": int(count)} for year, count in year_counts.items()],
        "year_phase": [
            {"year": int(year), **{column: int(row.get(column, 0)) for column in year_phase.columns}}
            for year, row in year_phase.iterrows()
        ],
        "phase_counts": data["phase_label"].value_counts().to_dict(),
        "sponsor_counts": data["sponsor_label"].value_counts().to_dict(),
        "condition_group_counts": data["condition_group"].value_counts().to_dict(),
        "status_counts": data["overall_status"].fillna("UNKNOWN").value_counts().head(10).to_dict(),
        "country_counts": [{"country": country, "n": int(count)} for country, count in country_counts.most_common(25)],
        "country_total": len(country_counts),
        "enrollment": {
            "median": float(data["enrollment"].median()),
            "p25": float(data["enrollment"].quantile(0.25)),
            "p75": float(data["enrollment"].quantile(0.75)),
            "n_missing": int(data["enrollment"].isna().sum()),
        },
    }


def design(data: pd.DataFrame) -> dict[str, Any]:
    phase_enrollment = (
        data.groupby("phase_label")["enrollment"]
        .agg(["count", "median", "mean", "max"])
        .reset_index()
        .rename(columns={"count": "n", "median": "median_enrollment", "mean": "mean_enrollment", "max": "max_enrollment"})
    )
    design_mix = (
        data.groupby(["phase_label", "allocation"]).size().reset_index(name="n").sort_values("n", ascending=False)
    )
    masking = data.groupby(["phase_label", "masking"]).size().reset_index(name="n").sort_values("n", ascending=False)
    arms = data["arm_count"].fillna(0).astype(int).value_counts().sort_index().head(8)
    return {
        "phase_enrollment": phase_enrollment.round(2).to_dict(orient="records"),
        "design_mix": design_mix.head(30).to_dict(orient="records"),
        "masking": masking.head(30).to_dict(orient="records"),
        "arms": [{"arms": int(arm), "n": int(count)} for arm, count in arms.items()],
        "allocation_counts": data["allocation"].fillna("Missing").value_counts().to_dict(),
        "masking_counts": data["masking"].fillna("Missing").value_counts().to_dict(),
        "intervention_model_counts": data["intervention_model"].fillna("Missing").value_counts().head(8).to_dict(),
        "study_type_counts": data["study_type"].fillna("Missing").value_counts().to_dict(),
    }


def endpoint_analysis(data: pd.DataFrame, outcomes: pd.DataFrame) -> dict[str, Any]:
    merged = outcomes.merge(
        data[["nct_id", "condition_group", "phase_label", "start_year", "sponsor_label", "has_results"]],
        on="nct_id",
        how="left",
    )
    merged["class"] = merged["rule_label"]
    class_role = merged.groupby(["class", "role"]).size().unstack(fill_value=0)
    class_counts = merged["class"].value_counts()
    pro_by_group = (
        merged.assign(is_pro=merged["class"] == "PRO")
        .groupby(["condition_group", "role"])["is_pro"]
        .mean()
        .reset_index()
    )
    pro_by_year = (
        merged[merged["role"] == "primary"]
        .dropna(subset=["start_year"])
        .assign(is_pro=lambda frame: frame["class"] == "PRO")
        .groupby("start_year")["is_pro"]
        .agg(["mean", "count"])
        .reset_index()
    )
    instrument_counts: Counter[str] = Counter()
    for text in merged.loc[merged["role"] == "primary", "measure"].fillna(""):
        lowered = str(text).lower()
        for instrument, terms in INSTRUMENTS.items():
            if any(term in lowered for term in terms):
                instrument_counts[instrument] += 1
    primary = merged[merged["role"] == "primary"]
    pairs: Counter[tuple[str, str]] = Counter()
    for _, group in primary.groupby("nct_id"):
        classes = sorted(set(group["class"]))
        for i, first in enumerate(classes):
            for second in classes[i + 1 :]:
                pairs[(first, second)] += 1
    return {
        "class_counts": [{"class": label, "n": int(count)} for label, count in class_counts.items()],
        "class_role": [
            {"class": label, "primary": int(row.get("primary", 0)), "secondary": int(row.get("secondary", 0))}
            for label, row in class_role.iterrows()
        ],
        "pro_by_group": pro_by_group.round(3).to_dict(orient="records"),
        "pro_by_year": [
            {"year": int(row["start_year"]), "share": float(row["mean"]), "n": int(row["count"])}
            for _, row in pro_by_year.iterrows()
        ],
        "instruments": [{"instrument": label, "n": int(count)} for label, count in instrument_counts.most_common()],
        "cooccurrence": [
            {"source": first, "target": second, "n": int(count)} for (first, second), count in pairs.most_common(30)
        ],
        "total_outcomes": len(merged),
        "primary_outcomes": int((merged["role"] == "primary").sum()),
        "secondary_outcomes": int((merged["role"] == "secondary").sum()),
    }


def reporting(data: pd.DataFrame) -> dict[str, Any]:
    completed = data.dropna(subset=["completion_date"]).copy()
    completed["completion_dt"] = pd.to_datetime(completed["completion_date"], errors="coerce")
    completed["results_dt"] = pd.to_datetime(completed["results_first_post_date"], errors="coerce")
    completed = completed.dropna(subset=["completion_dt"])
    completed = completed[completed["completion_dt"].dt.date <= SNAPSHOT_DATE]
    completed["event"] = completed["results_dt"].notna()
    completed["duration_days"] = np.where(
        completed["event"],
        (completed["results_dt"] - completed["completion_dt"]).dt.days,
        (pd.Timestamp(SNAPSHOT_DATE) - completed["completion_dt"]).dt.days,
    )
    completed = completed[completed["duration_days"] >= 0].copy()
    km_curve = []
    km_summary = {}
    cox_rows = []
    cox_summary: dict[str, float | int | str] = {}
    if len(completed) > 50:
        kmf = KaplanMeierFitter()
        kmf.fit(completed["duration_days"] / 365.25, event_observed=completed["event"])
        timeline = kmf.survival_function_.reset_index()
        timeline.columns = ["years", "survival"]
        timeline["ci_low"] = kmf.confidence_interval_.iloc[:, 0].to_numpy()
        timeline["ci_high"] = kmf.confidence_interval_.iloc[:, 1].to_numpy()
        km_curve = timeline.round(4).to_dict(orient="records")
        km_summary = {
            "n": len(completed),
            "events": int(completed["event"].sum()),
            "median_years": float(kmf.median_survival_time_) if np.isfinite(kmf.median_survival_time_) else None,
            "at_1y": float(kmf.predict(1.0)),
            "at_2y": float(kmf.predict(2.0)),
            "at_5y": float(kmf.predict(5.0)),
        }
        cox_data = completed[["duration_days", "event", "phase_label", "sponsor_label", "enrollment", "start_year"]].copy()
        cox_data["duration_years"] = cox_data["duration_days"] / 365.25
        cox_data["log_enrollment"] = np.log1p(cox_data["enrollment"].fillna(cox_data["enrollment"].median()))
        cox_data["industry"] = (cox_data["sponsor_label"] == "Industry").astype(int)
        cox_data["phase3_4"] = cox_data["phase_label"].isin(["Phase 3", "Phase 4"]).astype(int)
        cox_data["start_year"] = cox_data["start_year"].fillna(cox_data["start_year"].median())
        cox_data = cox_data.dropna(subset=["duration_years", "event"])
        try:
            cph = CoxPHFitter(penalizer=0.1)
            cph.fit(
                cox_data[["duration_years", "event", "industry", "phase3_4", "log_enrollment", "start_year"]],
                duration_col="duration_years",
                event_col="event",
            )
            summary = cph.summary.reset_index()
            cox_rows = [
                {
                    "covariate": row["covariate"],
                    "hr": float(row["exp(coef)"]),
                    "hr_low": float(row["exp(coef) lower 95%"]),
                    "hr_high": float(row["exp(coef) upper 95%"]),
                    "p": float(row["p"]),
                }
                for _, row in summary.iterrows()
            ]
            cox_summary = {"concordance": float(cph.concordance_index_), "n": len(cox_data)}
        except Exception as exc:  # pragma: no cover - defensive for small snapshots
            cox_summary = {"error": str(exc)}
    results_by_phase = (
        data[data["phase_label"] != "Missing"]
        .groupby("phase_label")["has_results"]
        .mean()
        .reset_index()
        .rename(columns={"has_results": "share"})
    )
    results_by_sponsor = (
        data.groupby("sponsor_label")["has_results"].mean().reset_index().rename(columns={"has_results": "share"})
    )
    spirit_by_phase = (
        data[data["phase_label"] != "Missing"]
        .groupby("phase_label")["spirit_score"]
        .agg(["mean", "median", "count"])
        .reset_index()
    )
    audit_rows = []
    ordered = data.sort_values("spirit_score").reset_index(drop=True)
    if len(ordered):
        positions = np.linspace(0, len(ordered) - 1, min(12, len(ordered))).astype(int)
        for position in positions:
            row = ordered.iloc[position]
            audit_rows.append(
                {
                    "nct_id": row["nct_id"],
                    "title": str(row["brief_title"])[:160],
                    "phase": row["phase_label"],
                    "enrollment": None if pd.isna(row["enrollment"]) else int(row["enrollment"]),
                    "has_results": bool(row["has_results"]),
                    "spirit_score": float(row["spirit_score"]),
                }
            )
    return {
        "has_results_share": float(data["has_results"].mean()),
        "with_results": int(data["has_results"].sum()),
        "completed": len(completed),
        "spirit_mean": float(data["spirit_score"].mean()),
        "spirit_median": float(data["spirit_score"].median()),
        "results_by_phase": results_by_phase.round(3).to_dict(orient="records"),
        "results_by_sponsor": results_by_sponsor.round(3).to_dict(orient="records"),
        "km_curve": km_curve,
        "km_summary": km_summary,
        "cox": cox_rows,
        "cox_summary": cox_summary,
        "spirit_by_phase": spirit_by_phase.round(3).to_dict(orient="records"),
        "spirit_distribution": data["spirit_score"].round(2).value_counts().sort_index().reset_index().rename(
            columns={"spirit_score": "score", "count": "n"}
        ).to_dict(orient="records"),
        "audit_trials": audit_rows,
    }
