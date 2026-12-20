# M.A.S.A. Integrated Multi-Hazard Risk-to-Action System

## System boundary
The website coordinates data, GIS, analytical engines, evidence, decisions and implementation. It is not a single monolithic hazard model.

## System-of-systems lifecycle
1. Governance and requirements: decision charter, users, spatial boundary, time horizon, performance measures and acceptance criteria.
2. Data acquisition and stewardship: hazard observations/models, satellite products, terrain, land cover, population, buildings, infrastructure, ecosystems and socioeconomic indicators.
3. Geospatial processing: CRS harmonisation, topology, resampling, overlays, spatial joins, exposure aggregation and uncertainty propagation.
4. Risk analytics: hazard frequency/intensity, exposure, vulnerability/fragility, direct/indirect consequences, loss-exceedance curves and annualised loss.
5. Multi-hazard interactions: independent, concurrent/compound, triggered/cascading and sequential relationships. Encode causal mechanisms and conditional dependencies; correlation alone is not causation.
6. Resilience and foresight: service dependencies, robustness, redundancy, resourcefulness, rapidity, recovery trajectories and climate/socioeconomic scenarios.
7. Decision analysis: MCDA/MCDM, multi-objective optimisation, outranking, Pareto screening, stakeholder preferences and sensitivity.
8. Implementation: portfolio selection, budget constraints, work breakdown, precedence, procurement, owners, milestones and benefits realisation.
9. Monitoring and adaptation: indicators, residual risk, threshold triggers, model drift, evaluation and revision.

## Engine boundaries
- RiskChanges: spatial risk assessment and risk-reduction planning reference. Record exact release, data schema and method.
- CLIMADA: probabilistic hazard-event, exposure, impact-function and adaptation analysis. Retain event-set and model versions.
- InaSAFE: scenario impact assessment using compatible hazard, exposure and impact-function layers; not automatically probabilistic annual risk.
- Sahana Eden: incident, facility, shelter, logistics and response information management; operational system, not hazard-risk engine.
- Rtx / reliability methods: use for component/system reliability only after precise product, equations, licence and executable API are confirmed.
- PINNs/data assimilation: state estimation or forecasting only where governing equations, boundary conditions, sensor quality and uncertainty are defensible.

## Canonical records
Dataset fields: dataset_id, title, publisher, source_uri, licence, acquired_at, valid_time_start/end, spatial_reference, units, resolution, coverage, processing_history, quality_flags, uncertainty, checksum, version.
Model run fields: run_id, study_id, engine, engine_version, model_version, input_dataset_ids, parameter_set, random_seed, run_timestamp, spatial_domain, temporal_domain, output_artifacts, validation_status, limitations.
Decision fields: decision_id, alternatives, criteria, weights_or_preference_model, normalisation, constraints, scenario, sensitivity_results, approver, decision_date, residual_risk.

## Risk formulation
For event set i, EAL = sum(lambda_i * E[L_i | event_i]) when lambda_i are annual occurrence rates and event contributions are consistently defined. For mutually exclusive annual event classes with annual probabilities p_i, a teaching calculation may use sum(p_i L_i). Do not mix annual probability and annual frequency without conversion. For loss-exceedance curves, integrate loss over exceedance probability with justified boundary/tail assumptions. Avoid double counting correlated, overlapping or dependent events.

A screening score H × E × V is not automatically probabilistic risk. Social, economic, political and governance conditions generally enter through exposure, vulnerability, capacity, consequence or decision context rather than being treated as physical hazards.

## Decision-analysis controls
Separate objectives from criteria; declare units, direction, normalisation and missing-data rules; document stakeholder weight elicitation; compare additive scores with outranking where non-compensability matters; report Pareto-efficient options; test rank stability across weights, scenarios, discount rates and model uncertainty.

## Assurance
Verification covers code, units, numerical stability, geometry validity, conservation where relevant, reproducibility and interface contracts. Validation compares with independent observations, benchmarks, holdouts, calibration, bias, MAE/RMSE, probabilistic reliability, uncertainty coverage and expert review as appropriate. Distinguish aleatory, epistemic, scenario and data-quality uncertainty.

## Static website boundary
GitHub Pages executes browser-local calculations and imports supported files. It does not host CLIMADA, RiskChanges, InaSAFE, Sahana Eden or an Rtx runtime. A live adapter requires a separately deployed service, authenticated API, agreed schema, network policy and end-to-end integration tests. Never embed API keys in the repository.
