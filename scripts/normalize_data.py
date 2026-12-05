"""Normalise the latest ClinicalTrials.gov snapshot into Parquet tables."""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from clinical_intel.normalize.trials import build_tables, save_tables, summarize

ROOT = Path(__file__).resolve().parents[1]


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--snapshot", default="2026-12-05")
    parser.add_argument("--raw", type=Path, default=ROOT / "data" / "raw" / "ctgov")
    parser.add_argument("--out", type=Path, default=ROOT / "data" / "processed")
    args = parser.parse_args()
    snapshot_dir = args.raw / args.snapshot
    tables = build_tables(snapshot_dir)
    counts = save_tables(tables, args.out)
    summary = summarize(tables)
    (args.out / "summary.json").write_text(json.dumps(summary, indent=2) + "\n")
    print(json.dumps({"counts": counts, "summary": summary}, indent=2))


if __name__ == "__main__":
    main()
