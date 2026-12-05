import pandas as pd

from clinical_intel.reporting.analysis import condition_group, phase_label, prepare_trials, sponsor_label


def test_labels() -> None:
    assert condition_group("Lumbar spinal stenosis") == "Spine"
    assert condition_group("Knee osteoarthritis") == "Joint"
    assert condition_group("Rotator cuff tear") == "Other"
    assert phase_label("PHASE3") == "Phase 3"
    assert phase_label(None) == "Missing"
    assert sponsor_label("INDUSTRY") == "Industry"


def test_prepare_trials_spirit_score() -> None:
    frame = pd.DataFrame(
        [
            {
                "nct_id": "NCT000001",
                "official_title": "A trial",
                "lead_sponsor": "University",
                "lead_sponsor_class": "OTHER",
                "study_type": "INTERVENTIONAL",
                "phase": "PHASE2",
                "sex": "ALL",
                "intervention_count": 1,
                "primary_outcome_count": 1,
                "secondary_outcome_count": 1,
                "enrollment_count": 100,
                "start_date": "2020-01-01",
                "completion_date": "2021-01-01",
                "allocation": "RANDOMIZED",
                "conditions": "Low back pain",
                "countries": "Switzerland",
                "brief_title": "A trial",
                "has_results": True,
                "completion_year": 2021,
            }
        ]
    )
    prepared = prepare_trials(frame)
    assert prepared.loc[0, "spirit_score"] == 1.0
    assert prepared.loc[0, "condition_group"] == "Spine"
    assert prepared.loc[0, "phase_label"] == "Phase 2"
