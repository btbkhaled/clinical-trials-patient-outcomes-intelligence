"""Fail if the local data working set exceeds the 2 GB budget."""

from __future__ import annotations

import argparse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CAP_GB = 2.0


def directory_size(path: Path) -> int:
    return sum(item.stat().st_size for item in path.rglob("*") if item.is_file())


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--path", type=Path, default=ROOT / "data")
    args = parser.parse_args()
    size = directory_size(args.path)
    size_gb = size / 1e9
    print(f"[budget] {args.path}: {size_gb:.3f} GB (cap {CAP_GB:.1f} GB)")
    if size_gb > CAP_GB:
        raise SystemExit(f"Data budget exceeded: {size_gb:.3f} GB > {CAP_GB:.1f} GB")


if __name__ == "__main__":
    main()
