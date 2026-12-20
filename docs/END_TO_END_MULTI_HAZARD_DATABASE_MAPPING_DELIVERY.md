# End-to-End Multi-Hazard Database, Mapping and Risk-Reduction Delivery Method

## 1. Purpose and scope
This document specifies a traceable workflow from study definition and geospatial database construction to hazard mapping, exposure and vulnerability analysis, structural/infrastructure functionality, mitigation portfolio selection, implementation scheduling and adaptive monitoring. It is a methodology specification; a live database, solver, external model or SharePoint connection must be deployed and tested separately.

## 2. Stage-gate lifecycle
| Gate | Stage | Minimum evidence required | Acceptance decision |
|---|---|---|---|
| G01 | Decision charter | AOI, users, decisions, horizon, intended use, governance | Scope and decision questions approved |
| G02 | Data architecture | Conceptual/logical schema, data dictionary, access classes | Database design approved |
| G03 | Source inventory | Source URI, publisher, licence, acquisition date, vintage | Sources eligible for use |
| G04 | Raw-data registration | Immutable source copy, checksum, metadata | Provenance complete |
| G05 | Data QA | CRS, units, temporal coverage, geometry, NoData, accuracy | Fit-for-purpose status assigned |
| G06 | Curated geodatabase | Versioned spatial tables, keys, topology and lineage | Analysis-ready release |
| G07 | Hazard models | Intensity measures, scenarios, annual rates/probabilities, validation | Hazard layer accepted for stated use |
| G08 | Exposure inventory | People, buildings, networks, ecosystems, valuation/occupancy | Completeness and uncertainty documented |
| G09 | Vulnerability / fragility | Asset-specific damage or failure functions and calibration domain | Model applicability accepted |
| G10 | Risk and interaction | Event dependence, consequence model, uncertainty, risk metrics | Risk outputs independently reviewed |
| G11 | Functionality and recovery | Component/system dependencies, service curves, repair times | Service performance reviewed |
| G12 | Alternatives appraisal | Intervention designs, costs, residual risk, safeguards | Candidate options technically feasible |
| G13 | MCDA / MOO | Criteria, units, preference directions, constraints, weights, sensitivity | Decision package accepted |
| G14 | Portfolio and schedule | WBS, dependencies, budget, owners, permits, risk allowances | Delivery baseline approved |
| G15 | Implementation and handover | Inspection, commissioning, as-built records, maintenance owner | Asset owner accepts deliverable |
| G16 | Monitoring and adaptation | Baseline/targets, KPI evidence, trigger rules, evaluation | Continue, revise or retire measures |

## 3. Database architecture
Use a spatially enabled relational database such as PostgreSQL/PostGIS for governed, queryable analytical data. Keep source files immutable in a raw/object-storage layer. Store curated datasets and analysis products separately. Use stable IDs and foreign keys. Record temporal validity independently from acquisition time.

### Canonical entities
- Study(study_id, AOI, CRS, study_period, scenario_horizon, decision_owner)
- Dataset(dataset_id, publisher, source_uri, licence, acquired_at, valid_time, CRS, units, resolution, checksum, version, uncertainty)
- SpatialFeature(feature_id, geometry, feature_type, dataset_id, valid_from, valid_to)
- HazardScenario(scenario_id, hazard_type, intensity_measure, probability_or_rate, duration, pathway)
- HazardGrid(grid_id, scenario_id, geometry_or_grid_ref, value, units, resolution, uncertainty)
- ElementAtRisk(asset_id, asset_type, location, occupancy, replacement_value, service, owner)
- VulnerabilityFunction(vulnerability_id, hazard_type, asset_class, intensity, damage_or_failure_probability, uncertainty)
- ModelRun(run_id, engine, engine_version, input_dataset_ids, parameters, seed, timestamp, output_checksums)
- RiskResult(result_id, asset_id, scenario_id, loss, annual_rate, uncertainty, units)
- Intervention(intervention_id, measure_type, geometry, cost, design_life, expected_benefit, owner, dependencies)
- Decision(decision_id, alternatives, criteria, weights_or_preferences, scenario, sensitivity, approver, date)
- WorkPackage(wbs_id, intervention_id, duration, predecessors, owner, budget, milestone, acceptance)
- KPI(kpi_id, baseline, target, observed_value, date, threshold, response_action)

