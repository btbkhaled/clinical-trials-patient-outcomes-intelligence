export interface EvidenceTier {
  id: string;
  label: string;
  description: string;
}

export interface OverviewData {
  snapshot_date: string;
  headline: string;
  subhead: string;
  total_trials: number;
  total_outcomes: number;
  with_results: number;
  has_results_share: number;
  median_enrollment: number;
  year_min: number;
  year_max: number;
  phase_counts: Record<string, number>;
  condition_group_counts: Record<string, number>;
  sponsor_counts: Record<string, number>;
  prom_patients: number;
  prom_observations: number;
  prom_missing_12m: number;
  endpoint_macro_f1: number;
  endpoint_accuracy: number;
  responder_auroc: number;
  responder_brier: number;
  missing_scenarios: number;
  missing_replications: number;
  evidence_tiers: EvidenceTier[];
  what_this_is: string[];
  what_this_is_not: string[];
}

export interface YearCount {
  year: number;
  n: number;
}

export interface LandscapeData {
  total_trials: number;
  year_min: number;
  year_max: number;
  year_counts: YearCount[];
  year_phase: Array<Record<string, number | string>>;
  phase_counts: Record<string, number>;
  sponsor_counts: Record<string, number>;
  condition_group_counts: Record<string, number>;
  status_counts: Record<string, number>;
  country_counts: Array<{ country: string; n: number }>;
  country_total: number;
  enrollment: { median: number; p25: number; p75: number; n_missing: number };
}

export interface DesignData {
  phase_enrollment: Array<{ phase_label: string; n: number; median_enrollment: number; mean_enrollment: number; max_enrollment: number }>;
  design_mix: Array<{ phase_label: string; allocation: string; n: number }>;
  masking: Array<{ phase_label: string; masking: string; n: number }>;
  arms: Array<{ arms: number; n: number }>;
  allocation_counts: Record<string, number>;
  masking_counts: Record<string, number>;
  intervention_model_counts: Record<string, number>;
  study_type_counts: Record<string, number>;
}

export interface EndpointsData {
  class_counts: Array<{ class: string; n: number }>;
  class_role: Array<{ class: string; primary: number; secondary: number }>;
  pro_by_group: Array<{ condition_group: string; role: string; is_pro: number }>;
  pro_by_year: Array<{ year: number; share: number; n: number }>;
  instruments: Array<{ instrument: string; n: number }>;
  cooccurrence: Array<{ source: string; target: string; n: number }>;
  total_outcomes: number;
  primary_outcomes: number;
  secondary_outcomes: number;
}

export interface EndpointMetrics {
  accuracy: number;
  macro_f1: number;
  weighted_f1: number;
  report: Record<string, { precision: number; recall: number; "f1-score": number; support: number }>;
  confusion_matrix: number[][];
  labels: string[];
  n_gold: number;
  n_training_outcomes: number;
  class_distribution_gold: Record<string, number>;
  class_distribution_weak: Record<string, number>;
  weak_supervised: { accuracy: number; macro_f1: number; weighted_f1: number };
  gold_cv: { accuracy: number; macro_f1: number; weighted_f1: number };
}

export interface PromsData {
  distributions: Array<{
    cohort: string;
    outcome: string;
    visit: number;
    n: number;
    mean: number;
    sd: number;
    median: number;
    p25: number;
    p75: number;
  }>;
  correlation: Array<Record<string, number | string>>;
  epro_compliance: Array<{ epro_mode: string; visit_months: number; compliance: number }>;
  calibration: {
    patients: number;
    observations: number;
    max_abs_difference: number;
    mean_abs_difference: number;
    calibration: Array<{
      cohort: string;
      outcome: string;
      visit_months: number;
      n_observed: number;
      mean: number;
      sd: number;
      target: number;
      difference: number;
    }>;
    missingness: Array<{ cohort: string; visit_months: number; observed_fraction: number; missing_fraction: number }>;
  };
  anchors: Array<{ instrument: string; value: string; source: string; doi: string; type: string }>;
}

export interface TrajectoryData {
  means: Array<{ cohort: string; outcome: string; visit: number; mean: number; ci_low: number; ci_high: number; n: number }>;
  sample: Array<{ patient_id: string; response: string; values: Array<{ visit: number; value: number | null }> }>;
  response_counts: Record<string, number>;
  latent_class_counts: Record<string, number>;
  observed_response_counts: Record<string, number>;
  mixed_model: {
    formula: string;
    n_observations: number;
    n_patients: number;
    fixed_effects: Record<string, { estimate: number; se: number; ci_low: number; ci_high: number; p_value: number }>;
    random_effect_variance: number;
    residual_variance: number;
    icc: number;
    converged: boolean;
    log_likelihood: number;
    aic: number | null;
  };
  gee: Record<string, unknown>;
  kaplan_meier: {
    curve: Array<{ time: number; survival: number; ci_low: number; ci_high: number }>;
    summary: { n: number; events: number; median_time_to_mcid: number | null; survival_at_3m: number; survival_at_12m: number; survival_at_24m: number };
  };
  cox: {
    rows: Array<{ covariate: string; coef: number; hr: number; se: number; hr_low: number; hr_high: number; p: number }>;
    summary: { concordance: number; n: number; events: number; ph_test: Array<Record<string, unknown>> };
  };
  predicted_trajectory: Array<{ visit_months: number; predicted: number; ci_low: number; ci_high: number }>;
}

