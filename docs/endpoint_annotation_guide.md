# Endpoint annotation guide

## Task

Assign one primary class to each outcome measure using the taxonomy. Use the measure text first, then the description and time frame. When the text is genuinely ambiguous, use `Other` and write a note; do not guess a specific instrument.

## Decision order

1. **Who reports it?** Patient → PRO; clinician → ClinRO; parent/caregiver → ObsRO.
2. **Is it a task or physical measurement?** → PerfO.
3. **Is it time to an event?** → Survival. A binary incidence at a fixed time is usually Safety or the relevant clinical class, not Survival.
4. **Is it a laboratory/physiological measurement?** → Biomarker.
5. **Is it an image or image-derived measure?** → Imaging.
6. **Is it a harm?** → Safety.
7. **Is it a pre-specified combination?** → Composite.
8. **Otherwise** → Other.

## Hard cases

| Text | Label | Reason |
|---|---|---|
| “Harris Hip Score” | ClinRO | Clinician-administered composite score, despite patient items |
| “Lysholm score” | PRO | Patient-reported knee score |
| “KOOS” | PRO | Patient-reported outcome |
| “Range of motion” | PerfO | Physical measurement |
| “Muscle strength” | PerfO | Physical measurement |
| “Blood loss” | Safety | Harm, not a biomarker |
| “Transfusion” | Safety | Harm/resource use |
| “Length of stay” | Other | Resource use, not safety |
| “Time to reoperation” | Survival | Time-to-event |
| “Reoperation rate” | Survival | Rate of a censored event; note if no time |
| “Composite VTE” | Composite | Explicit composite |
| “VTE incidence” | Safety | Binary harm incidence |
| “Patient satisfaction” | PRO | Patient-reported |
| “EQ-5D index” | PRO | Patient-reported |
| “MRI fusion rate” | Imaging | Image-derived |
| “Clinical success” | Composite | Usually a responder composite; note if undefined |

## Negation and context

- “No adverse events” is not a Safety outcome in the same sense as “incidence of adverse events”; flag the negation.
- “Pain medication use” is treatment utilisation, not pain intensity.
- “Pain pressure threshold” is a performance/algometry measure, not a pain PRO.
- “Blood pressure” is a clinical measurement; classify as ClinRO unless it is a pharmacokinetic/vital-sign safety endpoint.

## Gold-set audit

- 270 outcomes stratified by rule class.
- Labels were assigned from the text using this guide; notes are stored for ambiguous cases.
- This is a single-annotator, rule-assisted audit. No inter-rater reliability is claimed.
- A 10% blind re-review would be the next step for a publication-grade gold set.