### Dataset metadata contract
dataset_id, title, publisher, source_uri, licence, acquired_at, valid_time_start, valid_time_end, spatial_reference, units, resolution, spatial_coverage, NoData definition, processing_history, quality_flags, uncertainty_description, checksum, version.

### Database controls
1. Do not overwrite raw sources; version corrected and curated products.
2. Enforce unique IDs, foreign keys, geometry types and spatial reference constraints.
3. Validate geometry, topology, raster alignment, units and temporal coverage.
4. Store transformation scripts, software versions and parameters.
5. Separate personal/sensitive data and apply least privilege and minimisation.
6. Keep model inputs immutable and outputs linked to exact input versions.

## 4. Data acquisition and harmonisation
Inventory terrain, hydrography, weather/climate, geology, remote sensing, land cover, population, buildings, infrastructure, ecosystems and historical impact records. For each dataset record scale, resolution, date, licence, uncertainty and known limitations.

Processing order:
1. Define AOI and decision scale.
2. Register source and checksum.
3. Inspect schema, encoding and geometry.
4. Confirm CRS, axis order, datum, coordinate units and vertical datum.
5. Harmonise temporal reference, units and classification.
6. Check topology, duplicates, gaps, NoData and coverage.
7. Resample only with a documented method and rationale.
8. Generate curated version and QA report.
9. Publish to analysis schema with lineage.

A technically readable dataset is not automatically fit for purpose. Suitability depends on intended use, map scale, hazard, asset class and acceptance thresholds.

## 5. Hazard and multi-hazard mapping
For each hazard, specify the physical intensity measure and units (e.g. flood depth/velocity, ground-motion measure, wind speed, heat metric, slope displacement/susceptibility), spatial/temporal resolution, scenario, probability or annual frequency basis, model version and uncertainty.

Map production sequence:
1. Hazard source/event catalogue or physical model.
2. Define intensity measure, event footprint and duration.
3. Estimate annual frequency/probability or scenario condition.
4. Generate spatial surface and metadata.
5. Calibrate/validate against independent observations where available.
6. Map uncertainty and data gaps.
7. Publish hazard-specific layers with version IDs.

Multi-hazard synthesis must distinguish:
- Spatial overlap: multiple hazard footprints intersect.
- Concurrent/compound events: joint occurrence and dependence matter.
- Triggered/cascading events: one event changes probability/severity of another.
- Sequential events: event order affects vulnerability or recovery.
- Multi-hazard risk: consequences are computed using exposed elements and vulnerability/fragility, with dependence and double-counting addressed.

Do not add raw hazard intensities or unlike hazard scores and label the result “risk”. Keep hazard, exposure, vulnerability, risk and decision-priority maps separate.

## 6. Exposure, vulnerability and risk
Exposure inventory includes people (appropriately aggregated), buildings, critical facilities, transport, energy, water, communications, ecosystems and economic assets. Document occupancy, asset class, value, service and inventory completeness.

Use asset-specific vulnerability/fragility functions. A fragility function may be expressed as P(DS >= ds | IM), where DS is a damage state and IM is a hazard intensity measure. Record calibration domain, sample, uncertainty and applicability limits.

For event rates lambda_i and consistent conditional event losses, an annualised loss formulation is EAL = sum(lambda_i * E[L_i | event_i]). For mutually exclusive annual event classes with annual probabilities p_i, a simplified teaching case may use sum(p_i L_i). Do not mix annual probabilities with annual occurrence rates without valid conversion. Account for dependence and avoid double counting.

Report scenario losses, loss exceedance, annualised metrics where justified, confidence/uncertainty intervals, sensitivity and residual risk. H x E x V is a screening heuristic and is not automatically a probabilistic risk measure.

## 7. Structural and infrastructure functionality
For each asset class define:
- Performance objectives and limit states.
- Hazard demand/intensity measure.
- Asset typology, materials, age, condition and code/design basis.
- Fragility/damage-state probabilities.
- Repair/replacement cost and time.
- Component dependencies, redundancy and network topology.
- Service baseline, demand, disruption and recovery horizon.

