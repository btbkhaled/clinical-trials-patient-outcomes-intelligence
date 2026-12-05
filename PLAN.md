# Projet 04 — Clinical Trials & Patient Outcomes Intelligence

**Plan directeur V1 — proposition à valider**

| | |
|---|---|
| **Dossier** | `004 - CLINICAL TRIALS & PATIENT OUTCOMES INTELLIGENCE` |
| **Repo cible** | `clinical-trials-patient-outcomes-intelligence` |
| **Statut** | Planification — aucun code de production engagé |
| **Date** | 2026-12-05 |
| **Langue** | Plan en français ; UI, code, README et documentation publique en anglais |
| **Positionnement** | Signature Project 04 — Clinical data science, trial intelligence & patient-reported outcomes |

---

## 0. Résumé exécutif

Le projet 04 est une **plateforme d'intelligence des essais cliniques et des résultats rapportés par les patients**. Il combine trois niveaux de preuve explicitement séparés :

1. **Réel agrégé** — des dizaines de milliers d'essais publics issus de ClinicalTrials.gov, analysés au niveau du design, des endpoints et du reporting.
2. **Réel littérature** — des statistiques agrégées extraites d'études ouvertes (COMI, EQ-5D-5L, PROMIS) pour ancrer les trajectoires et les seuils de réponse.
3. **Synthétique calibré** — une cohorte longitudinale de patients virtuels, générée à partir de ces ancrages, pour démontrer les méthodes de modélisation longitudinale, de gestion des données manquantes et de prédiction de non-réponse.

Le livrable public est un **dashboard Next.js 16 sur Vercel**, avec 11 routes, un classifieur d'endpoints utilisable en direct, un simulateur de trajectoire patient, un laboratoire des données manquantes et un audit de qualité de reporting. Le tout est adossé à un pipeline Python/R reproductible, testé, dockerisé et documenté.

**Ce que le projet démontre :** lecture critique des essais cliniques, taxonomie d'endpoints, PROMs/ePROs, statistiques longitudinales, inférence avec données manquantes, prédiction calibrée, ingénierie de données et design de produit scientifique.

**Ce que le projet ne fait pas :** pas de données patients réelles, pas de données employeur, pas de PHI, pas de méta-analyse, pas d'inférence causale, pas de dispositif médical, pas de conseil clinique, pas de claim réglementaire.

**Chiffres cibles :**

| Indicateur | Cible V1 |
|---|---:|
| Essais ClinicalTrials.gov ingérés | ≥ 15 000 (périmètre musculo-squelettique, 2000–2026) |
| Endpoints annotés pour le gold set | 600 |
| Macro-F1 du classifieur d'endpoints | ≥ 0,80 (minimum acceptable 0,75) |
| Cohorte PROM synthétique | 2 800 patients, 6 visites, 6 outcomes |
| Simulations de données manquantes | 500 réplications × 12 scénarios |
| AUROC non-réponse à 12 mois | ≥ 0,75, calibration slope 0,8–1,2 |
| Routes dashboard | 11 |
| Budget données | ~700 Mo estimés, plafond dur 2 Go |
| Qualité code | ruff + mypy + pytest + Vitest + Playwright + Lighthouse CI |

---

## 1. Positionnement et objectif

### 1.1 Question centrale

> Que peuvent nous apprendre vingt ans d'essais cliniques enregistrés sur le design, le choix des endpoints et la place des PROMs — et quelle est la robustesse réelle des analyses longitudinales de résultats patients lorsque les données manquent ?

Le projet répond à cette question sur deux échelles :

- **Échelle essai** : Comment les essais sont-ils conçus, quels endpoints utilisent-ils, les résultats sont-ils publiés, et les PROMs sont-ils réellement intégrés ?
- **Échelle patient** : Comment évoluent les scores PROM dans le temps, comment les modéliser, et que devient l'inférence quand 15 à 30 % des observations manquent ?

### 1.2 Public visé

- Recruteurs et équipes de **clinical data science**, **RWE/RWD**, **digital health**, **CRO**, **pharma** et **medtech**.
- Profils **biostatistique**, **epidemiology**, **outcomes research**, **HEOR** et **product data science**.
- Toute personne voulant évaluer la capacité à travailler avec des standards cliniques (SPIRIT, CONSORT, CONSORT-PRO, TRIPOD+AI) sans surestimer ce que les données publiques permettent de conclure.

### 1.3 Ce que le projet démontre

| Compétence | Preuve dans le livrable |
|---|---|
| Clinical trial literacy | Ingestion, normalisation et exploration de 15 000+ essais |
| Endpoint science | Taxonomie PRO/ClinRO/ObsRO/PerfO/survival/biomarker + classifieur validé |
| PROMs/ePROs | COMI, EQ-5D-5L, PROMIS PF, douleur, satisfaction, compliance ePRO |
| Longitudinal statistics | Modèles mixtes, GEE, trajectoires, temps jusqu'à MCID |
| Missing data | MCAR/MAR/MNAR, imputation multiple, delta-adjustment, simulation de biais |
| Prediction | Non-réponse à 12 mois, calibration, DCA, conformal, fairness |
| Reporting quality | Score SPIRIT-like, délai de publication des résultats, sélecteur EQUATOR |
| Data engineering | Snapshot versionné, DuckDB/PostgreSQL, manifests, contrats de données |
| Frontend | 11 routes Next.js, interactions live, responsive, accessibilité, performance |
| Rigor | SAP pré-spécifié, tests, CI, Docker, limites explicites |

### 1.4 Ce que le projet n'est pas

- **Pas une méta-analyse** : nous n'poolons pas des effets de traitement.
- **Pas une base patients réelle** : la cohorte longitudinale est synthétique et calibrée.
- **Pas une source de vérité clinique** : aucun score, seuil ou modèle ne doit guider une décision patient.
- **Pas une évaluation réglementaire** : aucun claim FDA/EMA, aucun usage GMP/GCP.
- **Pas un outil de causalité** : les associations ne sont pas des effets causaux.
- **Pas un scraping sauvage** : uniquement l'API publique, avec cache, rate limiting et respect des conditions.

---

## 2. Périmètre scientifique

### 2.1 Cas d'étude principal

**Cohorte synthétique de chirurgie lombaire dégénérative** — adultes opérés pour sténose lombaire, hernie discale ou discopathie dégénérative, avec décompression ± fusion.

Pourquoi ce choix :

- Alignement avec une expérience PROMs/ePROs et COMI, **sans utiliser aucune donnée de l'employeur**.
- Instruments bien documentés : COMI, EQ-5D-5L, PROMIS Physical Function, NRS douleur.
- Trajectoires cliniquement réalistes : amélioration précoce, plateau, sous-groupes de non-répondeurs.
- Données manquantes naturellement structurées : perdus de vue, visites intermédiaires, questionnaires incomplets.
- Comparateur de transportabilité : **cohorte synthétique totale knee arthroplasty (TKA)**, pour tester si les conclusions changent selon la procédure.

### 2.2 Trois niveaux de preuve

| Tier | Label UI | Source | Nature | Usage |
|---|---|---|---|---|
| **A** | `REAL · registry` | ClinicalTrials.gov API v2 | Réel agrégé | Design, endpoints, reporting, volumes |
| **B** | `REAL · literature` | Études ouvertes CC BY | Réel agrégé | Ancrages de moyennes, SD, corrélations, MCID |
| **C** | `SYNTHETIC` | Générateur documenté | Synthétique calibré | Trajectoires, missing data, prédiction |
| **D** | `ILLUSTRATIVE` | Scénarios du dashboard | Simulation | Calculatrice, démonstrations, hypothèses |

Chaque graphique, carte et tableau du dashboard porte un **badge de provenance** et une **note de méthode** accessible en un clic.

### 2.3 Questions analytiques

**Au niveau essai :**