export interface MissingData {
  by_outcome_visit: Array<{ outcome: string; visit_months: number; observed_fraction: number; missing_fraction: number }>;
  patterns: Array<{ pattern: string; n: number }>;
  complete_cases: number;
  patients: number;
  simulation: {
    rows: Array<{
      mechanism: string;
      rate: number;
      method: string;
      bias: number;
      rmse: number;
      coverage: number;
      mean_ci_width: number;
      true_mean: number;
    }>;
    replications: number;
    scenarios: number;
    delta_note: string;
  };
}

export interface ResponderMetrics {
  logistic_calibrated: {
    model: string;
    n: number;
    prevalence: number;
    auroc: number;
    auprc: number;
    brier: number;
    calibration_slope: number;
    calibration_intercept: number;
    calibration_curve: Array<{ predicted: number; observed: number }>;
    roc: Array<{ fpr: number; tpr: number }>;
    thresholds: Array<number | null>;
  };
  xgboost: {
    model: string;
    n: number;
    prevalence: number;
    auroc: number;
    auprc: number;
    brier: number;
    calibration_slope: number;
    calibration_intercept: number;
    calibration_curve: Array<{ predicted: number; observed: number }>;
    roc: Array<{ fpr: number; tpr: number }>;
    thresholds: Array<number | null>;
  };
  random_forest: {
    model: string;
    n: number;
    prevalence: number;
    auroc: number;
    auprc: number;
    brier: number;
    calibration_slope: number;
    calibration_intercept: number;
    calibration_curve: Array<{ predicted: number; observed: number }>;
    roc: Array<{ fpr: number; tpr: number }>;
    thresholds: Array<number | null>;
  };
  final_calculator: {
    n: number;
    prevalence: number;
    auroc_apparent: number;
    calibration: {
      slope: number;
      intercept: number;
      brier: number;
      curve: Array<{ predicted: number; observed: number }>;
    };
    features: string[];
  };
  platt: { a: number; b: number };
}

export interface ModelsData {
  responder: ResponderMetrics;
  feature_importance: Array<{ feature: string; importance: number; sd: number }>;
  shap_importance: Array<{ feature: string; mean_abs_shap: number }>;
  decision_curve: Array<{ threshold: number; model: number; treat_all: number; treat_none: number }>;
  threshold_metrics: Array<{ threshold: number; sensitivity: number; specificity: number; ppv: number; npv: number; flagged: number }>;
  target: string;
  note: string;
}

export interface ResponderModel {
  features: string[];
  mean: number[];
  scale: number[];
  coefficients: number[];
  intercept: number;
  platt_a: number;
  platt_b: number;
  bootstrap: Array<{
    coefficients: number[];
    intercept: number;
    mean: number[];
    scale: number[];
  }>;
  threshold: number;
  metadata: Record<string, string>;
}

export interface ResponderData {
  metrics: ResponderMetrics;
  model: ResponderModel;
  defaults: Record<string, number>;
}

export interface ReportingData {
  has_results_share: number;
  with_results: number;
  completed: number;
  spirit_mean: number;
  spirit_median: number;
  results_by_phase: Array<{ phase_label: string; share: number }>;
  results_by_sponsor: Array<{ sponsor_label: string; share: number }>;
  km_curve: Array<{ years: number; survival: number; ci_low: number; ci_high: number }>;
  km_summary: { n: number; events: number; median_years: number | null; at_1y: number; at_2y: number; at_5y: number };
  cox: Array<{ covariate: string; hr: number; hr_low: number; hr_high: number; p: number }>;
  cox_summary: { concordance?: number; n?: number; error?: string };
  spirit_by_phase: Array<{ phase_label: string; mean: number; median: number; count: number }>;
  spirit_distribution: Array<{ score: number; n: number }>;
  audit_trials: Array<{ nct_id: string; title: string; phase: string; enrollment: number | null; has_results: boolean; spirit_score: number }>;
}

export interface MethodsData {
  snapshot: string;
  sources: Array<{ name: string; role: string; tier: string; url: string }>;
  counts: { trials: number; outcomes: number; prom_patients: number; prom_observations: number };
  artifact_manifest: Array<{ name: string; sha256: string; bytes: number }>;
  data_budget_mb: number;
  limitations: string[];
  reproducibility: { python: string; seed: number; pipeline: string; dashboard: string };
}

export interface TrialRow {
  nct_id: string;
  title: string;
  phase: string;
  status: string;
  enrollment: number | null;
  year: number | null;
  sponsor: string;
  sponsor_class: string;
  conditions: string;
  countries: string;
  group: string;
  has_results: boolean;
  primary_outcomes: number;
  endpoint: string;
  spirit_score: number;
  search: string;
}
