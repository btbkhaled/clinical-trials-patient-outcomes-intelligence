"""Download a dated ClinicalTrials.gov snapshot."""

from __future__ import annotations

import argparse
from pathlib import Path

from clinical_intel.ingest.ctgov import run_snapshot

ROOT = Path(__file__).resolve().parents[1]


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--config", type=Path, default=ROOT / "config" / "conditions.yaml")
    parser.add_argument("--out", type=Path, default=ROOT / "data" / "raw")
    parser.add_argument("--snapshot", type=str, default=None)
    parser.add_argument("--limit-pages", type=int, default=None, help="Development only")
    parser.add_argument("--conditions", nargs="*", default=None, help="Condition ids")
    args = parser.parse_args()
    manifest = run_snapshot(
        config_path=args.config,
        out_dir=args.out,
        snapshot=args.snapshot,
        limit_pages=args.limit_pages,
        condition_ids=set(args.conditions) if args.conditions else None,
    )
    print(f"[ctgov] snapshot {manifest['snapshot']}: {manifest['unique_studies']} unique studies")
    print(f"[ctgov] sha256 {manifest['studies_sha256']}")


if __name__ == "__main__":
    main()