1. Comment la taille, le design et le masking des essais musculo-squelettiques évoluent-ils depuis 2000 ?
2. Quelle est la part des essais avec endpoint primaire PRO, et comment varie-t-elle par pathologie, phase et sponsor ?
3. Quels types d'endpoints dominent : PRO, ClinRO, PerfO, survie, biomarqueur, sécurité, composite ?
4. Les essais avec PRO publient-ils leurs résultats plus ou moins vite ?
5. Quels items SPIRIT-like sont observables dans le registre, et où sont les angles morts ?
6. Quelles pathologies et quels sponsors concentrent les essais sans résultats publiés ?

**Au niveau patient :**

7. Comment modéliser l'évolution COMI/EQ-5D/PROMIS sur 24 mois, avec effets aléatoires et covariables ?
8. Quels sous-groupes ont une trajectoire de réponse différente, et avec quelle incertitude ?
9. Quel est le temps médian jusqu'au MCID, et quels facteurs prédisent un retard ?
10. Quel biais introduit chaque méthode (complete case, MI, MMRM, delta-adjustment) sous MCAR/MAR/MNAR ?
11. Peut-on prédire la non-réponse à 12 mois avec baseline + réponse précoce à 6 semaines, avec une calibration honnête ?
12. Les performances du modèle sont-elles stables par sexe, âge et sévérité initiale ?

### 2.4 Critères de succès scientifiques

- Un **SAP** (Statistical Analysis Plan) écrit avant les analyses, avec outcomes primaires/secondaires/exploratoires clairement séparés.
- Un **gold set** d'endpoints annoté avec guide de codage et double relecture partielle.
- Des **résultats négatifs** rapportés, pas cachés : si le classifieur plafonne ou si l'imputation ne sauve pas le biais, c'est documenté.
- Des **intervalles de confiance** partout, et des **analyses de sensibilité** pour chaque hypothèse forte.
- Une **séparation nette** entre réel, littérature, synthétique et illustratif.

---

## 3. Données

### 3.1 Sources

| Source | Rôle | Périmètre | Licence / conditions | Redistribution |
|---|---|---|---|---|
| **ClinicalTrials.gov API v2** | Intelligence essais | ≥ 15 000 essais, 2000–2026 | Données publiques du registre ; conditions d'usage ClinicalTrials.gov | Agrégats dérivés + petit échantillon de métadonnées avec attribution |
| **Études ouvertes CC BY** | Ancrages PROMs | 6–10 publications, cohortes spine/TKA | CC BY 4.0 | Statistiques agrégées extraites, avec citation |
| **HealthMeasures / PROMIS** | Métadonnées instruments | Domaines, T-scores, interprétation | Instruments protégés ; licensing requis pour certains usages | Aucun item textuel ; scores et libellés génériques uniquement |
| **EQUATOR Network** | Méthodologie reporting | SPIRIT, CONSORT, CONSORT-PRO, STROBE, TRIPOD+AI | Guidelines citées et liées | Pas de reproduction intégrale ; liens et résumés |
| **Cohorte synthétique** | Analyses patient-level | 2 800 patients virtuels | Généré pour ce projet | CC BY 4.0, avec avertissement synthétique |

### 3.2 ClinicalTrials.gov — périmètre et ingestion

**API :** `https://clinicaltrials.gov/api/v2/studies`

**Périmètre V1 :** essais interventionnels en musculo-squelettique, 2000–2026, avec un focus deep-dive sur la chirurgie lombaire.

Conditions verrouillées dans `config/conditions.yaml` :

- Low back pain
- Osteoarthritis
- Knee arthroplasty / total knee replacement
- Hip arthroplasty / total hip replacement
- Spinal stenosis
- Lumbar fusion / lumbar decompression
- Lumbar disc herniation
- Degenerative disc disease
- Spine surgery

**Champs extraits :**

- Identification : NCT ID, brief title, official title, acronym, organization.
- Statut : overall status, start date, primary completion, completion, first post, last update, results first post.
- Design : study type, phases, allocation, intervention model, masking, primary purpose, enrollment count/type.
- Sponsors : lead sponsor, collaborators, sponsor class.
- Conditions : conditions, keywords.
- Interventions : name, type, description, arm groups.
- Outcomes : primary and secondary measures, descriptions, time frames.
- Eligibility : sex, age, healthy volunteers.
- Locations : country, facility, status.
- Results : `hasResults`, outcome measures results (si disponibles), adverse events.

**Stratégie de snapshot :**

```
data/raw/ctgov/2026-12-05/
  studies.ndjson.zst
  retrieval_manifest.json
  query_manifest.json
  counts_by_condition.json
```

- Pagination par `pageToken`, retry avec backoff exponentiel, cache disque, reprise après interruption.
- Rate limiting conservateur et User-Agent identifiable.
- Snapshot daté, jamais écrasé ; le dashboard affiche la date du snapshot.
- Hash SHA256 de chaque fichier, comptage, min/max dates, distribution des statuts.

**Volume estimé :** 150–400 Mo en NDJSON compressé pour 15 000–25 000 essais avec champs sélectionnés. Le téléchargement complet de tous les essais du registre est explicitement hors scope.

### 3.3 HealthMeasures / PROMIS — contrainte de licence

Les items PROMIS sont protégés. Le projet :

- n'inclut **aucun texte d'item** PROMIS ;
- n'inclut **aucune forme complète** ;
- utilise uniquement des **scores T** agrégés et des **libellés de domaines** ;
- génère des réponses synthétiques avec des labels génériques (`item_01`, `item_02`) et des paramètres IRT simulés, sans reproduire les items réels ;
- cite les références et renvoie vers HealthMeasures pour tout usage réel.

Même principe pour **EQ-5D-5L** : aucun questionnaire reproduit, uniquement des index synthétiques et des dimensions génériques, avec mention de la licence EuroQol.

### 3.4 Littérature — ancrages réels

Phase 0 : revue documentée de 6–10 études ouvertes (spine surgery, TKA) rapportant :

- moyennes et SD de COMI, EQ-5D-5L index, EQ-VAS, PROMIS PF, NRS douleur ;
- corrélations entre instruments ;
- taux de réponse MCID ;
- taux de perdus de vue ;
- trajectoires à 6 semaines, 3, 6, 12, 24 mois.

Chaque valeur est extraite dans `data/manifests/prom_anchors.csv` avec : citation, DOI, population, n, temps, instrument, moyenne, SD, taux de missing, note de transposition. **Aucune donnée individuelle n'est utilisée.**

### 3.5 Cohorte synthétique — spécification

**Deux cohortes :**

| Cohorte | n | Procédure | Rôle |
|---|---:|---|---|
| `SYN-SPINE-01` | 2 000 | Décompression lombaire ± fusion | Cohorte principale |
| `SYN-TKA-01` | 800 | Total knee arthroplasty | Transportabilité / comparateur |

**Variables :**

- Démographie : âge, sexe, IMC, statut tabagique, statut professionnel.
- Clinique : pathologie, sévérité initiale, durée des symptômes, comorbidités (diabète, dépression), ASA.
- Procédure : type, nombre de niveaux, approche, durée opératoire, complications précoces.
- PROMs : COMI, EQ-5D-5L index, EQ-VAS, PROMIS PF T-score, NRS douleur, satisfaction.
- ePRO : mode (smartphone/tablette/paper), compliance, délai de réponse, appareil.
- Visites : baseline, 6 semaines, 3 mois, 6 mois, 12 mois, 24 mois.

**Processus générateur :**

1. Trajectoire latente par patient : modèle piecewise avec point d'inflexion à 3–6 mois.
2. Effets fixes : sévérité baseline, âge, sexe, procédure, complication, dépression.
3. Effets aléatoires : intercept et pente, corrélés.
4. Corrélation entre instruments via copule gaussienne, pour préserver la structure inter-PROM.
5. Erreur de mesure et effets plancher/plafond réalistes.
6. Missingness : MCAR 5 %, MAR dépendant de l'âge, de la sévérité, de la visite précédente et du mode ePRO, MNAR dépendant de la trajectoire latente.
7. Taux cibles : 10–15 % à 6 semaines, 20–25 % à 12 mois, 30–35 % à 24 mois.

