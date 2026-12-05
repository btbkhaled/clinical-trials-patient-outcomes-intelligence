# Limitations

## Scientific

- The registry snapshot describes registered trials, not all clinical research. Registration and results-posting behaviour change over time.
- Condition groups are keyword-based and approximate; they are not a formal ontology.
- Endpoint labels are derived from short registry text. The classifier is a screening aid with a single-annotator gold set.
- The synthetic PROM cohort is calibrated to published aggregate means and response patterns. It is not a reconstruction of real patients.
- The longitudinal model assumes missing-at-random. The delta-adjusted sensitivity analysis shows that MNAR conclusions depend on an untestable δ.
- The responder model is trained and tested on synthetic data. Its performance is optimistic by construction.
- No causal treatment effect, no meta-analysis and no clinical utility claim are made.
- The Cox model for time to MCID has weak discrimination because response class is latent.

## Data

- The snapshot contains 10,928 trials from eight condition queries; it is not the full ClinicalTrials.gov registry.
- Outcome text is heterogeneous and sometimes truncated or duplicated.
- Results presence is not results quality; posted results may be incomplete or selective.
- EQ-VAS and satisfaction anchors are assumptions, not published point estimates.
- The gold set has no second annotator and no inter-rater reliability.

## Product

- The dashboard is a research portfolio, not a medical device or clinical decision support tool.
- The responder calculator is illustrative and must not be used for patient care.
- The static dashboard reflects the 2026-12-05 snapshot; it does not query ClinicalTrials.gov at runtime.
- The optional FastAPI service is local/enterprise only; it is not part of the public Vercel demo.

## Regulatory

- No GMP, GCP, FDA, EMA or other regulatory claim.
- No validated endpoint ontology.
- No validated prognostic model.
- No clinical validation, usability study or health-economic evaluation.
