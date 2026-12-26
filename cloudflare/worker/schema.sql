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