**Calibration :**

- Moyennes et SD par visite proches des ancrages littérature (±0,2 SD).
- Corrélations inter-instruments dans une tolérance de ±0,10.
- Taux de missing à ±3 points de pourcentage.
- Taux de réponse MCID à ±5 points.
- Rapport de calibration `reports/benchmarks/prom_calibration.json` avec achieved vs target.

**Versionnage :** `SYN-2026.12-v1`, seed global `20261205`, code du DGP gelé par hash.

### 3.6 Budget données

| Poste | Estimation | Plafond |
|---|---:|---:|
| CT.gov raw NDJSON compressé | 150–400 Mo | 800 Mo |
| CT.gov processed Parquet/DuckDB | 100–250 Mo | 500 Mo |
| Littérature / PDFs / extractions | 20–50 Mo | 150 Mo |
| Dashboard artifacts | 10–25 Mo | 100 Mo |
| Rapports, figures, screenshots | 20–50 Mo | 150 Mo |
| **Total** | **~300–775 Mo** | **2 Go** |

Le script `scripts/check_data_budget.py` échoue si le total dépasse le plafond. Aucun téléchargement de dataset massif non nécessaire.

### 3.7 Gouvernance et confidentialité

- **Aucune donnée employeur**, aucun dossier patient.
- **Aucune PHI** : pas de nom, date de naissance, adresse, identifiant local.
- **Aucune ré-identification** : les données synthétiques sont générées, pas masquées.
- **Pas de scraping derrière authentification**.
- **Pas de redistribution** de questionnaires protégés.
- **Citations** systématiques des sources et des instruments.
- **Badge `SYNTHETIC`** visible sur chaque écran concerné.

---

## 4. Architecture technique

### 4.1 Vue d'ensemble

```text
┌─────────────────────┐
│ ClinicalTrials.gov  │
│ API v2              │
└──────────┬──────────┘
           │ httpx + retry + cache
           ▼
┌─────────────────────┐     ┌──────────────────────┐
│ Ingestion Python    │────▶│ Raw NDJSON + manifest│
│ snapshot daté       │     │ SHA256, counts       │
└──────────┬──────────┘     └──────────────────────┘
           │
           ▼
┌─────────────────────┐     ┌──────────────────────┐
│ Normalisation       │────▶│ DuckDB / PostgreSQL  │
│ étoile + validation │     │ tables + SQL checks  │
└──────────┬──────────┘     └──────────────────────┘
           │
     ┌─────┴─────┬─────────────┬──────────────┐
     ▼           ▼             ▼              ▼
┌─────────┐ ┌─────────┐ ┌────────────┐ ┌──────────────┐
│Endpoint │ │PROM DGP │ │Longitudinal│ │Reporting /   │
│classifier│ │+ calib. │ │+ missing   │ │trial-level   │
└────┬────┘ └────┬────┘ └─────┬──────┘ └──────┬───────┘
     │           │            │               │
     └───────────┴────────────┴───────────────┘
                            │
                            ▼
                 ┌─────────────────────┐
                 │ JSON artifacts +    │
                 │ JSON Schema + Zod   │
                 └──────────┬──────────┘
                            │
                            ▼
                 ┌─────────────────────┐
                 │ Next.js 16 dashboard│
                 │ 11 routes / Vercel  │
                 └─────────────────────┘

        R (survival, lme4, mice, lcmm) ── cross-check ──┘
        FastAPI + PostgreSQL ── optionnel, local/enterprise
```

### 4.2 Pipeline Python

| Module | Responsabilité |
|---|---|
| `clinical_intel.ingest.ctgov` | Client API, pagination, retry, snapshot, manifests |
| `clinical_intel.normalize` | Schéma étoile, mapping conditions/pays/phases, dedup |
| `clinical_intel.endpoints` | Règles, modèle, gold set, calibration, export TS |
| `clinical_intel.proms` | DGP synthétique, calibration, validation |
| `clinical_intel.longitudinal` | Modèles mixtes, GEE, trajectoires, MCID |
| `clinical_intel.missing` | Mécanismes, imputation, simulation, sensibilité |
| `clinical_intel.models` | Prédiction non-réponse, calibration, DCA, SHAP |
| `clinical_intel.reporting` | Score SPIRIT-like, délais de résultats, EQUATOR |
| `clinical_intel.export` | Artefacts JSON, schémas, index de recherche |
| `clinical_intel.api` | FastAPI optionnelle, OpenAPI, tests |

**Choix techniques :**

- Python 3.12, `uv` lockfile.
- `pandas` + `pyarrow` pour les DataFrames ; `duckdb` pour les requêtes analytiques.
- `statsmodels` pour mixed models, GEE, MICE.
- `lifelines` pour Kaplan-Meier, Cox, tests PH.
- `scikit-learn` + `xgboost` pour la prédiction.
- `shap` pour l'explicabilité.
- `pandera` pour les schémas de données.
- `pydantic` v2 pour les configurations et les artefacts.
- `httpx` + `tenacity` pour l'API.
- `pytest` + `hypothesis` pour les tests.

### 4.3 Couche R

R n'est pas là pour faire joli : il sert de **cross-check indépendant** sur les méthodes les plus sensibles.

| Script | Rôle | Sortie |
|---|---|---|
| `r/01_survival.R` | Kaplan-Meier + Cox pour temps jusqu'à MCID | `reports/benchmarks/r_survival.json` |
| `r/02_mixed_models.R` | `lme4::lmer` sur COMI et PROMIS PF | `reports/benchmarks/r_mixed.json` |
| `r/03_missing_sensitivity.R` | `mice` + delta-adjustment | `reports/benchmarks/r_missing.json` |
| `r/04_trajectories.R` | `lcmm` exploratory latent classes | `reports/benchmarks/r_latent_classes.json` |

**Tolérance de concordance :** différences relatives < 5 % sur les coefficients fixes, < 10 % sur les SE, et comparaison visuelle des courbes. Les écarts sont documentés, pas masqués.

### 4.4 PostgreSQL / DuckDB

- **DuckDB** : moteur analytique local, lecture Parquet, zéro serveur, utilisé par le pipeline.
- **PostgreSQL 16** : entrepôt normalisé optionnel, via Docker Compose, avec migrations `alembic` et tests SQL.
- **Pourquoi les deux ?** DuckDB rend la recherche reproductible sans infrastructure ; PostgreSQL démontre une compétence warehouse/API et sert la FastAPI optionnelle.
- **Le dashboard public n'a besoin ni de l'un ni de l'autre** : il consomme des JSON statiques. C'est un choix de robustesse, pas un oubli.

### 4.5 FastAPI (optionnel)

Endpoints :

- `GET /health`
- `GET /trials?condition=&phase=&year=&has_results=`
- `GET /trials/{nct_id}`
- `POST /classify-endpoint`
- `POST /predict-responder`
- `GET /artifacts/{name}`

Avec Pydantic response models, OpenAPI, tests `httpx`, Docker. Déploiement public non requis pour la V1 ; le dashboard embarque les mêmes modèles en TypeScript pour rester statique et rapide.

### 4.6 Dashboard Next.js

- Next.js 16, React 19, TypeScript strict, Tailwind 4.
- App Router, rendu statique, composants serveur pour le contenu, îlots clients pour les interactions.
- Recharts pour les graphiques standards ; SVG custom pour forest plots, survival curves, upset plots, Sankey et carte.
- `@tanstack/react-virtual` pour les grandes tables.
- `minisearch` pour la recherche locale.
- `zod` pour valider chaque artefact au build.
- Aucun appel runtime à ClinicalTrials.gov : le snapshot est figé et versionné.

### 4.7 Contrats de données

Chaque artefact suit la chaîne :

```text
Pydantic model → JSON Schema → export JSON → Zod schema → validation au build → composant TS typé
```