Define functionality F(t) = service delivered(t) / baseline service, bounded between 0 and 1 where this normalisation is appropriate. A study may define average functionality over horizon T as (1/T) integral from 0 to T of F(t) dt. State service boundary, demand baseline, horizon and assumptions; this is a declared study metric, not a universal code index.

Structural safety, damage, component operability, system functionality and recovery are distinct outputs. Service availability alone does not establish structural safety. Use qualified, asset-specific structural analysis and applicable codes; do not substitute a generic web calculator for engineering sign-off.

## 8. Mitigation options and decision analysis
Develop structural, nature-based, land-use, building-resilience, preparedness/early-warning, governance and financial options. For each option document mechanism, geometry, beneficiaries, cost basis, design life, maintenance, dependencies, safeguards, residual risk and uncertainty.

MCDA/MCDM controls:
1. Define objectives separately from measurable criteria.
2. Specify units, preference direction, normalisation and missing-data treatment.
3. Separate statutory/safety constraints and budget ceilings from compensatory preferences.
4. Document stakeholder weight elicitation.
5. Compare additive scores with outranking methods where non-compensability matters.
6. Identify Pareto-efficient portfolios under multiple objectives.
7. Test ranking robustness across weights, scenarios, discount rates and uncertain benefits.
8. Record approvals and residual risk.

## 9. Implementation and scheduling
Translate selected interventions into a work breakdown structure (WBS). Each work package must reference the intervention, scope, deliverable, acceptance criteria, duration, predecessor logic, owner, contractor, budget, permits, safeguards, risk register, KPI and handover requirements.

Schedule stages commonly include feasibility, detailed design, permits, procurement, mobilisation, construction/implementation, commissioning, evaluation and maintenance handover. Use a dependency network and critical-path calculation; resource levelling, calendars, procurement lead times, weather windows and probabilistic schedule risk require additional modelling beyond a simple forward pass.

Implementation control: approved baseline -> execute -> measure scope/time/cost/quality -> change control and reforecast. Preserve original baseline and authorised revisions.

## 10. Monitoring and adaptive management
Track residual risk, asset condition, service availability, recovery time, equity, schedule, cost, environmental safeguards and realised benefits. Define baseline, target, measurement method, frequency, owner, threshold and response. Reassess after significant events, material data updates, model drift or changes in exposure and climate assumptions.

Avoid inferring avoided losses from a quiet period. Benefit evaluation requires a defensible counterfactual and adjustment for changes in hazard, exposure and vulnerability.

## 11. Synthetic worked example
A hypothetical study area contains 25,000 residents, 6,000 buildings, two hospitals, one water treatment plant and 85 km of roads. It examines fluvial flood, earthquake and slope failure, including flood-related access disruption to a hospital.

- Database: register AOI, DEM, river network, population aggregates, building inventory, hospitals, roads, water assets and historical events.
- Mapping: create flood depth/velocity, ground-motion and slope susceptibility maps with separate units and scenario bases.
- Exposure: intersect each hazard layer with the relevant people/assets.
- Vulnerability: use asset-class fragility/damage functions and service interruption models.
- Risk: estimate scenario losses; annualise only where event frequencies and dependencies are supported.
- Functionality: model hospital access and water service using network dependencies and recovery curves.
- Alternatives: compare detention, floodproofing, slope stabilisation, bridge retrofit, backup power, warning and land-use controls.
- Delivery: approve costed WBS, owners, permits, milestones, schedule and maintenance responsibilities.
- Monitoring: track service, asset condition, residual risk and realised benefits.

All values above are synthetic teaching assumptions, not a real municipal assessment.

## 12. Assurance and integration status
Verification includes formula/unit tests, geometry and CRS checks, numerical convergence, reproducibility, schema/API tests and regression benchmarks. Validation requires independent observations, spatial/temporal holdouts, calibration and uncertainty evaluation, expert review and explicit intended-use acceptance.

Use explicit integration states: SPECIFIED, IMPLEMENTED, CONNECTED, INTEGRATION_TESTED, VALIDATED_FOR_USE. Do not call an adapter live merely because its interface is documented.

GitHub Pages is a static front-end. A live PostGIS service, model execution API, sensor ingestion, authenticated SharePoint write-back or engineering solver requires separately deployed infrastructure, credentials/permissions, security review, monitoring and end-to-end tests. Never embed secrets in the repository.
