# Endpoint taxonomy

## Purpose

Registry outcome text is heterogeneous. This taxonomy is a transparent coding aid for the project, not a regulatory ontology. It separates what is measured from who reports it and how it is analysed.

## Classes

| Class | Definition | Typical examples | Common confusions |
|---|---|---|---|
| **PRO** | Reported directly by the patient | PROMIS PF, EQ-5D, COMI, NRS pain, satisfaction, PREMs | Clinician-administered questionnaires; “pain medication use” |
| **ClinRO** | Assessed and reported by a clinician or trained rater | Harris Hip Score, JOA, ASIA, neurological examination, blood pressure | Patient-reported function scores; imaging reads |
| **ObsRO** | Reported by a parent, caregiver or non-clinician observer | Parent-proxy function, caregiver burden | Clinician proxy; self-report |
| **PerfO** | Standardised task or physical measurement performed by the patient | 6-minute walk, Timed Up and Go, gait speed, grip strength, range of motion | Patient-reported function; imaging range of motion |
| **Survival** | Time to an event or censored outcome | Time to revision, reoperation, readmission, mortality | Binary incidence at a fixed time |
| **Biomarker** | Laboratory, physiological or pharmacokinetic measurement | CRP, cytokines, HbA1c, Cmax, Tmax, T-cell count | Safety labs; imaging biomarkers |
| **Imaging** | Imaging or image-derived measurement | MRI, CT, radiograph, fusion rate, disc height, implant position | Surgical accuracy; clinical assessment |
| **Safety** | Adverse events, complications, harms | Surgical site infection, dural tear, transfusion, blood loss | Effectiveness outcomes; length of stay |
| **Composite** | Pre-specified combination or responder index | MACE, composite VTE, clinical success | A composite score within a single PRO instrument |
| **Other** | Resource use, process, adherence or unclassifiable | Cost, length of stay, opioid consumption, feasibility | Safety; PRO |

## Rules and model

Two layers are used:

1. **Rules** — instrument dictionary, keyword phrases, exclusions and negation windows. Rules are auditable in `config/endpoints.yaml`.
2. **Model** — TF-IDF word 1–2 grams + multinomial logistic regression trained on 73,848 rule-labeled outcomes, evaluated on a 270-outcome audited set.

The browser classifier uses exported coefficients and vocabulary; it is not an LLM.

## Performance

| Evaluation | Accuracy | Macro-F1 |
|---|---:|---:|
| Rules on audited gold set | 76.3% | — |
| Weak-supervised model on audited gold set | 87.0% | **0.772** |
| Gold-only 5-fold cross-validation | 73.3% | 0.639 |

The weak-supervised result is the headline. The gold-only CV is a lower bound and is reported to avoid overstating the model.

## Known failure modes

- Short or vague measures (“clinical measures”, “efficacy”) lack enough context.
- Mixed measures (“pain and cartilage volume”) are not cleanly one class.
- Composite scores inside a PRO instrument are not composite endpoints.
- “Length of stay” is a resource-use outcome, not a safety event.
- Blood loss and transfusion are harms, not biomarkers.
- ObsRO has no training examples in this snapshot and is not predicted.

## Change control

Any taxonomy change requires:

1. an update to `config/endpoints.yaml`;
2. a re-run of the rules and model;
3. a re-evaluation on the gold set;
4. a documented reason in the changelog.

Labels are never changed after seeing a favourable result without documenting the change.
