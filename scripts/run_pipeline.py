"""Run the full research pipeline."""

from __future__ import annotations

import argparse

from clinical_intel.pipeline import run_all


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--reps", type=int, default=200, help="Missing-data simulation replications")
    args = parser.parse_args()
    run_all(reps=args.reps)


if __name__ == "__main__":
    main()
