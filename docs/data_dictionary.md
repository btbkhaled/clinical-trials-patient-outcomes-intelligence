# Data dictionary

## 1. Registry tables

### `trials.parquet`

One row per NCT ID.

| Column | Type | Description |
|---|---|---|
| `nct_id` | string | ClinicalTrials.gov identifier |
| `brief_title` | string | Short public title |
| `official_title` | string | Official title |
| `acronym` | string | Trial acronym, if reported |
| `organization` | string | Registering organisation |
| `organization_class` | string | Registry organisation class |
| `study_type` | string | Interventional (locked query) |
| `phase` | string | First listed phase |
| `phases` | string | All listed phases |
| `overall_status` | string | Recruiting, completed, terminated, etc. |
| `start_date` | date | Start date, estimated or actual |
| `primary_completion_date` | date | Primary completion date |
| `completion_date` | date | Study completion date |
| `first_post_date` | date | First registry posting date |
| `last_update_date` | date | Last update posting date |
| `results_first_post_date` | date | First results posting date |
| `has_results` | boolean | Results section present at snapshot |
| `enrollment_count` | integer | Planned or actual enrollment |
| `enrollment_type` | string | `ACTUAL` or `ESTIMATED`, where reported |
| `allocation` | string | Randomized / non-randomized / NA |
| `intervention_model` | string | Parallel, crossover, factorial, etc. |
| `masking` | string | None, single, double, triple, quadruple |
| `who_masked` | string | Masked parties |
| `primary_purpose` | string | Treatment, prevention, etc. |
| `lead_sponsor` | string | Lead sponsor name |
| `lead_sponsor_class` | string | Industry, NIH, other, etc. |
| `collaborators` | string | Collaborator names |
| `conditions` | string | Conditions, semicolon-separated |
| `condition_count` | integer | Number of listed conditions |
| `keywords` | string | Registry keywords |
| `intervention_names` | string | Intervention names |
| `intervention_types` | string | Intervention types |
| `intervention_count` | integer | Number of interventions |
| `arm_count` | integer | Number of arm groups |
| `primary_outcome_count` | integer | Number of primary outcomes |
| `secondary_outcome_count` | integer | Number of secondary outcomes |
| `outcome_count` | integer | Total outcomes |
| `countries` | string | Countries, semicolon-separated |
| `country_count` | integer | Number of countries |
| `sex` | string | Eligibility sex |
| `min_age` | string | Minimum age |
| `max_age` | string | Maximum age |
| `healthy_volunteers` | boolean | Healthy volunteers accepted |
| `results_outcome_count` | integer | Outcome measures in results section |
| `participant_flow_groups` | integer | Participant-flow groups |
| `adverse_event_groups` | integer | Adverse-event groups |

### `outcomes.parquet`

| Column | Type | Description |
|---|---|---|
| `nct_id` | string | Trial identifier |
| `role` | string | `primary` or `secondary` |
| `position` | integer | Position within role |
| `measure` | string | Outcome measure name |
| `description` | string | Outcome description |
| `time_frame` | string | Time frame |
| `rule_label` | string | Rule-based endpoint class |
| `rule_confidence` | float | Rule confidence |
| `rule_abstain` | boolean | Low-confidence rule result |

### `conditions.parquet`, `interventions.parquet`, `locations.parquet`, `sponsors.parquet`

Long-format child tables linked by `nct_id`.

## 2. Synthetic PROM tables

### `prom_patients.parquet`

One row per synthetic patient.

| Column | Type | Description |
|---|---|---|
| `patient_id` | string | Synthetic identifier |
| `cohort` | string | `SYN-SPINE-01` or `SYN-TKA-01` |
| `synthetic` | boolean | Always true |
| `age` | float | Age in years |
| `sex` | string | Female / Male |
| `bmi` | float | Body mass index |
| `smoker` | integer | 0/1 |
| `depression` | integer | 0/1 |
| `asa` | integer | ASA class 1–3 |
| `procedure` | string | Decompression, fusion, TKA |
| `levels` | integer | Number of spinal levels |
| `complication` | integer | 0/1 early complication |
| `baseline_comi` | float | Baseline COMI, spine cohort only |
| `responder_class` | string | Latent DGP class: Early / Late / Non |
| `epro_mode` | string | Smartphone / Tablet / Paper |
| `recovery_factor` | float | Latent patient-level deviation |
| `slope_factor` | float | Latent slope deviation |

### `prom_long.parquet`

One row per patient × visit × outcome.

| Column | Type | Description |
|---|---|---|
| `patient_id` | string | Synthetic identifier |
| `cohort` | string | Cohort |
| `visit_months` | float | 0, 0.25, 3, 6, 12, 24 |
| `visit_label` | string | Human-readable visit |
| `outcome` | string | COMI, EQ5D_INDEX, EQ_VAS, PROMIS_PF, PAIN_NRS, SATISFACTION |
| `value` | float | True generated value |
| `age` | float | Patient age (denormalised) |
| `depression` | integer | Depression flag (denormalised) |
| `epro_mode` | string | ePRO mode (denormalised) |
| `missing` | boolean | Missingness indicator |
| `observed` | boolean | `not missing` |
| `value_observed` | float | Value if observed, otherwise NaN |

## 3. Gold set

`data/manifests/endpoint_gold.csv` contains 270 audited outcome texts.

| Column | Description |
|---|---|
| `nct_id` | Trial identifier |
| `role` | Primary or secondary |
| `measure` | Outcome text |
| `description` | Outcome description |
| `time_frame` | Time frame |
| `rule_label` | Rule-based label |
| `rule_confidence` | Rule confidence |
| `gold_label` | Audited label |
| `notes` | Ambiguity note |

## 4. Dashboard contracts

The dashboard consumes JSON artefacts in `dashboard/src/data/`:

| File | Route |
|---|---|
| `overview.json` | `/` |
| `landscape.json` | `/landscape` |
| `design.json` | `/design` |
| `endpoints.json`, `endpoint_metrics.json`, `endpoint_model.json` | `/endpoints` |
| `proms.json` | `/proms` |
| `trajectories.json` | `/trajectories` |
| `missing.json` | `/missing` |
| `models.json` | `/models` |
| `responder.json` | `/responder` |
| `reporting.json` | `/reporting` |
| `methods.json` | `/methods` |
| `trials.json` | `/landscape` explorer |

All JSON is generated by `clinical_intel.export_dashboard` and validated by the TypeScript build.
