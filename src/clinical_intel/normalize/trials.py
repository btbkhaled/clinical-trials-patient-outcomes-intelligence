"""Normalise a raw ClinicalTrials.gov snapshot into analysis tables."""

from __future__ import annotations

import json
from collections import Counter
from pathlib import Path
from typing import Any

import pandas as pd

DATE_FIELDS = [
    "startDateStruct",
    "primaryCompletionDateStruct",
    "completionDateStruct",
    "studyFirstPostDateStruct",
    "lastUpdatePostDateStruct",
    "resultsFirstPostDateStruct",
]


def _date(node: dict[str, Any] | None) -> str | None:
    if not node:
        return None
    value = node.get("date")
    return str(value) if value else None


def _text(value: Any) -> str | None:
    if value is None:
        return None
    text = str(value).strip()
    return text or None


def _join(values: list[Any] | None) -> str | None:
    if not values:
        return None
    cleaned = [str(v).strip() for v in values if str(v).strip()]
    return "; ".join(cleaned) if cleaned else None


def _first(values: list[Any] | None) -> str | None:
    if not values:
        return None
    return _text(values[0])


def parse_study(study: dict[str, Any]) -> dict[str, Any]:
    protocol = study.get("protocolSection", {})
    ident = protocol.get("identificationModule", {})
    status = protocol.get("statusModule", {})
    design = protocol.get("designModule", {})
    design_info = design.get("designInfo", {})
    masking = design_info.get("maskingInfo", {})
    sponsor = protocol.get("sponsorCollaboratorsModule", {})
    conditions = protocol.get("conditionsModule", {})
    arms = protocol.get("armsInterventionsModule", {})
    outcomes = protocol.get("outcomesModule", {})
    eligibility = protocol.get("eligibilityModule", {})
    locations = protocol.get("contactsLocationsModule", {}).get("locations", []) or []
    results = study.get("resultsSection", {}) or {}

    countries = sorted({str(loc.get("country")).strip() for loc in locations if loc.get("country")})
    interventions = arms.get("interventions", []) or []
    arm_groups = arms.get("armGroups", []) or []
    primary = outcomes.get("primaryOutcomes", []) or []
    secondary = outcomes.get("secondaryOutcomes", []) or []

    return {
        "nct_id": _text(ident.get("nctId")),
        "brief_title": _text(ident.get("briefTitle")),
        "official_title": _text(ident.get("officialTitle")),
        "acronym": _text(ident.get("acronym")),
        "organization": _text(ident.get("organization", {}).get("fullName")),
        "organization_class": _text(ident.get("organization", {}).get("class")),
        "study_type": _text(design.get("studyType")),
        "phase": _first(design.get("phases")),
        "phases": _join(design.get("phases")),
        "overall_status": _text(status.get("overallStatus")),
        "start_date": _date(status.get("startDateStruct")),
        "primary_completion_date": _date(status.get("primaryCompletionDateStruct")),
        "completion_date": _date(status.get("completionDateStruct")),
        "first_post_date": _date(status.get("studyFirstPostDateStruct")),
        "last_update_date": _date(status.get("lastUpdatePostDateStruct")),
        "results_first_post_date": _date(status.get("resultsFirstPostDateStruct")),
        "has_results": bool(study.get("hasResults", False)),
        "enrollment_count": design.get("enrollmentInfo", {}).get("count"),
        "enrollment_type": _text(design.get("enrollmentInfo", {}).get("type")),
        "allocation": _text(design_info.get("allocation")),
        "intervention_model": _text(design_info.get("interventionModel")),
        "masking": _text(masking.get("masking")),
        "who_masked": _join(masking.get("whoMasked")),
        "primary_purpose": _text(design_info.get("primaryPurpose")),
        "lead_sponsor": _text(sponsor.get("leadSponsor", {}).get("name")),
        "lead_sponsor_class": _text(sponsor.get("leadSponsor", {}).get("class")),
        "collaborators": _join([c.get("name") for c in sponsor.get("collaborators", []) or []]),
        "conditions": _join(conditions.get("conditions")),
        "condition_count": len(conditions.get("conditions", []) or []),
        "keywords": _join(conditions.get("keywords")),
        "intervention_names": _join([i.get("name") for i in interventions]),
        "intervention_types": _join([i.get("type") for i in interventions]),
        "intervention_count": len(interventions),
        "arm_count": len(arm_groups),
        "primary_outcome_count": len(primary),
        "secondary_outcome_count": len(secondary),
        "outcome_count": len(primary) + len(secondary),
        "countries": _join(countries),
        "country_count": len(countries),
        "sex": _text(eligibility.get("sex")),
        "min_age": _text(eligibility.get("minimumAge")),
        "max_age": _text(eligibility.get("maximumAge")),
        "healthy_volunteers": eligibility.get("healthyVolunteers"),
        "results_outcome_count": len(results.get("outcomeMeasuresModule", {}).get("outcomeMeasures", []) or []),
        "participant_flow_groups": len(results.get("participantFlowModule", {}).get("groups", []) or []),
        "adverse_event_groups": len(results.get("adverseEventsModule", {}).get("eventGroups", []) or []),
    }


