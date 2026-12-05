from clinical_intel.proms.synthetic import CohortConfig, calibration_report, generate_cohort


def test_small_cohort_invariants() -> None:
    patients, long = generate_cohort(CohortConfig(n_spine=80, n_tka=20, seed=42))
    assert len(patients) == 100
    assert set(patients["cohort"]) == {"SYN-SPINE-01", "SYN-TKA-01"}
    assert long["value"].dropna().between(-0.5, 100, inclusive="both").all()
    assert long[long["visit_months"] == 0.0]["observed"].all()
    assert long[(long["cohort"] == "SYN-TKA-01") & (long["outcome"] == "COMI")]["value"].isna().all()
    report = calibration_report(patients, long)
    assert report["synthetic"] is True
    assert report["patients"] == 100
    assert report["mean_abs_difference"] >= 0
