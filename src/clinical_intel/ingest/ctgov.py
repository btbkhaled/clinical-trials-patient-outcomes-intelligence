"""ClinicalTrials.gov API v2 ingestion.

The ingestion is deliberately snapshot-oriented: a dated directory contains the
raw NDJSON pages, the exact query, and SHA256 manifests. The dashboard never
calls the API at runtime.
"""

from __future__ import annotations

import hashlib
import json
import time
from collections.abc import Iterable
from dataclasses import dataclass
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

import httpx
import yaml

FIELDS = ",".join(
    [
        "protocolSection.identificationModule",
        "protocolSection.statusModule",
        "protocolSection.sponsorCollaboratorsModule",
        "protocolSection.designModule",
        "protocolSection.conditionsModule",
        "protocolSection.armsInterventionsModule",
        "protocolSection.outcomesModule",
        "protocolSection.eligibilityModule",
        "protocolSection.contactsLocationsModule",
        "protocolSection.referencesModule",
        "resultsSection.outcomeMeasuresModule",
        "resultsSection.participantFlowModule",
        "resultsSection.adverseEventsModule",
        "hasResults",
    ]
)


@dataclass(frozen=True)
class Condition:
    id: str
    label: str
    query: str
    group: str


@dataclass(frozen=True)
class ApiConfig:
    base_url: str
    page_size: int
    request_timeout_seconds: int
    max_retries: int
    min_interval_seconds: float


def load_config(path: Path) -> tuple[list[Condition], ApiConfig, dict[str, str]]:
    raw = yaml.safe_load(path.read_text())
    conditions = [Condition(**item) for item in raw["conditions"]]
    api = ApiConfig(**raw["api"])
    filters = raw["filters"]
    return conditions, api, filters


def build_params(condition: Condition, api: ApiConfig, filters: dict[str, str], page_token: str | None = None) -> dict[str, str]:
    advanced = (
        f"AREA[StudyType]{filters['study_type']} AND "
        f"AREA[StartDate]RANGE[{filters['start_date_min']},{filters['start_date_max']}]"
    )
    params: dict[str, str] = {
        "query.cond": condition.query,
        "filter.advanced": advanced,
        "pageSize": str(api.page_size),
        "fields": FIELDS,
        "countTotal": "true",
    }
    if page_token:
        params["pageToken"] = page_token
    return params


def _request_page(client: httpx.Client, url: str, params: dict[str, str], api: ApiConfig) -> dict[str, Any]:
    last_error: Exception | None = None
    for attempt in range(api.max_retries):
        try:
            response = client.get(url, params=params, timeout=api.request_timeout_seconds)
            if response.status_code == 429 or response.status_code >= 500:
                raise httpx.HTTPStatusError(
                    f"retryable status {response.status_code}",
                    request=response.request,
                    response=response,
                )
            response.raise_for_status()
            return response.json()
        except (httpx.HTTPError, json.JSONDecodeError) as exc:
            last_error = exc
            time.sleep(min(30.0, 1.5**attempt))
    raise RuntimeError(f"ClinicalTrials.gov request failed after {api.max_retries} attempts") from last_error


def fetch_condition(
    client: httpx.Client,
    condition: Condition,
    api: ApiConfig,
    filters: dict[str, str],
    limit_pages: int | None = None,
) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    studies: list[dict[str, Any]] = []
    page_token: str | None = None
    pages = 0
    total_count = 0
    while True:
        params = build_params(condition, api, filters, page_token)
        payload = _request_page(client, api.base_url, params, api)
        total_count = int(payload.get("totalCount", 0))
        batch = payload.get("studies", [])
        studies.extend(batch)
        pages += 1
        page_token = payload.get("nextPageToken")
        if limit_pages is not None and pages >= limit_pages:
            break
        if not page_token:
            break
        time.sleep(api.min_interval_seconds)
    return studies, {
        "id": condition.id,
        "label": condition.label,
        "query": condition.query,
        "group": condition.group,
        "reported_total": total_count,
        "downloaded": len(studies),
        "pages": pages,
    }


def _sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def write_snapshot(
    studies: Iterable[dict[str, Any]],
    manifest: dict[str, Any],
    out_dir: Path,
    snapshot: str | None = None,
) -> dict[str, Any]:
    snapshot = snapshot or datetime.now(UTC).strftime("%Y-%m-%d")
    root = out_dir / "ctgov" / snapshot
    root.mkdir(parents=True, exist_ok=True)
    deduped: dict[str, dict[str, Any]] = {}
    for study in studies:
        nct_id = study.get("protocolSection", {}).get("identificationModule", {}).get("nctId")
        if nct_id:
            deduped[nct_id] = study
    ndjson_path = root / "studies.ndjson"
    with ndjson_path.open("w", encoding="utf-8") as handle:
        for nct_id in sorted(deduped):
            handle.write(json.dumps(deduped[nct_id], ensure_ascii=False) + "\n")
    manifest = {
        **manifest,
        "snapshot": snapshot,
        "generated_at": datetime.now(UTC).isoformat(),
        "unique_studies": len(deduped),
        "studies_file": ndjson_path.name,
        "studies_sha256": _sha256(ndjson_path),
        "fields": FIELDS.split(","),
    }
    (root / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
    return manifest


def run_snapshot(
    config_path: Path,
    out_dir: Path,
    snapshot: str | None = None,
    limit_pages: int | None = None,
    condition_ids: set[str] | None = None,
) -> dict[str, Any]:
    conditions, api, filters = load_config(config_path)
    if condition_ids:
        conditions = [c for c in conditions if c.id in condition_ids]
    all_studies: list[dict[str, Any]] = []
    per_condition: list[dict[str, Any]] = []
    headers = {"User-Agent": "clinical-trials-outcomes-intelligence/0.1 (research portfolio; contact: github.com/btbkhaled)"}
    with httpx.Client(headers=headers, follow_redirects=True) as client:
        for condition in conditions:
            print(f"[ctgov] fetching {condition.label} ...", flush=True)
            studies, summary = fetch_condition(client, condition, api, filters, limit_pages=limit_pages)
            all_studies.extend(studies)
            per_condition.append(summary)
            print(f"[ctgov]   {summary['downloaded']} / {summary['reported_total']} studies", flush=True)
    manifest = {
        "source": "ClinicalTrials.gov API v2",
        "base_url": api.base_url,
        "filters": filters,
        "conditions": per_condition,
        "total_downloaded": len(all_studies),
    }
    return write_snapshot(all_studies, manifest, out_dir, snapshot=snapshot)