def build_tables(snapshot_dir: Path) -> dict[str, pd.DataFrame]:
    studies_path = snapshot_dir / "studies.ndjson"
    trials: list[dict[str, Any]] = []
    outcomes: list[dict[str, Any]] = []
    locations: list[dict[str, Any]] = []
    sponsors: list[dict[str, Any]] = []
    interventions: list[dict[str, Any]] = []
    conditions: list[dict[str, Any]] = []

    with studies_path.open(encoding="utf-8") as handle:
        for raw_line in handle:
            line = raw_line.strip()
            if not line:
                continue
            study = json.loads(line)
            row = parse_study(study)
            nct_id = row["nct_id"]
            if not nct_id:
                continue
            trials.append(row)
            protocol = study.get("protocolSection", {})
            for role, key in (("primary", "primaryOutcomes"), ("secondary", "secondaryOutcomes")):
                for position, outcome in enumerate(protocol.get("outcomesModule", {}).get(key, []) or [], start=1):
                    outcomes.append(
                        {
                            "nct_id": nct_id,
                            "role": role,
                            "position": position,
                            "measure": _text(outcome.get("measure")),
                            "description": _text(outcome.get("description")),
                            "time_frame": _text(outcome.get("timeFrame")),
                        }
                    )
            for loc in protocol.get("contactsLocationsModule", {}).get("locations", []) or []:
                if loc.get("country"):
                    locations.append({"nct_id": nct_id, "country": str(loc["country"]).strip()})
            sponsor_module = protocol.get("sponsorCollaboratorsModule", {})
            lead = sponsor_module.get("leadSponsor", {})
            if lead.get("name"):
                sponsors.append(
                    {
                        "nct_id": nct_id,
                        "name": str(lead["name"]).strip(),
                        "class": _text(lead.get("class")),
                        "role": "lead",
                    }
                )
            for collaborator in sponsor_module.get("collaborators", []) or []:
                if collaborator.get("name"):
                    sponsors.append(
                        {
                            "nct_id": nct_id,
                            "name": str(collaborator["name"]).strip(),
                            "class": _text(collaborator.get("class")),
                            "role": "collaborator",
                        }
                    )
            for intervention in protocol.get("armsInterventionsModule", {}).get("interventions", []) or []:
                if intervention.get("name"):
                    interventions.append(
                        {
                            "nct_id": nct_id,
                            "name": str(intervention["name"]).strip(),
                            "type": _text(intervention.get("type")),
                            "description": _text(intervention.get("description")),
                        }
                    )
            for condition in protocol.get("conditionsModule", {}).get("conditions", []) or []:
                if condition:
                    conditions.append({"nct_id": nct_id, "condition": str(condition).strip()})

    tables = {
        "trials": pd.DataFrame(trials),
        "outcomes": pd.DataFrame(outcomes),
        "locations": pd.DataFrame(locations).drop_duplicates(),
        "sponsors": pd.DataFrame(sponsors).drop_duplicates(),
        "interventions": pd.DataFrame(interventions).drop_duplicates(),
        "conditions": pd.DataFrame(conditions).drop_duplicates(),
    }
    for name, table in tables.items():
        if "nct_id" in table.columns:
            table["nct_id"] = table["nct_id"].astype("string")
        if name == "trials":
            table["nct_id"] = table["nct_id"].astype("string")
    return tables


def save_tables(tables: dict[str, pd.DataFrame], out_dir: Path) -> dict[str, int]:
    out_dir.mkdir(parents=True, exist_ok=True)
    counts: dict[str, int] = {}
    for name, table in tables.items():
        table.to_parquet(out_dir / f"{name}.parquet", index=False)
        counts[name] = len(table)
    return counts


def summarize(tables: dict[str, pd.DataFrame]) -> dict[str, Any]:
    trials = tables["trials"]
    outcomes = tables["outcomes"]
    return {
        "trials": len(trials),
        "outcomes": len(outcomes),
        "primary_outcomes": int((outcomes["role"] == "primary").sum()) if len(outcomes) else 0,
        "secondary_outcomes": int((outcomes["role"] == "secondary").sum()) if len(outcomes) else 0,
        "with_results": int(trials["has_results"].sum()),
        "with_primary_pro_text": int(
            outcomes.loc[outcomes["role"] == "primary", "measure"].fillna("").str.contains(
                "pain|function|quality of life|PROMIS|EQ-5D|COMI|ODI|WOMAC|KOOS|HOOS|SF-36|satisfaction",
                case=False,
                regex=True,
            ).sum()
        ),
        "phase_counts": {str(k): int(v) for k, v in Counter(trials["phase"].fillna("NA")).most_common()},
        "status_counts": {str(k): int(v) for k, v in Counter(trials["overall_status"].fillna("UNKNOWN")).most_common()},
        "year_min": str(trials["start_date"].dropna().min())[:4] if trials["start_date"].notna().any() else None,
        "year_max": str(trials["start_date"].dropna().max())[:4] if trials["start_date"].notna().any() else None,
    }
