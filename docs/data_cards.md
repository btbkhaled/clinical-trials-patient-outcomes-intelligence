# Data cards

## ClinicalTrials.gov snapshot

| Field | Value |
|---|---|
| Source | ClinicalTrials.gov API v2 |
| Snapshot | 2026-12-05 |
| Scope | Interventional, 2000–2026, 8 musculoskeletal condition queries |
| Unique trials | 10,928 |
| Outcome measures | 73,848 |
| Results section present | 1,502 (13.7%) |
| Raw size | 144 MB NDJSON |
| Processed size | 23 MB Parquet |
| SHA256 | `714d9b2898f98bd5155bc61183bdfbd981780cca38eacff4b87eed5c02f933ff` |
| Licence | Public registry terms; derived aggregates only |
| Privacy | No patient-level data; public metadata |

## PROM literature anchors

| Field | Value |
|---|---|
| Sources | Sunderland 2021; Turcotte 2025; Jansson 2009; explicit assumptions |
| Content | Aggregate means, SDs, MCID, response proportions |
| Redistribution | Summary statistics with citation |
| Privacy | No individual patient data |
| Ledger | `data/manifests/prom_anchors.csv` |

## Synthetic PROM cohort

| Field | Value |
|---|---|
| Cohort | `SYN-2026.12-v1` |
| Patients | 2,800 (2,000 spine, 800 TKA) |
| Observations | 96,000 |
| Visits | 0, 0.25, 3, 6, 12, 24 months |
| Outcomes | COMI, EQ-5D-5L index, EQ-VAS, PROMIS PF, pain NRS, satisfaction |
| Calibration | Published aggregate summaries |
| Missingness | MCAR/MAR/MNAR mixture |
| Licence | CC BY 4.0 |
| Privacy | Synthetic; no real patients |
| DGP | `src/clinical_intel/proms/synthetic.py` |

## Endpoint gold set

| Field | Value |
|---|---|
| Rows | 270 |
| Sampling | Stratified by rule class |
| Labels | Audited against the taxonomy |
| Annotators | Single annotator, rule-assisted |
| Inter-rater reliability | Not measured |
| File | `data/manifests/endpoint_gold.csv` |
