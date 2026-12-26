-- Enable required PostgreSQL extensions before creating spatial tables.
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

SET search_path = public, extensions;
CREATE TABLE IF NOT EXISTS studies (
 study_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 name varchar(250) NOT NULL,
 description text,
 crs varchar(64) NOT NULL DEFAULT 'EPSG:4326',
 start_date date,
 end_date date,
 scenario_horizon_years integer NOT NULL DEFAULT 10 CHECK (scenario_horizon_years BETWEEN 1 AND 100),
 decision_owner varchar(250),
 aoi_geojson jsonb,
 aoi_geom geometry(Geometry,4326),
 metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 CHECK (end_date IS NULL OR start_date IS NULL OR end_date >= start_date),
 CHECK (aoi_geom IS NULL OR ST_IsValid(aoi_geom))
);
CREATE INDEX IF NOT EXISTS studies_aoi_geom_idx ON studies USING GIST(aoi_geom);
CREATE TABLE IF NOT EXISTS datasets (
 dataset_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 study_id uuid NOT NULL REFERENCES studies(study_id) ON DELETE CASCADE,
 title varchar(500) NOT NULL,
 publisher varchar(250), source_uri text, licence text,
 acquired_at timestamptz, valid_time_start timestamptz, valid_time_end timestamptz,
 crs varchar(64) NOT NULL DEFAULT 'EPSG:4326', units varchar(100), resolution varchar(100),
 checksum varchar(128), version varchar(100) NOT NULL DEFAULT '1',
 uncertainty jsonb NOT NULL DEFAULT '{}'::jsonb, metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
 coverage_geojson jsonb, coverage_geom geometry(Geometry,4326), created_at timestamptz NOT NULL DEFAULT now(),
 CHECK (valid_time_end IS NULL OR valid_time_start IS NULL OR valid_time_end >= valid_time_start),
 CHECK (coverage_geom IS NULL OR ST_IsValid(coverage_geom))
);
CREATE INDEX IF NOT EXISTS datasets_study_idx ON datasets(study_id, created_at DESC);
CREATE INDEX IF NOT EXISTS datasets_coverage_geom_idx ON datasets USING GIST(coverage_geom);
CREATE TABLE IF NOT EXISTS hazard_scenarios (
 scenario_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 study_id uuid NOT NULL REFERENCES studies(study_id) ON DELETE CASCADE,
 name varchar(250) NOT NULL, hazard_type varchar(100) NOT NULL,
 intensity_measure varchar(100) NOT NULL, probability_basis varchar(100) NOT NULL,
 annual_probability double precision CHECK (annual_probability BETWEEN 0 AND 1),
 annual_frequency double precision CHECK (annual_frequency >= 0),
 duration_hours double precision CHECK (duration_hours >= 0),
 pathway varchar(100), parameters jsonb NOT NULL DEFAULT '{}'::jsonb,
 source_dataset_ids uuid[] NOT NULL DEFAULT '{}', footprint_geojson jsonb, footprint_geom geometry(Geometry,4326), created_at timestamptz NOT NULL DEFAULT now(),
 CHECK (annual_probability IS NOT NULL OR annual_frequency IS NOT NULL),
 CHECK (footprint_geom IS NULL OR ST_IsValid(footprint_geom))
);
CREATE INDEX IF NOT EXISTS hazard_scenarios_study_idx ON hazard_scenarios(study_id, hazard_type);
CREATE INDEX IF NOT EXISTS hazard_scenarios_footprint_idx ON hazard_scenarios USING GIST(footprint_geom);
CREATE TABLE IF NOT EXISTS elements_at_risk (
 asset_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 study_id uuid NOT NULL REFERENCES studies(study_id) ON DELETE CASCADE,
 asset_type varchar(100) NOT NULL, name varchar(250),
 geom geometry(Geometry,4326) NOT NULL,
 occupancy double precision CHECK (occupancy >= 0),
 asset_value double precision CHECK (asset_value >= 0),
 currency varchar(12), service_type varchar(120), owner varchar(250),
 attributes jsonb NOT NULL DEFAULT '{}'::jsonb, created_at timestamptz NOT NULL DEFAULT now(),
 CHECK (ST_IsValid(geom))
);
CREATE INDEX IF NOT EXISTS elements_at_risk_study_idx ON elements_at_risk(study_id);
CREATE INDEX IF NOT EXISTS elements_at_risk_geom_idx ON elements_at_risk USING GIST(geom);
CREATE TABLE IF NOT EXISTS interventions (
 intervention_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 study_id uuid NOT NULL REFERENCES studies(study_id) ON DELETE CASCADE,
 name varchar(250) NOT NULL, measure_type varchar(120) NOT NULL, description text,
 geom geometry(Geometry,4326),
 capex numeric(20,2) NOT NULL CHECK (capex >= 0),
 annual_opex numeric(20,2) NOT NULL DEFAULT 0 CHECK (annual_opex >= 0),
 design_life_years integer NOT NULL DEFAULT 30 CHECK (design_life_years BETWEEN 1 AND 150),
 expected_annual_benefit numeric(20,2) CHECK (expected_annual_benefit >= 0),
 owner varchar(250), dependencies jsonb NOT NULL DEFAULT '[]'::jsonb,
 status varchar(40) NOT NULL DEFAULT 'proposed',
 attributes jsonb NOT NULL DEFAULT '{}'::jsonb, created_at timestamptz NOT NULL DEFAULT now(),
 CHECK (geom IS NULL OR ST_IsValid(geom))
);
CREATE INDEX IF NOT EXISTS interventions_study_idx ON interventions(study_id);
CREATE INDEX IF NOT EXISTS interventions_geom_idx ON interventions USING GIST(geom);
CREATE TABLE IF NOT EXISTS vulnerability_functions (
 vulnerability_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 study_id uuid NOT NULL REFERENCES studies(study_id) ON DELETE CASCADE,
 hazard_type varchar(100) NOT NULL, hazard_subtype varchar(100) NOT NULL,
 intensity_measure varchar(100) NOT NULL, intensity_unit varchar(80) NOT NULL,
 asset_type varchar(100) NOT NULL, region varchar(120) NOT NULL DEFAULT 'global',
 curve jsonb NOT NULL, source_citation text NOT NULL,
 calibration_domain jsonb NOT NULL DEFAULT '{}'::jsonb,
 version varchar(100) NOT NULL DEFAULT '1',
 validation_status varchar(40) NOT NULL DEFAULT 'unvalidated',
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(study_id,hazard_type,hazard_subtype,intensity_measure,intensity_unit,asset_type,region,version)
);
CREATE INDEX IF NOT EXISTS vulnerability_functions_study_idx ON vulnerability_functions(study_id, hazard_type, asset_type);
CREATE TABLE IF NOT EXISTS decisions (
 decision_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 study_id uuid NOT NULL REFERENCES studies(study_id) ON DELETE CASCADE,
 decision_gate varchar(120) NOT NULL, question text NOT NULL,
 alternatives jsonb NOT NULL DEFAULT '[]'::jsonb,
 criteria jsonb NOT NULL DEFAULT '[]'::jsonb,
 weights jsonb NOT NULL DEFAULT '{}'::jsonb,
 scenario_set jsonb NOT NULL DEFAULT '[]'::jsonb,
 outcome varchar(80) NOT NULL DEFAULT 'pending',
 rationale text, residual_risk text, approver varchar(250),
 approval_status varchar(40) NOT NULL DEFAULT 'not_approved',
 review_date date, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS decisions_study_idx ON decisions(study_id, created_at DESC);
CREATE TABLE IF NOT EXISTS model_runs (
 model_run_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 study_id uuid NOT NULL REFERENCES studies(study_id) ON DELETE CASCADE,
 engine varchar(120) NOT NULL, engine_version varchar(100), model_name varchar(250) NOT NULL,
 input_dataset_ids uuid[] NOT NULL DEFAULT '{}', parameters jsonb NOT NULL DEFAULT '{}'::jsonb,
 random_seed bigint, output_manifest jsonb NOT NULL DEFAULT '{}'::jsonb,
 status varchar(40) NOT NULL DEFAULT 'registered', created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS model_runs_study_idx ON model_runs(study_id, created_at DESC);
CREATE TABLE IF NOT EXISTS risk_results (
 risk_result_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 study_id uuid NOT NULL REFERENCES studies(study_id) ON DELETE CASCADE,
 scenario_id uuid REFERENCES hazard_scenarios(scenario_id) ON DELETE SET NULL,
 asset_id uuid REFERENCES elements_at_risk(asset_id) ON DELETE SET NULL,
 model_run_id uuid REFERENCES model_runs(model_run_id) ON DELETE SET NULL,
 metric varchar(120) NOT NULL, value double precision NOT NULL,
 units varchar(100) NOT NULL, uncertainty jsonb NOT NULL DEFAULT '{}'::jsonb,
 attributes jsonb NOT NULL DEFAULT '{}'::jsonb, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS risk_results_study_idx ON risk_results(study_id, metric);
CREATE TABLE IF NOT EXISTS work_packages (
 work_package_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 study_id uuid NOT NULL REFERENCES studies(study_id) ON DELETE CASCADE,
 intervention_id uuid REFERENCES interventions(intervention_id) ON DELETE SET NULL,
 wbs_code varchar(80) NOT NULL, name varchar(250) NOT NULL,
 duration_days integer NOT NULL CHECK (duration_days > 0),
 predecessors jsonb NOT NULL DEFAULT '[]'::jsonb, owner varchar(250),
 budget numeric(20,2) CHECK (budget >= 0), planned_start date, planned_finish date,
 acceptance_criteria jsonb NOT NULL DEFAULT '[]'::jsonb,
 status varchar(40) NOT NULL DEFAULT 'not_started', created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(study_id, wbs_code),
 CHECK (planned_finish IS NULL OR planned_start IS NULL OR planned_finish >= planned_start)
);
CREATE INDEX IF NOT EXISTS work_packages_study_idx ON work_packages(study_id);
CREATE TABLE IF NOT EXISTS kpi_observations (
 observation_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 study_id uuid NOT NULL REFERENCES studies(study_id) ON DELETE CASCADE,
 kpi_code varchar(120) NOT NULL, observed_at timestamptz NOT NULL,
 value double precision NOT NULL, units varchar(100) NOT NULL,
 baseline double precision, target double precision, source text, notes text,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS kpi_observations_study_idx ON kpi_observations(study_id, kpi_code, observed_at DESC);
