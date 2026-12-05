-- Optional PostgreSQL warehouse schema for the clinical evidence workspace.
-- DuckDB/Parquet remains the default local analytics engine; this schema is for
-- a containerised deployment or an enterprise integration.

CREATE TABLE IF NOT EXISTS studies (
  nct_id TEXT PRIMARY KEY,
  brief_title TEXT,
  official_title TEXT,
  study_type TEXT,
  phase TEXT,
  overall_status TEXT,
  start_date DATE,
  primary_completion_date DATE,
  completion_date DATE,
  results_first_post_date DATE,
  has_results BOOLEAN NOT NULL DEFAULT FALSE,
  enrollment_count INTEGER CHECK (enrollment_count IS NULL OR enrollment_count >= 0),
  allocation TEXT,
  intervention_model TEXT,
  masking TEXT,
  lead_sponsor TEXT,
  lead_sponsor_class TEXT,
  conditions TEXT,
  countries TEXT,
  spirit_score NUMERIC(4, 3)
);

CREATE TABLE IF NOT EXISTS outcomes (
  outcome_id BIGSERIAL PRIMARY KEY,
  nct_id TEXT NOT NULL REFERENCES studies (nct_id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('primary', 'secondary')),
  position INTEGER NOT NULL,
  measure TEXT,
  description TEXT,
  time_frame TEXT,
  endpoint_class TEXT,
  rule_confidence NUMERIC(5, 4)
);

CREATE INDEX IF NOT EXISTS outcomes_nct_idx ON outcomes (nct_id);
CREATE INDEX IF NOT EXISTS outcomes_class_idx ON outcomes (endpoint_class);

CREATE TABLE IF NOT EXISTS prom_patients (
  patient_id TEXT PRIMARY KEY,
  cohort TEXT NOT NULL,
  synthetic BOOLEAN NOT NULL DEFAULT TRUE,
  age NUMERIC(5, 1),
  sex TEXT,
  bmi NUMERIC(5, 1),
  depression BOOLEAN,
  procedure TEXT,
  complication BOOLEAN,
  baseline_comi NUMERIC(4, 2),
  epro_mode TEXT
);

CREATE TABLE IF NOT EXISTS prom_observations (
  observation_id BIGSERIAL PRIMARY KEY,
  patient_id TEXT NOT NULL REFERENCES prom_patients (patient_id) ON DELETE CASCADE,
  visit_months NUMERIC(5, 2) NOT NULL,
  outcome TEXT NOT NULL,
  value NUMERIC(10, 3),
  observed BOOLEAN NOT NULL,
  synthetic BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (patient_id, visit_months, outcome)
);

CREATE INDEX IF NOT EXISTS prom_obs_patient_idx ON prom_observations (patient_id);
CREATE INDEX IF NOT EXISTS prom_obs_outcome_idx ON prom_observations (outcome, visit_months);

COMMENT ON TABLE studies IS 'Derived ClinicalTrials.gov metadata; not a source of clinical advice.';
COMMENT ON TABLE prom_patients IS 'Synthetic patients only. No real patient data.';
COMMENT ON TABLE prom_observations IS 'Synthetic longitudinal PROM observations.';
