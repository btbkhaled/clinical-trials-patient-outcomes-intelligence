# Phase 0 — Data audit and GO/NO-GO

**Snapshot:** 2026-12-05  
**Status:** GO, with explicit constraints  
**Research use only**

## 1. Scope

The project has two data planes:

1. **Trial-level evidence** from the public ClinicalTrials.gov registry API v2.
2. **Patient-level PROM evidence** from a synthetic longitudinal cohort calibrated to published aggregate summaries.

No real patient-level data, employer or hospital record, or protected health information is used.

## 2. Registry snapshot

| Item | Value |
|---|---|
| API | `https://clinicaltrials.gov/api/v2/studies` |
| Study type | Interventional |
| Start date | 2000-01-01 to 2026-12-31 |
| Conditions queried | 8 |
| Studies after deduplication | **10,928** |
| Outcome measures | **73,848** |
| Trials with a results section | **1,502 (13.7%)** |
| Countries represented | **107** |
| Raw NDJSON size | 144 MB |
| Processed Parquet | 23 MB |
| SHA256 (NDJSON) | `714d9b2898f98bd5155bc61183bdfbd981780cca38eacff4b87eed5c02f933ff` |

### Query counts before deduplication

| Condition | Downloaded |
|---|---:|
| Low back pain | 2,882 |
| Spinal stenosis | 375 |
| Lumbar fusion | 342 |
| Lumbar disc herniation | 344 |
| Degenerative disc disease | 340 |
| Osteoarthritis | 5,150 |
| Knee arthroplasty | 2,421 |
| Hip arthroplasty | 1,075 |

Overlap is expected: a trial can match several condition queries. The snapshot is deduplicated by NCT ID.

## 3. PROM anchors

Six to ten published cohort summaries are used for calibration. The core anchors are:

- COMI after lumbar decompression: baseline 8.03, 3 months 4.76, 12 months 4.69, 24 months 4.61; MCID 2 points; 61% early, 15% late, 24% non-response. Sunderland et al., *Global Spine Journal* 2021.
- PROMIS PF after lumbar fusion/decompression: 34 → 43 at 24 months; MCID 5 points. Turcotte et al., *International Journal of Spine Surgery* 2025.
- EQ-5D index after lumbar stenosis surgery: 0.36 → 0.64 at 12 months. Jansson et al., *JBJS Br* 2009.
- EQ-VAS 50 → 65 and satisfaction 4.0 are explicitly labelled assumptions, not anchors.

The full ledger is `data/manifests/prom_anchors.csv`.

## 4. Licences and redistribution

| Source | Use | Redistribution |
|---|---|---|
| ClinicalTrials.gov | Public registry metadata and outcome text | Derived aggregates and short public excerpts; no bulk raw redistribution |
| PROMIS / HealthMeasures | Instrument definitions and score interpretation | No item text or full questionnaire |
| EQ-5D-5L / EuroQol | Generic utility context | No questionnaire text; synthetic index values only |
| EQUATOR Network | Reporting-guideline mapping | Links and summaries; no full-text reproduction |
| Published cohorts | Aggregate calibration targets | Summary statistics with citation |
| Synthetic cohort | Patient-level demonstration | CC BY 4.0, clearly labelled synthetic |

## 5. Privacy and governance

- No PHI, no dates of birth, no local identifiers, no hospital record numbers.
- No employer data and no re-identification.
- No login-protected scraping.
- Registry data are public; synthetic data are generated, not masked.
- All patient-level artefacts carry `synthetic: true`.

## 6. Data budget

| Item | Size |
|---|---:|
| Raw registry NDJSON | 144 MB |
| Processed Parquet | 23 MB |
| Reports and benchmarks | 3.4 MB |
| Dashboard JSON | 11 MB |
| Screenshots and marketing | 12 MB |
| **Total working set** | **~194 MB** |
| Hard cap | 2 GB |

The 16.9 GB Zenodo archive considered in earlier scoping was rejected as disproportionate and unnecessary for this project.

## 7. GO/NO-GO

**GO** for:

- registry landscape, design and endpoint analysis;
- endpoint classification with a documented gold set;
- synthetic PROM cohort calibrated to published aggregates;
- longitudinal, missing-data and responder-prediction methods;
- static Next.js dashboard on Vercel.

**NO-GO** for:

- causal treatment-effect claims;
- clinical deployment or patient-facing use;
- regulatory submission;
- inference from synthetic performance to real-world performance;
- redistribution of copyrighted instruments.
