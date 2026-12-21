# M.A.S.A. Integrated Risk-to-Action System

## Purpose
The Integrated Risk-to-Action System is the platform's top-down systems workflow. It replaces isolated calculators with an explicit sequence of evidence transformations. Each stage consumes the previous stage's validated output; changing an upstream input invalidates downstream calculations.

## End-to-end process

\`\`\`mermaid
flowchart TD
  A[Study registry and database] --> B[AOI, CRS, source and provenance]
  B --> C[Multidomain hazard layer catalogue]
  C --> D[Exposure and elements-at-risk]
  D --> E[Vulnerability, fragility and capacity]
  E --> F[Scenario consequences and probabilistic risk]
  F --> G[Intervention portfolio generation]
  G --> H[Future scenarios and system functionality]
  H --> I[Multi-criteria / multi-objective decision analysis]
  I --> J[Ranked risk-reduction pathway and monitoring KPIs]
  J --> K[Review, update data and rerun]
  K --> C
\`\`\`

## Stage contracts

| Stage | Required inputs | Generated output | Next-stage use |
|---|---|---|---|
| 1. Database and study frame | Study ID, region, horizon, AOI reference, CRS, sources | Study record and source manifest | Defines spatial and temporal scope |
| 2. Multidomain hazard layers | Event probability, intensity, susceptibility and domain indicators | Environmental, social, economic, governance and infrastructure layer registry | Supplies hazard and stressor parameters |
| 3. Exposure inventory | Population, buildings, assets, critical facilities, ecosystems, livelihoods | Elements-at-risk inventory | Supplies exposed values and counts |
| 4. Vulnerability and capacity | Fragility, sensitivity, service dependency, coping capacity | Domain vulnerability profile | Supplies impact modifiers |
| 5. Consequence and risk | Hazard, exposure, vulnerability, capacity, loss assumptions | Baseline risk, EAL screening, uncertainty range and domain indicators | Establishes reference risk |
| 6. Intervention portfolios | Baseline risk and option definitions | Structural, nature-based, hybrid, migration and no-change options | Defines alternatives to test |
| 7. Future pathways | Climate, exposure growth, cascading multipliers, service targets | Future residual risk and functionality gaps | Supplies future performance measures |
| 8. Decision analysis | Criteria, weights, alternatives and future outputs | Ranked portfolio and trade-off table | Supports risk-reduction programming |

## Multidomain risk model

The screening implementation uses transparent, replaceable arithmetic:

- Hazard-event screening contribution: \(q_h = p_h i_h\), where \(p_h\) is annual probability and \(i_h\) is a normalised intensity indicator.
- Composite vulnerability: \(V = (V_b+V_s+V_e+V_n+V_i)/5\), where terms represent building, social, economic, ecosystem and infrastructure vulnerability.
- Capacity modifier: \(C_m=1-C\).
- Screening expected annual loss: \(EAL_s=A\,(\sum_h q_h)\,\min(1,V C_m d m)\), where \(A\) is exposed asset value, \(d\) is a conditional damage ratio and \(m\) is a direct/indirect loss multiplier.
- Uncertainty interval: \(EAL_s(1-u)\) to \(EAL_s(1+u)\).

These are screening equations only. The simple summation of hazard contributions does not represent a calibrated joint-event model. A dependence parameter is recorded as a study assumption but is not treated as a fitted copula. A production probabilistic engine should use event sets, conditional dependence, hazard-specific intensity fields, impact functions and explicit loss-exceedance calculations.

## Intervention alternatives

| Alternative | Core performance questions |
|---|---|
| Structural / engineered | Does the system meet load, strength, serviceability, redundancy and residual-risk requirements? |
| Nature-based | What are the ecosystem, hydrological, cooling, erosion-control and co-benefit effects, including maintenance and land requirements? |
| Hybrid | How do engineered and nature-based measures interact, and do they reduce failure modes without transferring risk? |
| Managed migration / relocation | What population is moved, where, with what rights, livelihoods, services, affordability and receiving-area capacity? |
| No-change / status quo | What is the reference trajectory if no additional intervention is implemented? |

Functional performance should be evaluated at multiple system levels: component, structure, network, service and regional system. Relevant indicators include functionality immediately after an event, time to recovery, service coverage, redundancy, accessibility, failure probability and lifecycle maintenance.

## Multi-criteria decision analysis

The current browser implementation uses a transparent weighted-sum screening model. Criterion weights are normalised to sum to one. Scores cover risk reduction, cost efficiency, equity and social justice, ecosystem co-benefits, functional performance, and feasibility/deliverability.

The ranking is not a full multi-objective optimiser. A formal implementation should compare Pareto-efficient alternatives, preserve non-dominated options, test weight sensitivity, include distributional effects and report objective-specific trade-offs rather than hiding them in one composite score.

## Database and data lineage

The local browser workflow stores its draft in browser local storage and can export a complete JSON snapshot. This does **not** mean that the Cloudflare D1 database has been synchronised. Server persistence must only be reported as active after the Worker API is deployed, authenticated requests succeed, and create/read/update tests pass.

Recommended production entities:

- studies: scope, AOI reference, CRS, horizon, owner and lifecycle status.
- datasets: publisher, licence, version, URI, date, resolution, CRS and provenance.
- domain_indicators: normalised environmental, social, economic, political/governance and infrastructure indicators, with units, scale, direction, source and uncertainty.
- exposure_summaries: aggregate counts and values for population, buildings, assets, critical infrastructure, ecosystems and livelihoods. These are explicitly marked as aggregate-only until individual asset geometries are supplied.
- hazard_scenarios: hazard family, event set, probability, intensity and scenario metadata.
- assets: geometry, asset class, value, population/service attributes and source.
- interventions: option family, cost, effect, functionality and implementation constraints.
- model_runs: engine/version, parameter snapshot, execution status and timestamp.
- risk_results: domain-specific risk, loss, uncertainty and aggregation level.
- decisions: criteria, weights, alternatives, scores, Pareto status and approval.
- work_packages and kpis: implementation schedule, owner, milestones and monitoring results.

## Quality gates

Before decision use, each layer must pass CRS and coordinate validation; geometry validity and topology checks; source authority, acquisition date, licence, scale, resolution and completeness review; units and value-year harmonisation; spatial alignment and no-data treatment; hazard-specific calibration and validation against observed events; vulnerability/fragility function validation and uncertainty documentation; dependency and cascading-event analysis; sensitivity analysis for weights, costs and future scenarios; and field verification and expert/stakeholder review.

## Engineering boundary

The current module provides sequential data hand-off, input validation, screening calculations, a ranked option table, a score chart and JSON export. It does not yet perform server-side GIS overlays, raster zonal statistics, calibrated hydraulic/seismic/geotechnical simulation, structural finite-element analysis, population-flow modelling or a formal multi-objective optimisation algorithm. Those capabilities require connected, versioned compute services and validated domain datasets.


## Current browser integration update

- The integrated workflow is loaded by the main page through `assets/js/integrated-risk-system.js`; the module is no longer an orphaned source file.
- Stage 1 exposes **Use current GIS map AOI**. It reads the current `window.MASA_AOI` GeoJSON object from the Geospatial Data Hub and includes it in the study payload as `aoi_geojson` when a D1 study record is created. This requires the map module to have a valid saved AOI and the API to be deployed and authenticated.
- The hazard screening probability now uses an independence-union baseline and a bounded dependence uplift. The dependence uplift remains a user-defined screening heuristic; it is not a fitted copula, conditional event tree or joint-tail probability model.
- Final decision analysis retains the weighted-sum ranking and additionally flags Pareto non-dominated options across the six displayed criterion scores. This is a Pareto screening check, not a full multi-objective optimisation solver (e.g. NSGA-II), and it does not replace weight/sensitivity analysis.

## Deployment and verification status

A GitHub Actions quality run is triggered on changes to the integrated JavaScript and site pages. The latest run must complete successfully before the browser code is considered syntax-validated. The Cloudflare Worker/D1 deployment is a separate workflow and requires the repository secrets `CLOUDFLARE_API_TOKEN` and `MASA_API_TOKEN`; the secrets' values are never read or printed by the application. A successful static-site deployment does not imply that the API, D1 schema or PostGIS compute service is running.

## Input validation and calculation controls

The browser workflow rejects invalid values before it advances a stage:

- Study frame: non-empty study name and region, positive planning horizon, and at least one registered source.
- Exposure: population, buildings, asset value, critical facilities, ecosystem area and livelihoods must be non-negative.
- Vulnerability and capacity: normalised indices must be in the interval 0–1; initial service functionality must be 0–100%.
- Consequence screening: conditional damage ratio and uncertainty uplift must be in 0–1; the indirect-loss multiplier cannot be negative.
- Intervention portfolio: risk-reduction fractions and functionality scores must be in 0–1; costs and relocation counts cannot be negative.
- Future pathways: scenario multipliers must be positive; target functionality must be 0–100%; recovery duration cannot be negative.
- Decision analysis: weights must be non-negative and have a positive total; they are normalised before the weighted-sum score is calculated.

Changing any input clears downstream stage outputs so stale results cannot silently remain in the decision ranking. These checks are data-quality guards, not calibration or validation of the underlying hazard, fragility, loss or recovery models.

## Reproducibility and interpretation

Export the study JSON to preserve the input values, stage outputs and assumptions used in a screening run. Record dataset publisher, acquisition date, spatial resolution, coordinate reference system, licence, processing steps and uncertainty before using external data in a formal assessment. The current browser engine uses analyst-entered normalised inputs and simplified screening relationships; it does not infer local hazard probabilities, derive asset-level exposure from raster/vector geometry, or estimate structural fragility curves automatically.

A non-dominated label in the decision table is a pairwise Pareto screening over the implemented criteria. The displayed ranking remains a normalised weighted-sum MCDA score. It is not an evolutionary or global multi-objective optimisation result, and should be tested against alternative weights and stakeholder groups before policy use.


## Stage-level interpretation controls (December 2026)

The browser interface now displays a method and interpretation note at every stage. These notes distinguish entered assumptions from observed data and calibrated model outputs, and explain the principal limitation of each transformation.

The study-frame gate requires a non-empty study name, region, AOI reference, CRS, positive planning horizon and at least one source-register entry. An AOI reference can be a file name or feature identifier; it does not prove that valid geometry has been loaded. The GIS AOI import control is the preferred route when a geometry is available.

The future-scenario gate requires strictly positive climate, exposure-growth and cascading multipliers. The consequence-screening gate requires the direct-plus-indirect loss multiplier to be at least 1. These constraints align the interactive validation rules with the calculation assumptions.

The interface notes explicitly state that aggregate exposure is not a spatial overlay, that the uncertainty band is not a statistical confidence interval, that future multipliers are scenario assumptions, and that weighted-sum / Pareto screening is not a formal multi-objective optimiser. No new external service, server, API or hosting dependency is introduced by this interface update.
