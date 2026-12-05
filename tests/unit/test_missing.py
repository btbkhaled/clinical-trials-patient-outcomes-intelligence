import numpy as np
import pandas as pd

from clinical_intel.missing.analysis import impose_missing, summarise_simulation, wide_comi
from clinical_intel.proms.synthetic import CohortConfig, generate_cohort


def test_wide_and_missing_mechanisms() -> None:
    patients, long = generate_cohort(CohortConfig(n_spine=120, n_tka=0, seed=7))
    wide = wide_comi(long, patients)
    assert len(wide) == 120
    rng = np.random.default_rng(1)
    mcar = impose_missing(wide, "MCAR", 0.25, rng)
    mar = impose_missing(wide, "MAR", 0.25, rng)
    assert 0.1 < mcar.mean() < 0.45
    assert 0.1 < mar.mean() < 0.45
    assert mcar.dtype == bool


def test_summarise_shape() -> None:
    rows = []
    for mechanism in ("MCAR", "MAR"):
        for rate in (0.2, 0.35):
            for method, bias, coverage in (
                ("Complete case", -0.1, 0.2),
                ("Multiple imputation", 0.01, 0.95),
            ):
                rows.append(
                    {
                        "mechanism": mechanism,
                        "rate": rate,
                        "method": method,
                        "rep": 1,
                        "bias": bias,
                        "rmse": abs(bias),
                        "coverage": coverage,
                        "mean_ci_width": 0.2,
                        "true_mean": 4.7,
                        "cc_mean": 4.6,
                        "cc_se": 0.1,
                        "mi_mean": 4.7,
                        "mi_se": 0.1,
                        "delta1_mean": 4.8,
                        "delta1_se": 0.1,
                        "delta2_mean": 4.9,
                        "delta2_se": 0.1,
                    }
                )
    summary = summarise_simulation(pd.DataFrame(rows))
    assert summary["scenarios"] == 16
    assert summary["replications"] == 1