Cela évite les dérives silencieuses entre Python et TypeScript. Un test vérifie que les schémas générés correspondent aux fichiers commités.

### 4.8 Déploiement

| Environnement | Cible |
|---|---|
| Public | Vercel, build statique |
| Local | `make dev` (Next.js) + `make pipeline` (Python) |
| Conteneurs | `docker compose up` : dashboard + API + PostgreSQL |
| CI | GitHub Actions : Python, R, Next.js, Playwright, Docker |
| Registre | Tag `v1.0.0`, GitHub Release, CITATION.cff |

---

## 5. Modules fonctionnels

### 5.1 Ingestion ClinicalTrials.gov

**Objectif :** produire un snapshot reproductible, versionné et auditable.

**Fonctions :**

- Construction de requêtes à partir de `config/conditions.yaml`.
- Pagination `pageToken`, `countTotal`, `fields` pour limiter le volume.
- Retry exponentiel sur 429/5xx, respect des délais.
- Reprise après interruption via cache de pages.
- Manifest : URL, paramètres, date, nombre de pages, hash, counts.
- Validation : NCT ID unique, dates cohérentes, phases dans le vocabulaire, pays normalisés.
- Rapport de retrieval : `reports/benchmarks/ctgov_retrieval.json`.

**Tests :**

- Fixtures de 3 pages API, pagination, retry, 429.
- Idempotence : deux exécutions produisent le même hash.
- Validation des champs manquants.
- Test de non-régression sur le nombre d'essais du snapshot.

### 5.2 Normalisation

**Schéma étoile :**

| Table | Contenu |
|---|---|
| `studies` | 1 ligne par NCT ID |
| `conditions` | condition normalisée + libellé source |
| `interventions` | type, nom, description |
| `outcomes` | rôle, measure, description, time frame, classe |
| `sponsors` | lead, collaborators, classe |
| `locations` | pays, facility, statut |
| `results` | has_results, dates, outcome results disponibles |
| `prom_observations` | cohorte synthétique longitudinale |

**Règles :**

- Mapping des phases (`PHASE1`, `PHASE2`, `PHASE3`, `PHASE4`, `NA`).
- Mapping des pays vers ISO-3166 alpha-2, avec table de correspondance versionnée.
- Normalisation des statuts (`COMPLETED`, `TERMINATED`, `WITHDRAWN`, etc.).
- Dédoublonnage par NCT ID ; pas de fusion d'essais différents.
- Conservation des libellés sources pour l'audit.

**Qualité :**

- `pandera` schemas : types, bornes, nullable, enums.
- Contrôles SQL : unicité, intégrité référentielle, dates, counts.
- Rapport de missingness par champ.
- Aucune imputation silencieuse dans les données brutes.

### 5.3 Classification des endpoints

**Taxonomie V1 (10 classes + abstention) :**

| Classe | Définition | Exemples |
|---|---|---|
| `PRO` | Rapporté par le patient | COMI, EQ-5D, PROMIS, NRS douleur, satisfaction |
| `ClinRO` | Évalué par un clinicien | ODI, ASA, score de Nurick, examen neurologique |
| `ObsRO` | Rapporté par un proche | Parent-proxy, aidant |
| `PerfO` | Test de performance | Timed Up and Go, 6-minute walk, grip strength |
| `Survival` | Temps jusqu'à événement | Revision-free survival, time to reoperation |
| `Biomarker` | Biologie/labo | CRP, HbA1c, cytokine |
| `Imaging` | Imagerie | MRI, CT, radiograph |
| `Safety` | Sécurité | Adverse events, complications, mortality |
| `Composite` | Combinaison prédéfinie | MACE, composite success |
| `Other` | Administratif, économique, non classable | Resource use, cost, adherence |
| `Abstain` | Confiance insuffisante | Texte ambigu |

**Deux étages :**

1. **Règles explicites** : dictionnaire d'instruments, mots-clés, négation, contexte ("pain" dans "pain medication" ≠ PRO), time frame.
2. **Modèle supervisé** : TF-IDF word + char n-grams → régression logistique calibrée (fallback XGBoost), avec `class_weight='balanced'`.

**Gold set :**

