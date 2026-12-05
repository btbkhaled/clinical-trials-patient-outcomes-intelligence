# Marketing kit

**Live dashboard:** https://clinical-trials-patient-outcomes-in.vercel.app  
**Repository:** `clinical-trials-patient-outcomes-intelligence`  
**Tag:** `v1.0.0`

---

## Gallery

| Overview | Trial landscape |
|:---:|:---:|
| ![Overview](dashboard/overview.png) | ![Landscape](dashboard/landscape.png) |
| **Clinical Evidence Studio** — three evidence tiers, registry pulse, limits. | **10,928-trial explorer** — search, filters, design metadata. |

| Study design | Endpoints |
|:---:|:---:|
| ![Design](dashboard/design.png) | ![Endpoints](dashboard/endpoints.png) |
| **Design decoder** — allocation, masking, arms, enrollment. | **Endpoint workbench** — live classifier and PRO/ClinRO/PerfO landscape. |

| PROMs | Trajectories |
|:---:|:---:|
| ![PROMs](dashboard/proms.png) | ![Trajectories](dashboard/trajectories.png) |
| **PROM library** — instruments, correlations and calibration anchors. | **Patient trajectories** — mean, ribbons and time to MCID. |

| Missing data | Models |
|:---:|:---:|
| ![Missing](dashboard/missing.png) | ![Models](dashboard/models.png) |
| **Missing-data lab** — MCAR/MAR/MNAR, bias and coverage. | **Prediction** — ROC, calibration, decision curve and SHAP. |

| Responder | Reporting |
|:---:|:---:|
| ![Responder](dashboard/responder.png) | ![Reporting](dashboard/reporting.png) |
| **Responder calculator** — baseline + 6-week change. | **Reporting quality** — results clock and SPIRIT-like score. |

| Methods | Social card |
|:---:|:---:|
| ![Methods](dashboard/methods.png) | ![Social card](assets/social-card.png) |
| **Provenance** — hashes, reproducibility and limits. | **1200×630** Open Graph card. |

### Responsive

| Mobile overview | Mobile trajectory |
|:---:|:---:|
| ![Mobile overview](dashboard/mobile-overview.png) | ![Mobile trajectory](dashboard/mobile-trajectories.png) |

---

## LinkedIn copy

> **Every trial is an argument. Every outcome is evidence.**
>
> I built a clinical evidence workspace that connects 10,928 registered trials to the patient-reported outcomes they were meant to measure — and to the missing data that determines what we can actually conclude.
>
> What is inside:
> → 10,928 ClinicalTrials.gov trials and 73,848 outcome measures
> → a transparent endpoint classifier (87% accuracy, 0.772 macro-F1 on an audited set)
> → a synthetic longitudinal PROM cohort calibrated to published COMI, PROMIS PF and EQ-5D summaries
> → mixed-effects trajectories, time-to-MCID and a 200-replication missing-data simulation
> → a responder calculator with calibration and uncertainty caveats
> → an 11-route Next.js dashboard with real/synthetic provenance badges
>
> The most important design choice is not the model. It is the refusal to blur real, literature-derived and synthetic evidence.
>
> Research use only. No PHI. No clinical claims.
>
> #ClinicalDataScience #PROMs #ePROs #ClinicalTrials #RWE #MissingData #NextJS #OpenSource

---

## X / Twitter copy

> Every trial is an argument. Every outcome is evidence.
>
> 10,928 trials · 73,848 outcomes · an endpoint classifier · a synthetic PROM cohort · a missing-data lab · a responder calculator.
>
> Research use only. No PHI. No clinical claims.
>
> Live: https://clinical-trials-patient-outcomes-in.vercel.app

---

## Demo script (3 minutes)

1. **Overview (20s)** — “Three evidence tiers: real registry, real literature anchors, synthetic patient cohort. The badges are not decoration; they define what each chart can support.”
2. **Trial landscape (25s)** — search “low back pain”, filter phase 3, open a trial. “10,928 trials; 13.7% have posted results. That gap is the story.”
3. **Endpoints (40s)** — paste “Time to reoperation or revision at 24 months” → Survival. “The model runs in the browser; the audited gold set is 270 outcomes; macro-F1 is 0.772.”
4. **Trajectories (35s)** — show the mean COMI curve, the ribbons, and the KM curve. “Median time to MCID is 3 months; 24.9% never reach it by 24 months.”
5. **Missing data (30s)** — switch MAR 35% between complete case and MI. “Complete case is biased; MI recovers most of it under MAR; under MNAR, the answer depends on an untestable delta.”
6. **Responder (25s)** — move baseline COMI from 8 to 6 while 6-week stays 7. “Risk jumps; the band reflects parameter uncertainty, not a prediction interval.”
7. **Methods (15s)** — “Hashes, sources, limits. Research use only.”

---

## Screenshot commands

```bash
# Desktop
npx playwright screenshot --viewport-size "1440,1100" \
  http://localhost:3000/ marketing/dashboard/overview.png

# Mobile
npx playwright screenshot --viewport-size "390,844" --full-page \
  http://localhost:3000/trajectories marketing/dashboard/mobile-trajectories.png
```

---

## Asset checklist

- [x] Desktop screenshots for 11 routes
- [x] Mobile screenshots
- [x] 1200×630 social card
- [x] LinkedIn and X copy
- [x] Demo script
- [ ] Live URL inserted after deployment
