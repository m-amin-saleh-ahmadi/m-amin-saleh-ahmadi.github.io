PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS studies (
  study_id TEXT PRIMARY KEY,
  name TEXT NOT NULL CHECK(length(name) BETWEEN 2 AND 250),
  description TEXT,
  crs TEXT NOT NULL DEFAULT 'EPSG:4326',
  start_date TEXT,
  end_date TEXT,
  scenario_horizon_years INTEGER NOT NULL DEFAULT 10 CHECK(scenario_horizon_years BETWEEN 1 AND 100),
  decision_owner TEXT,
  aoi_geojson TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK(end_date IS NULL OR start_date IS NULL OR end_date >= start_date)
);

CREATE INDEX IF NOT EXISTS idx_studies_created ON studies(created_at DESC);

CREATE TABLE IF NOT EXISTS datasets (
  dataset_id TEXT PRIMARY KEY,
  study_id TEXT NOT NULL REFERENCES studies(study_id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK(length(title) BETWEEN 2 AND 500),
  publisher TEXT,
  source_uri TEXT,
  licence TEXT,
  acquired_at TEXT,
  valid_time_start TEXT,
  valid_time_end TEXT,
  crs TEXT NOT NULL DEFAULT 'EPSG:4326',
  units TEXT,
  resolution TEXT,
  checksum TEXT,
  version TEXT NOT NULL DEFAULT '1',
  uncertainty_json TEXT NOT NULL DEFAULT '{}',
  metadata_json TEXT NOT NULL DEFAULT '{}',
  coverage_geojson TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_datasets_study ON datasets(study_id, created_at DESC);

CREATE TABLE IF NOT EXISTS hazard_scenarios (
  scenario_id TEXT PRIMARY KEY,
  study_id TEXT NOT NULL REFERENCES studies(study_id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  hazard_type TEXT NOT NULL,
  intensity_measure TEXT NOT NULL,
  probability_basis TEXT NOT NULL,
  annual_probability REAL CHECK(annual_probability BETWEEN 0 AND 1),
  annual_frequency REAL CHECK(annual_frequency >= 0),
  duration_hours REAL CHECK(duration_hours >= 0),
  pathway TEXT,
  parameters_json TEXT NOT NULL DEFAULT '{}',
  footprint_geojson TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK(annual_probability IS NOT NULL OR annual_frequency IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS idx_scenarios_study ON hazard_scenarios(study_id, hazard_type);

CREATE TABLE IF NOT EXISTS elements_at_risk (
  asset_id TEXT PRIMARY KEY,
  study_id TEXT NOT NULL REFERENCES studies(study_id) ON DELETE CASCADE,
  asset_type TEXT NOT NULL,
  name TEXT,
  geometry_geojson TEXT NOT NULL,
  occupancy REAL CHECK(occupancy >= 0),
  asset_value REAL CHECK(asset_value >= 0),
  currency TEXT,
  service_type TEXT,
  owner TEXT,
  attributes_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_assets_study ON elements_at_risk(study_id);

CREATE TABLE IF NOT EXISTS interventions (
  intervention_id TEXT PRIMARY KEY,
  study_id TEXT NOT NULL REFERENCES studies(study_id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  measure_type TEXT NOT NULL,
  description TEXT,
  geometry_geojson TEXT,
  capex REAL NOT NULL CHECK(capex >= 0),
  annual_opex REAL NOT NULL DEFAULT 0 CHECK(annual_opex >= 0),
  design_life_years INTEGER NOT NULL DEFAULT 30 CHECK(design_life_years BETWEEN 1 AND 150),
  expected_annual_benefit REAL CHECK(expected_annual_benefit >= 0),
  owner TEXT,
  dependencies_json TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'proposed',
  attributes_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_interventions_study ON interventions(study_id);

CREATE TABLE IF NOT EXISTS decisions (
  decision_id TEXT PRIMARY KEY,
  study_id TEXT NOT NULL REFERENCES studies(study_id) ON DELETE CASCADE,
  decision_gate TEXT NOT NULL,
  question TEXT NOT NULL,
  alternatives_json TEXT NOT NULL DEFAULT '[]',
  criteria_json TEXT NOT NULL DEFAULT '[]',
  weights_json TEXT NOT NULL DEFAULT '{}',
  scenario_set_json TEXT NOT NULL DEFAULT '[]',
  outcome TEXT NOT NULL DEFAULT 'pending',
  rationale TEXT,
  residual_risk TEXT,
  approver TEXT,
  approval_status TEXT NOT NULL DEFAULT 'not_approved',
  review_date TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS model_runs (
  model_run_id TEXT PRIMARY KEY,
  study_id TEXT NOT NULL REFERENCES studies(study_id) ON DELETE CASCADE,
  engine TEXT NOT NULL,
  engine_version TEXT,
  model_name TEXT NOT NULL,
  input_dataset_ids_json TEXT NOT NULL DEFAULT '[]',
  parameters_json TEXT NOT NULL DEFAULT '{}',
  random_seed INTEGER,
  output_manifest_json TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'registered',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS risk_results (
  risk_result_id TEXT PRIMARY KEY,
  study_id TEXT NOT NULL REFERENCES studies(study_id) ON DELETE CASCADE,
  scenario_id TEXT REFERENCES hazard_scenarios(scenario_id) ON DELETE SET NULL,
  asset_id TEXT REFERENCES elements_at_risk(asset_id) ON DELETE SET NULL,
  model_run_id TEXT REFERENCES model_runs(model_run_id) ON DELETE SET NULL,
  metric TEXT NOT NULL,
  value REAL NOT NULL,
  units TEXT NOT NULL,
  uncertainty_json TEXT NOT NULL DEFAULT '{}',
  attributes_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_risk_results_study ON risk_results(study_id, metric);

CREATE TABLE IF NOT EXISTS work_packages (
  work_package_id TEXT PRIMARY KEY,
  study_id TEXT NOT NULL REFERENCES studies(study_id) ON DELETE CASCADE,
  intervention_id TEXT REFERENCES interventions(intervention_id) ON DELETE SET NULL,
  wbs_code TEXT NOT NULL,
  name TEXT NOT NULL,
  duration_days INTEGER NOT NULL CHECK(duration_days > 0),
  predecessors_json TEXT NOT NULL DEFAULT '[]',
  owner TEXT,
  budget REAL CHECK(budget >= 0),
  planned_start TEXT,
  planned_finish TEXT,
  acceptance_criteria_json TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'not_started',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(study_id, wbs_code),
  CHECK(planned_finish IS NULL OR planned_start IS NULL OR planned_finish >= planned_start)
);

CREATE TABLE IF NOT EXISTS kpi_observations (
  observation_id TEXT PRIMARY KEY,
  study_id TEXT NOT NULL REFERENCES studies(study_id) ON DELETE CASCADE,
  kpi_code TEXT NOT NULL,
  observed_at TEXT NOT NULL,
  value REAL NOT NULL,
  units TEXT NOT NULL,
  baseline REAL,
  target REAL,
  source TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_kpi_study ON kpi_observations(study_id, kpi_code, observed_at DESC);


-- Additional structured registries for multidomain indicators and aggregate exposure.
CREATE TABLE IF NOT EXISTS domain_indicators (
  indicator_id TEXT PRIMARY KEY,
  study_id TEXT NOT NULL REFERENCES studies(study_id) ON DELETE CASCADE,
  domain TEXT NOT NULL CHECK(domain IN ('environmental','social','economic','political_governance','infrastructure')),
  indicator_code TEXT NOT NULL,
  indicator_name TEXT NOT NULL,
  value REAL NOT NULL,
  units TEXT NOT NULL,
  scale_min REAL,
  scale_max REAL,
  direction TEXT NOT NULL DEFAULT 'higher_is_worse',
  geometry_geojson TEXT,
  source_dataset_id TEXT REFERENCES datasets(dataset_id) ON DELETE SET NULL,
  uncertainty_json TEXT NOT NULL DEFAULT '{}',
  attributes_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_domain_indicators_study ON domain_indicators(study_id, domain);

CREATE TABLE IF NOT EXISTS exposure_summaries (
  exposure_summary_id TEXT PRIMARY KEY,
  study_id TEXT NOT NULL REFERENCES studies(study_id) ON DELETE CASCADE,
  asset_class TEXT NOT NULL,
  count_value REAL,
  value_amount REAL,
  value_units TEXT,
  population_value REAL,
  area_value REAL,
  area_units TEXT,
  source_dataset_id TEXT REFERENCES datasets(dataset_id) ON DELETE SET NULL,
  geometry_geojson TEXT,
  attributes_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_exposure_summaries_study ON exposure_summaries(study_id, asset_class);


-- Singular cognitive federation tables and canonical seed data.
-- M.A.S.A. singular cognitive fabric: persistent, typed and auditable federation stores.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS cognitive_nodes (
  node_id TEXT PRIMARY KEY,
  site_id TEXT NOT NULL,
  module_id TEXT,
  node_type TEXT NOT NULL,
  label TEXT NOT NULL,
  repository TEXT,
  canonical_url TEXT,
  parent_node_id TEXT REFERENCES cognitive_nodes(node_id) ON DELETE SET NULL,
  contract_version TEXT NOT NULL DEFAULT '1.0.0',
  status TEXT NOT NULL DEFAULT 'registered' CHECK(status IN ('registered','active','paused','retired')),
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_cognitive_nodes_site ON cognitive_nodes(site_id, status);

CREATE TABLE IF NOT EXISTS cognitive_edges (
  edge_id TEXT PRIMARY KEY,
  from_node_id TEXT NOT NULL REFERENCES cognitive_nodes(node_id) ON DELETE CASCADE,
  to_node_id TEXT NOT NULL REFERENCES cognitive_nodes(node_id) ON DELETE CASCADE,
  relation TEXT NOT NULL,
  data_class TEXT NOT NULL DEFAULT 'metadata-only',
  contract_version TEXT NOT NULL DEFAULT '1.0.0',
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(from_node_id,to_node_id,relation,data_class)
);
CREATE INDEX IF NOT EXISTS idx_cognitive_edges_from ON cognitive_edges(from_node_id,relation);
CREATE INDEX IF NOT EXISTS idx_cognitive_edges_to ON cognitive_edges(to_node_id,relation);

CREATE TABLE IF NOT EXISTS cognitive_events (
  event_id TEXT PRIMARY KEY,
  site_id TEXT NOT NULL,
  module_id TEXT,
  event_type TEXT NOT NULL,
  artifact_id TEXT,
  schema_version TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  provenance_json TEXT NOT NULL,
  validation_status TEXT NOT NULL DEFAULT 'pending' CHECK(validation_status IN ('pending','validated','rejected')),
  previous_hash TEXT NOT NULL,
  event_hash TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(site_id,module_id,event_type,artifact_id,event_hash)
);
CREATE INDEX IF NOT EXISTS idx_cognitive_events_site ON cognitive_events(site_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_cognitive_events_artifact ON cognitive_events(artifact_id,created_at DESC);

CREATE TABLE IF NOT EXISTS cognitive_models (
  model_id TEXT PRIMARY KEY,
  owner_site TEXT NOT NULL,
  domain TEXT NOT NULL,
  model_type TEXT NOT NULL,
  framework TEXT,
  version TEXT NOT NULL,
  lifecycle_status TEXT NOT NULL DEFAULT 'candidate' CHECK(lifecycle_status IN ('candidate','validated','approved','deprecated')),
  model_card_url TEXT,
  artifact_sha256 TEXT,
  metrics_json TEXT NOT NULL DEFAULT '{}',
  validation_json TEXT NOT NULL DEFAULT '{}',
  physics_constraints_json TEXT NOT NULL DEFAULT '{}',
  data_lineage_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_cognitive_models_owner ON cognitive_models(owner_site,lifecycle_status);

CREATE TABLE IF NOT EXISTS cognitive_feedback (
  feedback_id TEXT PRIMARY KEY,
  model_id TEXT NOT NULL REFERENCES cognitive_models(model_id) ON DELETE CASCADE,
  source_site TEXT NOT NULL,
  task_domain TEXT NOT NULL,
  metric_name TEXT NOT NULL,
  metric_value REAL NOT NULL,
  units TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK(verification_status IN ('pending','verified','rejected')),
  verifier TEXT,
  evidence_event_id TEXT REFERENCES cognitive_events(event_id) ON DELETE SET NULL,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_cognitive_feedback_model ON cognitive_feedback(model_id,verification_status,created_at DESC);

CREATE TABLE IF NOT EXISTS cognitive_audit_log (
  sequence INTEGER PRIMARY KEY AUTOINCREMENT,
  event_type TEXT NOT NULL,
  actor_site TEXT,
  artifact_id TEXT,
  payload_json TEXT NOT NULL,
  previous_hash TEXT NOT NULL,
  event_hash TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Seed canonical site and module identity; records are metadata only.
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('main','main','site','MAIN','m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io','https://m-amin-saleh-ahmadi.github.io/',NULL,'1.0.0','registered','{"role":"central-control-plane"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('rd','rd','site','RD','m-amin-saleh-ahmadi/R-D','https://m-amin-saleh-ahmadi.github.io/R-D/','main','1.0.0','registered','{"role":"research-geospatial-physical-modelling"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('risk','risk','site','RISK','m-amin-saleh-ahmadi/Risk','https://m-amin-saleh-ahmadi.github.io/Risk/','main','1.0.0','registered','{"role":"probabilistic-risk-decision-support"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('mhrp','mhrp','site','MHRP','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/','main','1.0.0','registered','{"role":"multi-hazard-resilience-planning"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('sde','sde','site','SDE','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/sde/','mhrp','1.0.0','registered','{"role":"structural-engineering-child-module"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('qc','qc','site','QC','m-amin-saleh-ahmadi/QC','https://m-amin-saleh-ahmadi.github.io/QC/','main','1.0.0','registered','{"role":"coatings-materials-inspection"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('cee','cee','site','CEE','m-amin-saleh-ahmadi/CEE','https://m-amin-saleh-ahmadi.github.io/CEE/','main','1.0.0','registered','{"role":"civil-engineering-exam-learning"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('fractal','fractal','site','FRACTAL','m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io','https://m-amin-saleh-ahmadi.github.io/Fractal/','main','1.0.0','registered','{"role":"recursive-systems-engineering"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('main:fractal-orchestration','main','fractal-orchestration','specialist-module','fractal-orchestration','m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io','https://m-amin-saleh-ahmadi.github.io/','main','1.0.0','registered','{"statistical":["anomaly_detection","bayesian_evidence_fusion","network_health_trends","uncertainty_tracking"],"physics":[],"learning_mode":"statistical-and-rule-based","profile_source":"data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('main:research-intelligence','main','research-intelligence','specialist-module','research-intelligence','m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io','https://m-amin-saleh-ahmadi.github.io/','main','1.0.0','registered','{"statistical":["classification","ranking","deduplication","temporal_trend_analysis"],"physics":[],"learning_mode":"statistical","profile_source":"data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('main:geospatial-data-hub','main','geospatial-data-hub','specialist-module','geospatial-data-hub','m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io','https://m-amin-saleh-ahmadi.github.io/','main','1.0.0','registered','{"statistical":["quality_scoring","outlier_detection","spatiotemporal_validation"],"physics":["shallow_water_2d"],"learning_mode":"statistical-with-domain-physics-routing","profile_source":"data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('main:systems-planning','main','systems-planning','specialist-module','systems-planning','m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io','https://m-amin-saleh-ahmadi.github.io/','main','1.0.0','registered','{"statistical":["forecasting","uncertainty_estimation"],"physics":[],"learning_mode":"statistical-plus-cp_sat_milp_mpc","profile_source":"data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('main:federation-observability','main','federation-observability','specialist-module','federation-observability','m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io','https://m-amin-saleh-ahmadi.github.io/','main','1.0.0','registered','{"statistical":["drift_detection","ewma","calibration_monitoring"],"physics":[],"learning_mode":"statistical","profile_source":"data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('rd:hydrology-flood','rd','hydrology-flood','specialist-module','hydrology-flood','m-amin-saleh-ahmadi/R-D','https://m-amin-saleh-ahmadi.github.io/R-D/','rd','1.0.0','registered','{"statistical":["time_series_forecasting","uncertainty_estimation","residual_diagnostics"],"physics":["shallow_water_2d"],"learning_mode":"hybrid-pinn","profile_source":"https://m-amin-saleh-ahmadi.github.io/R-D/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('rd:geospatial-earth-observation','rd','geospatial-earth-observation','specialist-module','geospatial-earth-observation','m-amin-saleh-ahmadi/R-D','https://m-amin-saleh-ahmadi.github.io/R-D/','rd','1.0.0','registered','{"statistical":["regression","classification","change_detection","spatiotemporal_anomaly"],"physics":[],"learning_mode":"statistical","profile_source":"https://m-amin-saleh-ahmadi.github.io/R-D/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('rd:site-investigation','rd','site-investigation','specialist-module','site-investigation','m-amin-saleh-ahmadi/R-D','https://m-amin-saleh-ahmadi.github.io/R-D/','rd','1.0.0','registered','{"statistical":["regression","uncertainty_propagation","spatial_interpolation"],"physics":["terzaghi_consolidation_1d","darcy_seepage_2d"],"learning_mode":"statistical-until-constitutive-data-and-boundary-conditions","profile_source":"https://m-amin-saleh-ahmadi.github.io/R-D/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('rd:structural-material-response','rd','structural-material-response','specialist-module','structural-material-response','m-amin-saleh-ahmadi/R-D','https://m-amin-saleh-ahmadi.github.io/R-D/','rd','1.0.0','registered','{"statistical":["parameter_estimation","residual_diagnostics"],"physics":["elasticity_1d","heat_diffusion_1d","wave_equation_1d"],"learning_mode":"hybrid-pinn","profile_source":"https://m-amin-saleh-ahmadi.github.io/R-D/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('rd:research-reproducibility','rd','research-reproducibility','specialist-module','research-reproducibility','m-amin-saleh-ahmadi/R-D','https://m-amin-saleh-ahmadi.github.io/R-D/','rd','1.0.0','registered','{"statistical":["calibration","outlier_detection","data_quality"],"physics":[],"learning_mode":"statistical","profile_source":"https://m-amin-saleh-ahmadi.github.io/R-D/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('risk:hazard-frequency','risk','hazard-frequency','specialist-module','hazard-frequency','m-amin-saleh-ahmadi/Risk','https://m-amin-saleh-ahmadi.github.io/Risk/','risk','1.0.0','registered','{"statistical":["poisson_models","bayesian_rate_estimation","time_series_forecasting"],"physics":["shallow_water_2d"],"learning_mode":"statistical-with-hazard-physics","profile_source":"https://m-amin-saleh-ahmadi.github.io/Risk/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('risk:fragility-vulnerability','risk','fragility-vulnerability','specialist-module','fragility-vulnerability','m-amin-saleh-ahmadi/Risk','https://m-amin-saleh-ahmadi.github.io/Risk/','risk','1.0.0','registered','{"statistical":["logistic_regression","lognormal_fragility","calibration","conformal_intervals"],"physics":["elasticity_1d","wave_equation_1d"],"learning_mode":"hybrid-when-structural-observations-exist","profile_source":"https://m-amin-saleh-ahmadi.github.io/Risk/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('risk:loss-and-uncertainty','risk','loss-and-uncertainty','specialist-module','loss-and-uncertainty','m-amin-saleh-ahmadi/Risk','https://m-amin-saleh-ahmadi.github.io/Risk/','risk','1.0.0','registered','{"statistical":["ridge_regression","gaussian_nll","bootstrap","sensitivity_analysis"],"physics":[],"learning_mode":"statistical","profile_source":"https://m-amin-saleh-ahmadi.github.io/Risk/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('risk:cascading-risk','risk','cascading-risk','specialist-module','cascading-risk','m-amin-saleh-ahmadi/Risk','https://m-amin-saleh-ahmadi.github.io/Risk/','risk','1.0.0','registered','{"statistical":["network_risk","conditional_probability","scenario_analysis"],"physics":[],"learning_mode":"statistical-and-causal","profile_source":"https://m-amin-saleh-ahmadi.github.io/Risk/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('risk:mitigation-decision','risk','mitigation-decision','specialist-module','mitigation-decision','m-amin-saleh-ahmadi/Risk','https://m-amin-saleh-ahmadi.github.io/Risk/','risk','1.0.0','registered','{"statistical":["robust_ranking","uncertainty_analysis","sensitivity_analysis"],"physics":[],"learning_mode":"statistical-and-optimization","profile_source":"https://m-amin-saleh-ahmadi.github.io/Risk/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('mhrp:multi-hazard-synthesis','mhrp','multi-hazard-synthesis','specialist-module','multi-hazard-synthesis','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/','mhrp','1.0.0','registered','{"statistical":["bayesian_evidence_fusion","dependence_analysis","scenario_ensembles"],"physics":["shallow_water_2d","elasticity_1d","heat_diffusion_1d","terzaghi_consolidation_1d","darcy_seepage_2d","wave_equation_1d"],"learning_mode":"hybrid-through-domain-plugins","profile_source":"https://m-amin-saleh-ahmadi.github.io/MHRP/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('mhrp:resilience-pathways','mhrp','resilience-pathways','specialist-module','resilience-pathways','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/','mhrp','1.0.0','registered','{"statistical":["composite_index_calibration","uncertainty_analysis","temporal_trends"],"physics":[],"learning_mode":"statistical","profile_source":"https://m-amin-saleh-ahmadi.github.io/MHRP/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('mhrp:recovery-and-resource','mhrp','recovery-and-resource','specialist-module','recovery-and-resource','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/','mhrp','1.0.0','registered','{"statistical":["demand_forecasting","recovery_curve_estimation"],"physics":[],"learning_mode":"statistical-plus-optimization","profile_source":"https://m-amin-saleh-ahmadi.github.io/MHRP/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('mhrp:knowledge-intelligence','mhrp','knowledge-intelligence','specialist-module','knowledge-intelligence','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/','mhrp','1.0.0','registered','{"statistical":["classification","ranking","deduplication","topic_trends"],"physics":[],"learning_mode":"statistical","profile_source":"https://m-amin-saleh-ahmadi.github.io/MHRP/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('mhrp:structural-resilience-and-recovery','mhrp','structural-resilience-and-recovery','specialist-module','structural-resilience-and-recovery','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/','mhrp','1.0.0','registered','{"statistical":["lognormal_fragility_screening","dependence_analysis","scenario_ensembles","uncertainty_analysis","recovery_curve_estimation","robust_multi_criteria_ranking"],"physics":["elasticity_1d","euler_bernoulli_beam_1d","shallow_water_2d","darcy_seepage_2d","terzaghi_consolidation_1d","wave_equation_1d"],"learning_mode":"physics-informed-evidence-fusion-with-explicit-proxy-governance","profile_source":"https://m-amin-saleh-ahmadi.github.io/MHRP/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('mhrp:probabilistic-futures-and-decisions','mhrp','probabilistic-futures-and-decisions','specialist-module','probabilistic-futures-and-decisions','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/','mhrp','1.0.0','registered','{"statistical":["bayesian_evidence_fusion","scenario_ensembles","uncertainty_analysis","robust_multi_criteria_ranking","ranking","riskchanges_aal_transfer","spatial_exposure_fraction","monte_carlo_uncertainty_propagation","scenario_conditional_avoided_loss"],"physics":[],"learning_mode":"riskchanges-evidence-fusion-with-probabilistic-scenario-foresight-and-transparent-multi-criteria-decision-support","profile_source":"https://m-amin-saleh-ahmadi.github.io/MHRP/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('sde:structural-system-selection','sde','structural-system-selection','specialist-module','structural-system-selection','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/sde/','sde','1.0.0','registered','{"statistical":["ranking","robust_ranking","sensitivity_analysis","descriptive_statistics"],"physics":[],"learning_mode":"deterministic-MCDA-and-statistical-diagnostics","profile_source":"https://m-amin-saleh-ahmadi.github.io/MHRP/sde/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('sde:performance-response','sde','performance-response','specialist-module','performance-response','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/sde/','sde','1.0.0','registered','{"statistical":["uncertainty_analysis","reliability_analysis","residual_diagnostics","sensitivity_analysis"],"physics":["elasticity_1d","euler_bernoulli_beam_1d","wave_equation_1d"],"learning_mode":"physics-plugin-routing-with-verification-gates","profile_source":"https://m-amin-saleh-ahmadi.github.io/MHRP/sde/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('sde:industrial-durability','sde','industrial-durability','specialist-module','industrial-durability','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/sde/','sde','1.0.0','registered','{"statistical":["process_capability","control_charts","change_detection","descriptive_statistics"],"physics":["heat_diffusion_1d","fick_diffusion_1d","arrhenius_cure_kinetics"],"learning_mode":"physics-informed-materials-analysis-routing","profile_source":"https://m-amin-saleh-ahmadi.github.io/MHRP/sde/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('sde:geotechnical-interaction','sde','geotechnical-interaction','specialist-module','geotechnical-interaction','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/sde/','sde','1.0.0','registered','{"statistical":["uncertainty_estimation","sensitivity_analysis","reliability_analysis"],"physics":["terzaghi_consolidation_1d","darcy_seepage_2d"],"learning_mode":"geotechnical-physics-plugin-routing","profile_source":"https://m-amin-saleh-ahmadi.github.io/MHRP/sde/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('sde:asset-lifecycle-monitoring','sde','asset-lifecycle-monitoring','specialist-module','asset-lifecycle-monitoring','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/sde/','sde','1.0.0','registered','{"statistical":["ewma","anomaly_detection","forecasting","calibration_monitoring"],"physics":["wave_equation_1d","heat_diffusion_1d"],"learning_mode":"statistical-monitoring-with-physics-informed-diagnostics","profile_source":"https://m-amin-saleh-ahmadi.github.io/MHRP/sde/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('sde:multi-hazard-structural-design','sde','multi-hazard-structural-design','specialist-module','multi-hazard-structural-design','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/sde/','sde','1.0.0','registered','{"statistical":["uncertainty_analysis","sensitivity_analysis","reliability_analysis","scenario_analysis","robust_ranking"],"physics":["elasticity_1d","euler_bernoulli_beam_1d","wave_equation_1d","shallow_water_2d","darcy_seepage_2d","terzaghi_consolidation_1d"],"learning_mode":"physics-informed-model-routing-with-site-data-provenance-and-independent-verification","profile_source":"https://m-amin-saleh-ahmadi.github.io/MHRP/sde/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('qc:coating-inspection','qc','coating-inspection','specialist-module','coating-inspection','m-amin-saleh-ahmadi/QC','https://m-amin-saleh-ahmadi.github.io/QC/','qc','1.0.0','registered','{"statistical":["descriptive_statistics","process_capability","outlier_detection","control_charts"],"physics":[],"learning_mode":"statistical","profile_source":"https://m-amin-saleh-ahmadi.github.io/QC/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('qc:corrosion-diffusion','qc','corrosion-diffusion','specialist-module','corrosion-diffusion','m-amin-saleh-ahmadi/QC','https://m-amin-saleh-ahmadi.github.io/QC/','qc','1.0.0','registered','{"statistical":["parameter_estimation","uncertainty_estimation"],"physics":["fick_diffusion_1d"],"learning_mode":"hybrid-pinn","profile_source":"https://m-amin-saleh-ahmadi.github.io/QC/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('qc:thermal-cure','qc','thermal-cure','specialist-module','thermal-cure','m-amin-saleh-ahmadi/QC','https://m-amin-saleh-ahmadi.github.io/QC/','qc','1.0.0','registered','{"statistical":["regression","time_series_forecasting"],"physics":["heat_diffusion_1d","arrhenius_cure_kinetics"],"learning_mode":"hybrid-pinn","profile_source":"https://m-amin-saleh-ahmadi.github.io/QC/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('qc:material-and-structural-response','qc','material-and-structural-response','specialist-module','material-and-structural-response','m-amin-saleh-ahmadi/QC','https://m-amin-saleh-ahmadi.github.io/QC/','qc','1.0.0','registered','{"statistical":["regression","uncertainty_propagation"],"physics":["elasticity_1d"],"learning_mode":"hybrid-pinn","profile_source":"https://m-amin-saleh-ahmadi.github.io/QC/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('qc:abrasive-and-coating-selection','qc','abrasive-and-coating-selection','specialist-module','abrasive-and-coating-selection','m-amin-saleh-ahmadi/QC','https://m-amin-saleh-ahmadi.github.io/QC/','qc','1.0.0','registered','{"statistical":["robust_ranking","sensitivity_analysis"],"physics":[],"learning_mode":"statistical-and-mcda","profile_source":"https://m-amin-saleh-ahmadi.github.io/QC/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('cee:adaptive-exam','cee','adaptive-exam','specialist-module','adaptive-exam','m-amin-saleh-ahmadi/CEE','https://m-amin-saleh-ahmadi.github.io/CEE/','cee','1.0.0','registered','{"statistical":["item_difficulty","item_discrimination","response_time_analysis","knowledge_mastery_estimation"],"physics":[],"learning_mode":"statistical","profile_source":"https://m-amin-saleh-ahmadi.github.io/CEE/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('cee:structural-analysis','cee','structural-analysis','specialist-module','structural-analysis','m-amin-saleh-ahmadi/CEE','https://m-amin-saleh-ahmadi.github.io/CEE/','cee','1.0.0','registered','{"statistical":["parameter_estimation","regression","uncertainty_analysis"],"physics":["elasticity_1d","euler_bernoulli_beam_1d","wave_equation_1d"],"learning_mode":"hybrid-pinn-for-validated-physical-problems","profile_source":"https://m-amin-saleh-ahmadi.github.io/CEE/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('cee:hydraulics','cee','hydraulics','specialist-module','hydraulics','m-amin-saleh-ahmadi/CEE','https://m-amin-saleh-ahmadi.github.io/CEE/','cee','1.0.0','registered','{"statistical":["parameter_estimation","uncertainty_analysis"],"physics":["shallow_water_2d"],"learning_mode":"hybrid-pinn-when-data-and-boundaries-exist","profile_source":"https://m-amin-saleh-ahmadi.github.io/CEE/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('cee:geotechnical','cee','geotechnical','specialist-module','geotechnical','m-amin-saleh-ahmadi/CEE','https://m-amin-saleh-ahmadi.github.io/CEE/','cee','1.0.0','registered','{"statistical":["regression","reliability_analysis"],"physics":["terzaghi_consolidation_1d","darcy_seepage_2d"],"learning_mode":"statistical-until-constitutive-model-and-soil-data-are-specified","profile_source":"https://m-amin-saleh-ahmadi.github.io/CEE/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('cee:construction-execution','cee','construction-execution','specialist-module','construction-execution','m-amin-saleh-ahmadi/CEE','https://m-amin-saleh-ahmadi.github.io/CEE/','cee','1.0.0','registered','{"statistical":["process_control","forecasting","anomaly_detection"],"physics":[],"learning_mode":"statistical","profile_source":"https://m-amin-saleh-ahmadi.github.io/CEE/data/learning-profile.json"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('fractal:recursive-decomposition','fractal','recursive-decomposition','specialist-module','recursive-decomposition','m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io','https://m-amin-saleh-ahmadi.github.io/Fractal/','fractal','1.0.0','registered','{"statistical":["systems_decomposition","dependency_graph"],"physics":[],"learning_mode":"fractal-systems-engineering","profile_source":"docs/FRACTAL_FEDERATION_ARCHITECTURE.md"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('fractal:dependency-scheduling','fractal','dependency-scheduling','specialist-module','dependency-scheduling','m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io','https://m-amin-saleh-ahmadi.github.io/Fractal/','fractal','1.0.0','registered','{"statistical":["critical_path","resource_constrained_scheduling"],"physics":[],"learning_mode":"operations-research","profile_source":"docs/FRACTAL_FEDERATION_ARCHITECTURE.md"}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:owns:main:rd','main','rd','owns-child','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:owns:main:risk','main','risk','owns-child','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:owns:main:mhrp','main','mhrp','owns-child','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:owns:mhrp:sde','mhrp','sde','owns-child','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:owns:main:qc','main','qc','owns-child','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:owns:main:cee','main','cee','owns-child','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:owns:main:fractal','main','fractal','owns-child','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:main:fractal-orchestration:main:federation-observability','main:fractal-orchestration','main:federation-observability','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:rd:hydrology-flood:mhrp:multi-hazard-synthesis','rd:hydrology-flood','mhrp:multi-hazard-synthesis','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:rd:geospatial-earth-observation:mhrp:multi-hazard-synthesis','rd:geospatial-earth-observation','mhrp:multi-hazard-synthesis','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:risk:hazard-frequency:risk:loss-and-uncertainty','risk:hazard-frequency','risk:loss-and-uncertainty','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:risk:fragility-vulnerability:risk:loss-and-uncertainty','risk:fragility-vulnerability','risk:loss-and-uncertainty','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:risk:loss-and-uncertainty:mhrp:probabilistic-futures-and-decisions','risk:loss-and-uncertainty','mhrp:probabilistic-futures-and-decisions','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:risk:cascading-risk:mhrp:multi-hazard-synthesis','risk:cascading-risk','mhrp:multi-hazard-synthesis','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:mhrp:multi-hazard-synthesis:mhrp:resilience-pathways','mhrp:multi-hazard-synthesis','mhrp:resilience-pathways','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:qc:corrosion-diffusion:risk:loss-and-uncertainty','qc:corrosion-diffusion','risk:loss-and-uncertainty','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:qc:coating-inspection:risk:loss-and-uncertainty','qc:coating-inspection','risk:loss-and-uncertainty','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:fractal:recursive-decomposition:main:fractal-orchestration','fractal:recursive-decomposition','main:fractal-orchestration','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:mhrp:structural-resilience-and-recovery:sde:performance-response','mhrp:structural-resilience-and-recovery','sde:performance-response','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:transfer:rd:mhrp:validated-hazard-evidence','rd','mhrp','validated-hazard-evidence','derived-results-only','1.0.0','{"requirements":["provenance","units","crs-or-explicit-null","uncertainty","validation_status"]}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:transfer:risk:mhrp:probabilistic-risk-and-loss','risk','mhrp','probabilistic-risk-and-loss','derived-results-only','1.0.0','{"requirements":["scenario_id","probability_basis","units","uncertainty","validation_status"]}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:transfer:mhrp:sde:structural-risk-and-performance-brief','mhrp','sde','structural-risk-and-performance-brief','project-scoped-authorized','1.0.0','{"requirements":["asset_id","hazard_context","performance_objectives","approval_status"]}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:transfer:sde:mhrp:verified-structural-option-and-residual-risk','sde','mhrp','verified-structural-option-and-residual-risk','project-scoped-authorized','1.0.0','{"requirements":["model_version","load_cases","units","verification_status","limitations"]}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:transfer:qc:risk:industrial-asset-integrity-indicators','qc','risk','industrial-asset-integrity-indicators','aggregated-deidentified-only','1.0.0','{"requirements":["inspection_method","units","calibration_status","sampling_scope","validation_status"]}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:transfer:qc:cee:generic-coatings-methodology','qc','cee','generic-coatings-methodology','public-generic-methods-only','1.0.0','{"requirements":["public_source","method_version","no-project-identifiers"]}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:transfer:cee:sde:educational-structural-method-reference','cee','sde','educational-structural-method-reference','public-educational-methods-only','1.0.0','{"requirements":["source_reference","edition","jurisdiction","not-project-design-approval"]}');