- 600 outcomes stratifiés par classe, pathologie et année.
- Guide d'annotation `docs/endpoint_annotation_guide.md`.
- Pré-annotation par règles, revue manuelle intégrale.
- 10 % re-relus à l'aveugle après 7 jours pour l'intra-rater agreement (Cohen's kappa).
- Pas de claim inter-rater si un seul annotateur ; limite documentée.

**Validation :**

- Split par essai (GroupKFold), pas par outcome, pour éviter la fuite.
- Holdout temporel : train ≤ 2019, test ≥ 2020.
- Métriques : macro-F1, precision/recall par classe, confusion matrix, calibration, abstention.
- Analyse d'erreurs : 50 faux positifs/négatifs documentés.
- Cible : macro-F1 ≥ 0,80 ; minimum acceptable 0,75 ; sinon le résultat est publié tel quel.

**Export TypeScript :**

- Vocabulaire limité à 8 000 features, coefficients + intercept + seuils.
- Implémentation JS de la sparse dot product + softmax.
- Test de parité Python/TS sur 200 exemples, tolérance 1e-6.
- Temps d'inférence < 5 ms dans le navigateur.

### 5.4 PROMs / ePROs

**Instruments :**

| Instrument | Domaine | Échelle | Rôle |
|---|---|---|---|
| COMI | Douleur, fonction, QoL, global | 0–10 (bas = mieux) | Primaire spine |
| EQ-5D-5L index | QoL générique | 0–1 (haut = mieux) | QoL |
| EQ-VAS | Santé globale | 0–100 | QoL |
| PROMIS PF | Fonction physique | T-score 50 ± 10 | Fonction |
| NRS douleur | Intensité | 0–10 | Symptôme |
| Satisfaction | Satisfaction | 1–5 | Expérience |

**Analyses :**

- Distributions baseline et par visite, avec densité et boxplots.
- Corrélations entre instruments (Spearman, Pearson, ICC).
- Trajectoires moyennes avec IC 95 %.
- Réponse MCID : proportion, temps jusqu'à réponse.
- Compliance ePRO : par mode, âge, visite.
- Effets plancher/plafond.
- Comparaison cohorte spine vs TKA.

**Ancrages réels :**

- Table `prom_anchors` avec valeurs publiées et tolérances.
- Graphique "real vs synthetic" superposant les moyennes publiées et les moyennes simulées.
- Notes explicites : les ancrages sont des résumés, pas des patients.

### 5.5 Analyse longitudinale

**Modèle primaire :**

```text
Y_ij = β0 + b0i + (β1 + b1i) t_ij + β2 baseline_i + β3 age_i + β4 sex_i
       + β5 procedure_i + β6 complication_i + β7 depression_i
       + β8 (t_ij × baseline_i) + ε_ij

b_i ~ N(0, G),  ε_ij ~ N(0, σ²)
```

- Temps en mois, transformation éventuelle (log(1+t) ou spline).
- Effets aléatoires : intercept + slope, matrice de covariance non structurée.
- Estimation REML, diagnostics résiduels, ICC.
- Modèles alternatifs : quadratique, spline, GEE exchangeable/AR(1).
- Sélection par AIC/BIC et validation croisée par patient.

**Estimand :**

- Changement moyen à 12 mois par rapport à baseline, dans la population opérée.
- Intercurrent events : perdus de vue (hypothetical strategy), réopération (while-on-treatment vs hypothetical), décès (competing risk).
- Sensibilité : disponibles, MI, MMRM, delta-adjustment.
- Pas de claim causal ; description associative.

**Trajectoires :**

- Prédictions marginales avec IC 95 %.
- Small multiples par sexe, âge, sévérité, procédure.
- Spaghetti plot d'un échantillon de patients (pas tous, pour la performance).
- Caterpillar plot des effets aléatoires.
- Latent class growth analysis exploratoire en R (`lcmm`) : 2–5 classes, BIC, entropy, tailles; label "exploratory".

**Survie :**

- Temps jusqu'au premier MCID.
- Kaplan-Meier avec censure à la dernière visite.
- Cox : âge, sexe, sévérité, procédure, dépression ; test des hazards proportionnels.
- Forest plot des HR avec IC 95 %.
- Analyse de sensibilité : définitions MCID alternatives (2,0 vs 2,5 COMI ; 0,05 vs 0,08 EQ-5D).

### 5.6 Données manquantes

**Mécanismes simulés :**

| Mécanisme | Générateur | Hypothèse |
|---|---|---|
| MCAR | Probabilité constante | Missing complètement aléatoire |
| MAR | Logit dépend de l'âge, sévérité, visite précédente | Missing expliqué par observables |
| MNAR | Logit dépend du score latent non observé | Missing lié à l'issue |
| Intermittent | Patterns par visite + ePRO device failure | Réaliste |

**Méthodes comparées :**

1. Complete case.
2. Available case.
3. MMRM (mixed model repeated measures, MAR).
4. Multiple imputation (MICE, 20 imputations, Rubin's rules).
5. Delta-adjusted MI (MNAR sensitivity).
6. Joint model longitudinal + dropout (R, si faisable).

**Simulation study :**

- 500 réplications.
- n = 400 par réplication (pour la vitesse) + une réplication n = 2 000 pour vérifier la stabilité.
- 12 scénarios : 3 mécanismes × 4 taux (10 %, 20 %, 30 %, 40 %).
- Métriques : biais, RMSE, couverture IC 95 %, largeur IC, puissance.
- Résultats stockés en summary JSON, pas en lignes brutes.
- Graphiques : bias–coverage quadrant, heatmap méthode × scénario, forest plot des biais.

**Dashboard :**

- Missingness matrix triée par pattern.
- Upset plot des combinaisons de visites manquantes.
- Simulateur : choisir mécanisme + taux → voir biais et couverture.
- Comparateur de méthodes avec recommandation conditionnelle.

### 5.7 Modélisation statistique et prédiction

**Cible primaire :** non-réponse à 12 mois, définie par amélioration COMI < MCID.

**Prédicteurs :**

- Baseline : COMI, EQ-5D, PROMIS PF, NRS, âge, sexe, IMC, dépression, sévérité, procédure.
- Précoce : changement COMI à 6 semaines, compliance ePRO, complication précoce.
- Pas de variable post-baseline non disponible à 6 semaines.

**Modèles :**

- Baseline (prévalence).
- Régression logistique pénalisée (elastic net).
- Random forest.
- XGBoost.
- Gradient boosting calibré.
- Peut-être un modèle hiérarchique bayésien simple (optionnel).

**Validation :**

- Nested CV : outer 5 folds par patient, inner 5 folds pour l'hyperparamètre.
- Optimism correction.
- Calibration : slope, intercept, Brier, calibration plot.
- Discrimination : AUROC, AUPRC.
- Decision curve analysis : net benefit à seuils 0,10–0,50.
- Conformal prediction : ensemble de classes avec couverture 90 %.
- Fairness : AUROC et calibration par sexe, âge, sévérité.
- SHAP global + local ; PDP pour les variables clés.

**Trial-level models :**

- Régression logistique / Cox pour `has_results` et délai de posting.
- Modèles descriptifs par année, phase, sponsor, pathologie.
- Pas de prédiction causale ; ajustement pour confondants observables uniquement.

### 5.8 Qualité de reporting

**Score SPIRIT-like :**

- 12–15 items observables dans le registre : titre, objectifs, design, allocation, masking, critères d'éligibilité, interventions, outcomes, taille d'échantillon, analyse statistique, comité de surveillance, données de contact, dates.
- Score 0/1/NA par essai, avec règle de codage.
- Score global et par dimension.
- Comparaison par année, phase, sponsor, pathologie.
- **Ce n'est pas** un score CONSORT manuscript ; c'est un score de complétude du registre.

**Résultats :**

- Proportion d'essais avec résultats.
- Délai completion → results first post.
- Kaplan-Meier avec censure pour les essais sans résultats.
- Cox : prédicteurs du posting.
- Cartes d'audit : 20 essais emblématiques avec forces/faiblesses.

**EQUATOR :**

- Sélecteur de guideline selon design : SPIRIT, CONSORT, CONSORT-PRO, STROBE, TRIPOD+AI.
- Liens officiels, résumé de l'usage, pas de reproduction.
- "Reporting checklist" interactive, sans prétendre à une conformité automatique.

### 5.9 Dashboard

Voir section 7 pour le design. Fonctionnellement :

- 11 routes.
- Recherche globale et filtres partageables par URL.
- Classifieur d'endpoints live.
- Calculatrice de trajectoire patient.
- Laboratoire missing data.
- Comparateur d'essais.
- Export CSV/JSON.
- Badges de provenance.
- Notes de méthode.
- Mode "presentation" pour les screenshots.

### 5.10 API et exports

- FastAPI optionnelle avec OpenAPI.
- Export des artefacts JSON versionnés.
- Export CSV des essais filtrés.
- Export JSON d'un scénario patient.
- Aucun secret, aucune clé API nécessaire pour le dashboard public.

---

## 6. Méthodes statistiques — détail

### 6.1 Statistical Analysis Plan (SAP)

Le SAP est écrit **avant** les analyses et gelé par hash. Il contient :

- Objectifs primaires, secondaires, exploratoires.
- Estimands et populations d'analyse.
- Définitions des outcomes et MCID.
- Modèles primaires et sensibilité.
- Gestion des données manquantes.
- Multiplicité.
- Critères de succès et d'échec.
- Plan de figures et tables.
- Déviations documentées.

### 6.2 Analyses descriptives

- Comptages, pourcentages, médianes, IQR, moyennes, SD.
- Missingness par variable, visite, cohorte.
- Standardisation des taux par année et pathologie si pertinent.
- Visualisations avant modèles, pour éviter les surprises.

### 6.3 Modèles longitudinaux

- Mixed-effects primaire (REML).
- GEE sensitivity (exchangeable, AR(1)).
- MMRM sensitivity.
- Diagnostics : résidus, QQ plots, influence, convergence.
- ICC et variance expliquée.
- Prédictions marginales et conditionnelles.
- Pas de comparaison de p-values sans correction.

### 6.4 Survie

- Kaplan-Meier, médiane de survie, probabilités à 6/12/24 mois.
- Cox PH, HR ajustés, IC 95 %.
- Test Schoenfeld pour PH.
- Si PH violé : modèle stratifié ou AFT.
- Censure administrative à 24 mois.
- Événements concurrents : réopération, décès (optionnel).

### 6.5 Données manquantes

- Little's MCAR test (descriptif, pas décisionnel).
- Logistic regression de `missing` sur observables.
- MICE avec 20 imputations, convergence plots.
- Rubin's rules.
- Delta-adjustment : δ = 0, 2, 5 points COMI.
- Pattern-mixture plots.
- Simulation study pour quantifier le biais.
- Conclusion conditionnelle aux hypothèses, jamais "les données manquantes n'affectent pas les résultats".

### 6.6 Prédiction

- Protocole TRIPOD+AI.
- Nested CV, pas de leakage.
- Calibration avant discrimination.
- DCA pour l'utilité clinique hypothétique.
- Conformal pour l'incertitude.
- Fairness audit.
- Limites : cohorte synthétique, pas de validation externe patient-level.

### 6.7 Simulation study

| Paramètre | Valeur |
|---|---|
| Réplications | 500 |
| n par réplication | 400 |
| Visites | 6 |
| Mécanismes | MCAR, MAR, MNAR, intermittent |
| Taux | 10 %, 20 %, 30 %, 40 % |
| Méthodes | CC, AC, MMRM, MI, delta-MI |
| Métriques | Biais, RMSE, couverture, largeur, puissance |
| Stockage | Summary JSON + figures |

### 6.8 Multiplicité et robustesse

- Un outcome primaire : COMI à 12 mois.
- Secondaires : EQ-5D, PROMIS PF, NRS, satisfaction.
- Correction Benjamini–Hochberg pour les secondaires.
- Analyses exploratoires clairement labelisées.
- Sensitivity analyses pré-spécifiées.
- Aucun changement de définition après voir les résultats sans documentation.

### 6.9 Validation

| Niveau | Méthode |
|---|---|
| Interne | Nested CV, bootstrap optimism |
| Temporel | Train ≤ 2019 / test ≥ 2020 (trial-level) |
| Transportabilité | Modèle spine appliqué à TKA, avec dégradation attendue |
| Externe | Ancrages littérature pour les PROMs, pas de patients réels |
| Reproductibilité | Hash des artefacts, seeds, Docker, CI |

---

## 7. Design du dashboard

### 7.1 Direction artistique

**Concept : "Clinical Evidence Studio"** — un espace de travail éditorial, crédible et calme, qui emprunte au rapport clinique, au journal scientifique et au laboratoire de données. Pas de SaaS générique, pas de gradient violet, pas de dashboard "template".

**Principes :**

1. **Paper, pas neon** — fond ivoire, encre profonde, hairlines, grain subtil.
2. **Editorial** — titres serif, annotations marginales, chiffres tabulaires.
3. **Evidence-first** — chaque visualisation dit d'où elle vient et ce qu'elle ne prouve pas.
4. **Dense mais respirant** — beaucoup d'information, jamais de surcharge.
5. **Mouvement utile** — transitions courtes, pas d'animation décorative.

### 7.2 Design system

**Palette :**

| Token | Valeur | Usage |
|---|---|---|
| `paper` | `#F6F3EC` | Fond principal |
| `surface` | `#FFFFFF` | Cartes, panneaux |
| `ink` | `#14212B` | Texte principal |
| `muted` | `#5B6B77` | Texte secondaire |
| `line` | `#D9D3C7` | Bordures, grilles |
| `teal` | `#0E6B5C` | Accent primaire, réel |
| `cobalt` | `#1F4E8C` | Accent secondaire, littérature |
| `terracotta` | `#C26A3A` | Synthétique, attention |
| `amber` | `#A15C00` | Warning |
| `danger` | `#A23B3B` | Erreur, risque |
| `success` | `#2F6B4F` | Succès, couverture |

**Typographie :**

- Display : `Newsreader` (serif éditorial) — titres, chiffres clés.
- UI : `Inter` — navigation, labels, corps.
- Data : `IBM Plex Mono` — hashes, IDs, valeurs tabulaires.

**Formes :**

- Rayons 4–10 px, pas de pilules partout.
- Ombres très légères, bordures 1 px.
- Grille 12 colonnes, max-width 1440 px, sidebar 240 px.
- Espacement base 4 px.

**Composants :**

- `EvidenceBadge` — tier + source + tooltip.
- `MetricCard` — valeur, delta, sparkline, note.
- `MethodNote` — disclosure progressive.
- `StudyCard` — design, phase, enrollment, statut, endpoints.
- `PatientRibbon` — trajectoire individuelle.
- `ChartFrame` — titre, sous-titre, légende, source, actions.
- `DataDrawer` — provenance et hash.
- `CommandPalette` — ⌘K, recherche globale.
- `EmptyState`, `Skeleton`, `ErrorBoundary`.

### 7.3 Navigation et routes

| # | Route | Contenu | Interactions |
|---|---|---|---|
| 1 | `/` | Overview, chiffres clés, provenance, "what this is / is not" | Cartes cliquables, snapshot |
| 2 | `/landscape` | Croissance, phases, sponsors, pathologies, pays, enrollment | Filtres, recherche, export |
| 3 | `/design` | Design explorer, allocation, masking, arms, comparateur | Comparateur 2 essais |
| 4 | `/endpoints` | Taxonomie, classifieur, part PRO, co-occurrence, résultats | Texte libre → classe |
| 5 | `/proms` | Instruments, distributions, corrélations, ancrages, compliance | Filtres cohorte/visite |
| 6 | `/trajectories` | Trajectoires moyennes, individuelles, sous-groupes, MCID | Sliders, small multiples |
| 7 | `/missing` | Patterns, upset, simulateur, comparaison méthodes | Mécanisme + taux |
| 8 | `/models` | Leaderboard, calibration, DCA, survival, SHAP, fairness | Sélection modèle |
| 9 | `/responder` | Calculatrice patient, risque, intervalle, export | Sliders + scénario |
| 10 | `/reporting` | SPIRIT-like, délais, EQUATOR, audit cards | Checklist, filtres |
| 11 | `/methods` | Provenance, DAG, SAP, limites, reproductibilité | Téléchargements |

### 7.4 Expériences live

**A. Endpoint Classifier Workbench**

- Zone de texte avec exemples pré-remplis.
- Résultat : classe, confiance, top features, règles déclenchées.
- Bouton "why?" qui montre les tokens et le score.
- Badge "model trained on 600 annotated outcomes; not a regulatory classifier".

**B. Responder Calculator**

- Sliders : âge, sexe, baseline COMI, EQ-5D, PROMIS PF, NRS, procédure, complication, changement à 6 semaines.
- Sortie : trajectoire prédite 0–24 mois, probabilité de non-réponse à 12 mois, intervalle conforme 90 %.
- Fan chart avec bande d'incertitude.
- "What would change the prediction?" — SHAP local simplifié.
- Export JSON du scénario.
- Disclaimer : synthétique, pas un outil clinique.

**C. Missing Data Lab**

- Choix : mécanisme, taux, méthode.
- Sortie : biais, couverture, largeur IC, recommandation.
- Heatmap méthode × scénario.
- Animation d'une cohorte qui "perd" des patients.
- Note : "the correct method depends on an untestable assumption".

**D. Trial Comparator**

- Sélection de 2 essais.
- Diff côte à côte : phase, design, masking, enrollment, endpoints, results.
- Mise en évidence des différences.

**E. Evidence Gap Map**

- Heatmap pathologie × domaine PRO.
- Cellules cliquables → essais correspondants.
- Couleur = nombre d'essais, opacité = part avec résultats.

### 7.5 Graphiques

| Graphique | Page | Technique |
|---|---|---|
| Trial growth stream | Landscape | Recharts area + annotations |
| Phase mix | Landscape | Stacked bar |
| Sponsor treemap | Landscape | Custom SVG |
| Country map | Landscape | SVG topojson simplifié |
| Enrollment distribution | Design | Violin/box custom |
| Endpoint Sankey | Endpoints | Custom SVG |
| Classifier confidence | Endpoints | Bar + tokens |
| PROM distributions | PROMs | Density + rug |
| Correlation matrix | PROMs | Heatmap |
| Trajectory fan | Trajectories | Line + area |
| Spaghetti sample | Trajectories | Line chart |
| Caterpillar | Trajectories | Dot + interval |
| Kaplan-Meier | Models | Step line |
| Forest plot | Models | Custom SVG |
| Calibration plot | Models | Line + diagonal |
| DCA | Models | Line |
| SHAP beeswarm | Models | Custom SVG |
| Missingness matrix | Missing | Custom SVG |
| Upset plot | Missing | Custom SVG |
| Bias-coverage quadrant | Missing | Scatter |
| Results clock | Reporting | Timeline + KM |
| SPIRIT radar/heatmap | Reporting | Radar or heatmap |

### 7.6 Responsive

- **Desktop ≥ 1280 px** : sidebar + grille 12 colonnes + panneaux latéraux.
- **Tablet 768–1279 px** : sidebar compacte, grilles 2 colonnes, charts empilés.
- **Mobile < 768 px** : bottom navigation, cartes plein écran, tables transformées en cartes, sliders pleine largeur, graphiques simplifiés.
- Tests Playwright sur 390×844, 768×1024, 1440×900.
- Pas de scroll horizontal sauf tables explicitement scrollables.

### 7.7 Accessibilité

- WCAG 2.2 AA.
- Contraste ≥ 4,5:1 pour le texte.
- Navigation clavier complète, focus visible.
- `aria-live` pour les résultats de la calculatrice.
- Labels explicites pour les sliders.
- Alternatives textuelles pour chaque graphique (tableau ou résumé).
- `prefers-reduced-motion`.
- Tests axe sur les 11 routes.

### 7.8 Performance

| Budget | Cible |
|---|---|
| LCP mobile | < 2,5 s |
| CLS | < 0,1 |
| INP | < 200 ms |
| JS initial | < 250 Ko gzip |
| Lighthouse performance | ≥ 90 mobile, ≥ 95 desktop |
| Lighthouse accessibility | ≥ 95 |
| Données dashboard | < 25 Mo non compressé, < 6 Mo gzip |
| Routes statiques | 11/11 |

Techniques : composants serveur, dynamic imports pour les charts lourds, virtualisation, JSON split par route, compression, preload des fonts critiques, images optimisées.

---

## 8. Structure du repository

```text
004 - CLINICAL TRIALS & PATIENT OUTCOMES INTELLIGENCE/
├── PLAN.md
├── README.md
├── CITATION.cff
├── LICENSE
├── CHANGELOG.md
├── CONTRIBUTING.md
├── Makefile
├── pyproject.toml
├── uv.lock
├── Dockerfile
├── docker-compose.yml
├── .github/
│   └── workflows/ci.yml
├── config/
│   ├── conditions.yaml
│   ├── endpoints.yaml
│   ├── instruments.yaml
│   └── analysis.yaml
├── data/
│   ├── raw/                 # gitignored
│   ├── interim/             # gitignored
│   ├── processed/           # gitignored
│   └── manifests/           # committed
├── src/clinical_intel/
│   ├── ingest/ctgov.py
│   ├── normalize/
│   ├── endpoints/
│   ├── proms/
│   ├── longitudinal/
│   ├── missing/
│   ├── models/
│   ├── reporting/
│   ├── api/
│   └── export.py
├── r/
│   ├── 01_survival.R
│   ├── 02_mixed_models.R
│   ├── 03_missing_sensitivity.R
│   ├── 04_trajectories.R
│   └── renv.lock
├── sql/
│   ├── schema.sql
│   └── checks.sql
├── scripts/
│   ├── prepare_data.py
│   ├── run_pipeline.py
│   ├── check_data_budget.py
│   └── verify_artifacts.py
├── reports/
│   ├── technical_report.md
│   ├── statistical_analysis_plan.md
│   ├── benchmarks/
│   └── figures/
├── docs/
│   ├── phase0_data_audit.md
│   ├── data_dictionary.md
│   ├── endpoint_taxonomy.md
│   ├── endpoint_annotation_guide.md
│   ├── prom_synthetic_cohort.md
│   ├── missing_data_methods.md
│   ├── model_cards.md
│   ├── data_cards.md
│   ├── limitations.md
│   ├── acceptance.md
│   └── reproducibility.md
├── dashboard/
│   ├── src/app/
│   ├── src/components/
│   ├── src/lib/
│   ├── src/data/
│   └── package.json
├── marketing/
│   ├── dashboard/
│   ├── assets/
│   └── README.md
└── tests/
    ├── unit/
    ├── integration/
    ├── e2e/
    └── fixtures/
```

---

## 9. Qualité du code

> "Code parfait" ne veut pas dire zéro défaut. Cela veut dire **des gates mesurables, une architecture claire, des contrats explicites et des échecs visibles**.

### Python

- `ruff` avec règles `E,F,I,B,UP,SIM,PL,RUF,NPY,PTH,TRY,PERF`.
- `mypy` strict sur `src/clinical_intel`, exceptions documentées.
- `pydantic` v2 pour tous les artefacts.
- `pandera` pour les DataFrames.
- Docstrings NumPy, type hints partout.
- Pas de `print` dans le pipeline ; logging structuré.
- Pas de magic numbers : constantes dans `config/`.
- Gestion d'erreurs explicite, pas de `except Exception: pass`.
- Seeds centralisés.
- `pytest` + `hypothesis` + `coverage` ≥ 85 % sur le core.
- `mutmut` sur les fonctions statistiques critiques (optionnel V1.1).

### TypeScript

- `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`.
- ESLint + Prettier.
- Zod pour chaque artefact.
- Pas de `any` non justifié.
- Composants serveur par défaut ; `"use client"` uniquement si nécessaire.
- Tests Vitest + Testing Library.
- `knip` pour le code mort.
- `size-limit` pour les bundles.

### R

- `renv` lockfile.
- `testthat` pour les helpers.
- Scripts idempotents, sorties JSON.
- Pas de packages non épinglés.

### Transversal

- Pre-commit : ruff, mypy, prettier, eslint, trailing whitespace, large files, secrets.
- ADRs dans `docs/adr/` pour les décisions structurantes.
- Conventional commits.
- Versioning sémantique, tag `v1.0.0`.
- Aucun secret dans le repo.
- `.gitignore` strict : raw, processed, models, `.env.local`, `node_modules`, `.next`.

---

## 10. Tests et CI

### Pyramide de tests

| Niveau | Contenu | Outil |
|---|---|---|
| Unit | Parsers, règles, DGP, métriques, missingness | pytest |
| Property-based | Bornes des scores, taux de missing, probabilités | hypothesis |
| Integration | Pagination API fixture, normalisation, SQL, export | pytest + DuckDB |
| Contract | JSON Schema ↔ Zod, parité Python/TS | pytest + Vitest |
| E2E | 11 routes, filtres, classifieur, calculatrice, export | Playwright |
| Visual | Screenshots desktop/mobile | Playwright |
| Accessibility | axe sur chaque route | Playwright + axe |
| Performance | Lighthouse budgets | Lighthouse CI |
| Data | Schémas, hashes, counts, budget | pandera + scripts |
| Security | Dépendances, secrets, CodeQL | CI |

### CI GitHub Actions

Jobs :

1. **Python** : ruff, mypy, pytest, coverage, data budget.
2. **R** : renv restore, scripts, testthat, cross-check.
3. **Next.js** : install, lint, typecheck, build, Vitest.
4. **E2E** : Playwright sur build de production, artifacts screenshots.
5. **Docker** : build dashboard + API, smoke test.
6. **Quality** : CodeQL, dependency review, secret scan.

Tous les jobs doivent être verts avant tag.

---

## 11. Documentation

| Document | Contenu |
|---|---|
| `README.md` | Pitch, live link, résultats, galerie, limites, stack |
| `docs/phase0_data_audit.md` | Sources, licences, volumes, GO/NO-GO |
| `docs/statistical_analysis_plan.md` | SAP gelé, outcomes, modèles, sensibilité |
| `docs/data_dictionary.md` | Chaque table, chaque variable |
| `docs/endpoint_taxonomy.md` | Définitions, règles, exemples, ambiguïtés |
| `docs/endpoint_annotation_guide.md` | Guide de codage, cas limites |
| `docs/prom_synthetic_cohort.md` | DGP, calibration, seed, limites |
| `docs/missing_data_methods.md` | MCAR/MAR/MNAR, méthodes, simulation |
| `docs/model_cards.md` | Un card par modèle : usage, données, métriques, limites |
| `docs/data_cards.md` | Un card par dataset : source, licence, volume, qualité |
| `docs/limitations.md` | Limites scientifiques, techniques, réglementaires |
| `docs/acceptance.md` | Checklist V1, preuves |
| `docs/reproducibility.md` | Environnement, commandes, seeds, hashes |
| `reports/technical_report.md` | Rapport complet, méthodes, résultats, négatifs |
| `reports/statistical_analysis_plan.md` | Version rapport du SAP |

---

## 12. Phases et planning

| Phase | Durée estimée | Contenu | Gate de sortie |
|---|---:|---|---|
| **0. Audit & cadrage** | 0,5–1 j | API, licences, périmètre, SAP v1, budget | Audit GO/NO-GO |
| **1. Ingestion & warehouse** | 1,5–2 j | Snapshot CT.gov, normalisation, DuckDB/Postgres, manifests | 15k+ essais, schémas valides |
| **2. Endpoints** | 1,5–2 j | Taxonomie, gold set 600, classifieur, export TS | Macro-F1 ≥ 0,75, parité TS |
| **3. PROMs synthétiques** | 2 j | Ancrages littérature, DGP, calibration, validation | Calibration dans tolérances |
| **4. Longitudinal & missing** | 2–3 j | Mixed models, GEE, survie, MICE, simulation, R cross-check | Résultats cohérents Python/R |
| **5. Prédiction & reporting** | 1,5–2 j | Non-réponse, calibration, DCA, fairness, SPIRIT-like | AUROC ≥ 0,75, calibration OK |
| **6. Dashboard** | 3–4 j | 11 routes, design system, charts, interactions, responsive | Lighthouse + E2E |
| **7. QA, docs, CI** | 1–2 j | Tests, CI, Docker, docs, acceptance | CI verte, Docker smoke |
| **8. Déploiement & marketing** | 1 j | Vercel, README, screenshots, social card, tag | URL live, repo public |

**Total : ~13–18 jours de travail humain**, ou plusieurs sessions d'agent. Le plan est séquencé pour produire une démo à chaque phase, pas un big bang final.

---

## 13. Livrables

### Scientifiques

- Snapshot ClinicalTrials.gov versionné + manifests.
- Data dictionary et data cards.
- Taxonomie d'endpoints + gold set + classifieur évalué.
- Cohorte PROM synthétique documentée et calibrée.
- SAP, rapport technique, model cards.
- Simulation missing data avec résultats de biais/couverture.
- Modèles longitudinaux et de prédiction avec calibration.
- Analyse de reporting quality.

### Produit

- Dashboard Next.js 16, 11 routes, responsive.
- Classifieur d'endpoints live.
- Calculatrice de trajectoire patient.
- Missing Data Lab.
- Trial comparator et recherche globale.
- Exports CSV/JSON.
- OG image, favicon, metadata.

### Ingénierie

- Pipeline Python reproductible.
- Cross-check R.
- PostgreSQL/DuckDB + FastAPI optionnelle.
- Docker Compose.
- Tests unitaires, intégration, E2E, accessibilité, performance.
- CI GitHub Actions verte.

### Portfolio

- README public avec live link et galerie.
- Rapport technique lisible.
- Screenshots desktop/mobile.
- Social card, copy LinkedIn/X, script de démo.
- Tag `v1.0.0`, repo public, homepage et topics.

---

## 14. Critères d'acceptation V1

| # | Critère | Preuve attendue |
|---|---|---|
| 1 | Audit Phase 0 avec licences et GO/NO-GO | `docs/phase0_data_audit.md` |
| 2 | Budget données ≤ 2 Go | `scripts/check_data_budget.py` |
| 3 | Snapshot CT.gov reproductible | Hash + manifest + counts |
| 4 | Normalisation et data dictionary | Schémas + `docs/data_dictionary.md` |
| 5 | Taxonomie d'endpoints documentée | `docs/endpoint_taxonomy.md` |
| 6 | Gold set 600 outcomes + guide | CSV + annotation guide |
| 7 | Classifieur évalué, pas de leakage | GroupKFold + holdout temporel |
| 8 | Macro-F1 ≥ 0,75 (cible 0,80) | Rapport + confusion matrix |
| 9 | Parité Python/TS du classifieur | Test sur 200 exemples |
| 10 | Cohorte synthétique calibrée | `prom_calibration.json` |
| 11 | Modèles longitudinaux + diagnostics | Rapport + figures |
| 12 | Simulation missing data | 500 réplications, biais/couverture |
| 13 | Prédiction non-réponse calibrée | AUROC, Brier, calibration, DCA |
| 14 | Fairness audit | Métriques par sous-groupes |
| 15 | Reporting quality | SPIRIT-like + délais + EQUATOR |
| 16 | Dashboard 11 routes | Build statique, 200 partout |
| 17 | Interactions live | Classifieur, calculatrice, missing lab |
| 18 | Responsive + accessibilité | Playwright + axe + screenshots |
| 19 | Performance | Lighthouse budgets |
| 20 | Tests + CI + Docker | CI verte + smoke test |
| 21 | Docs complètes | SAP, model cards, limites |
| 22 | Déploiement public | Vercel URL + repo public + tag |

---

## 15. Risques et mitigations

| Risque | Probabilité | Impact | Mitigation |
|---|---|---|---|
| API CT.gov instable / rate limit | Moyenne | Moyen | Cache, retry, snapshot, reprise |
| Texte d'endpoints trop hétérogène | Élevée | Élevé | Règles + gold set + abstention + analyse d'erreurs |
| Classifieur sous la cible | Moyenne | Moyen | Publier le résultat, améliorer les règles, réduire les classes |
| Licence PROMIS/EQ-5D | Moyenne | Élevé | Aucun item reproduit, scores seulement, citations |
| Cohorte synthétique peu réaliste | Moyenne | Élevé | Ancrages multiples, calibration, sensibilité |
| Missing data non identifiable | Certaine | Moyen | Sénarios, delta-adjustment, pas de claim |
| Dashboard trop lourd | Moyenne | Moyen | Split JSON, virtualisation, dynamic imports |
| Scope creep | Élevée | Élevé | V1 gelée, liste "deferred" explicite |
| Confusion réel/synthétique | Moyenne | Élevé | Badges, nommage, disclaimers, docs |
| "Code parfait" irréaliste | Certaine | Faible | Gates mesurables, revue, tests |

---

## 16. Explicitement hors scope V1

- Données patients réelles ou données employeur.
- Meta-analyse d'effets de traitement.
- Inférence causale (target trial emulation, IPTW, g-computation).
- Intégration EHR / ePRO vendor.
- Application clinique, aide à la décision, dispositif médical.
- LLM pour classer ou résumer les outcomes en runtime.
- Scraping de publications complètes ou de PDFs payants.
- Redistribution d'instruments protégés.
- Comptes utilisateurs, base de données en écriture, multi-tenant.
- Déploiement public de la FastAPI (optionnel/local).
- Support multi-langue de l'UI (anglais uniquement).

---

## 17. Décisions à confirmer

| # | Décision | Recommandation |
|---|---|---|
| 1 | Cas d'étude principal | **Chirurgie lombaire dégénérative** + comparateur TKA |
| 2 | Périmètre dashboard | **11 routes** (vs 8 routes allégées) |
| 3 | API/PostgreSQL | **Inclus en local/enterprise**, dashboard public statique |
| 4 | Littérature | **6–10 études CC BY**, extraction agrégée uniquement |
| 5 | Design | **Clinical Evidence Studio** (ivoire, serif, teal/cobalt/terracotta) |
| 6 | Langue | **UI/docs anglais**, plan et échanges en français |
| 7 | Démarrage | Phase 0 + scaffold dès validation |

---

## 18. Définition du "done"

Le projet est terminé quand :

- le dashboard live répond 200 sur les 11 routes, sans erreur console ;
- le classifieur, la calculatrice et le missing lab fonctionnent en production ;
- les 22 critères d'acceptation sont prouvés dans le repo ;
- la CI est verte (Python, R, Next.js, Playwright, Docker) ;
- le README contient le lien live, les résultats, les limites et la galerie ;
- le repo est public, taggé `v1.0.0`, avec homepage et topics ;
- chaque claim est traçable à un artefact, et chaque artefact est traçable à une source ;
- les limites sont aussi visibles que les résultats.

---

*Plan préparé pour validation avant implémentation. Aucun code de production n'a été engagé dans ce dossier.*
