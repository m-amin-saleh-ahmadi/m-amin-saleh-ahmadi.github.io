import os, secrets, json
from typing import Any
from uuid import UUID
import psycopg
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb
from fastapi import APIRouter, HTTPException, Header, Depends
from pydantic import BaseModel, Field

router = APIRouter(prefix="/db", tags=["Persistent geospatial study database"])

def require_db_key(x_api_key: str | None = Header(default=None)):
    expected = os.getenv("DATABASE_WRITE_API_KEY")
    if not expected:
        raise HTTPException(503, "Database API access is disabled until DATABASE_WRITE_API_KEY is configured in the service environment.")
    if not x_api_key or not secrets.compare_digest(x_api_key, expected):
        raise HTTPException(401, "A valid X-API-Key header is required for database access.")
    return True

def connect():
    dsn = os.getenv("DATABASE_URL")
    if not dsn:
        raise HTTPException(503, "Persistent database is not configured. Set DATABASE_URL in the service environment after provisioning a dedicated PostGIS database.")
    try:
        return psycopg.connect(dsn, connect_timeout=5, row_factory=dict_row)
    except Exception as exc:
        raise HTTPException(503, "Database connection failed. Check DATABASE_URL, network access and database status.") from exc

def jsonb(value: Any):
    return Jsonb(value) if value is not None else None

def geometry_text(value: dict | None):
    if value is None:
        return None
    if not isinstance(value, dict):
        raise HTTPException(422, "Geometry must be a GeoJSON object.")
    if value.get("type") == "Feature":
        value = value.get("geometry")
    allowed = {"Point","MultiPoint","LineString","MultiLineString","Polygon","MultiPolygon","GeometryCollection"}
    if not isinstance(value, dict) or value.get("type") not in allowed:
        raise HTTPException(422, "Supply one GeoJSON geometry or Feature; split FeatureCollections into individual records.")
    return json.dumps(value)

class StudyIn(BaseModel):
    name: str = Field(min_length=2, max_length=250)
    description: str | None = None
    crs: str = "EPSG:4326"
    start_date: str | None = None
    end_date: str | None = None
    scenario_horizon_years: int = Field(default=10, ge=1, le=100)
    decision_owner: str | None = None
    aoi_geojson: dict | None = None
    metadata: dict = Field(default_factory=dict)

class DatasetIn(BaseModel):
    study_id: UUID
    title: str = Field(min_length=2, max_length=500)
    publisher: str | None = None
    source_uri: str | None = None
    licence: str | None = None
    acquired_at: str | None = None
    valid_time_start: str | None = None
    valid_time_end: str | None = None
    crs: str = "EPSG:4326"
    units: str | None = None
    resolution: str | None = None
    checksum: str | None = None
    version: str = "1"
    uncertainty: dict = Field(default_factory=dict)
    metadata: dict = Field(default_factory=dict)
    coverage_geojson: dict | None = None

class ScenarioIn(BaseModel):
    study_id: UUID
    name: str = Field(min_length=2, max_length=250)
    hazard_type: str
    intensity_measure: str
    probability_basis: str
    annual_probability: float | None = Field(default=None, ge=0, le=1)
    annual_frequency: float | None = Field(default=None, ge=0)
    duration_hours: float | None = Field(default=None, ge=0)
    pathway: str | None = None
    parameters: dict = Field(default_factory=dict)
    source_dataset_ids: list[UUID] = Field(default_factory=list)

class AssetIn(BaseModel):
    study_id: UUID
    asset_type: str
    name: str | None = None
    geometry_geojson: dict
    occupancy: float | None = Field(default=None, ge=0)
    asset_value: float | None = Field(default=None, ge=0)
    currency: str | None = None
    service_type: str | None = None
    owner: str | None = None
    attributes: dict = Field(default_factory=dict)

class InterventionIn(BaseModel):
    study_id: UUID
    name: str = Field(min_length=2, max_length=250)
    measure_type: str
    description: str | None = None
    geometry_geojson: dict | None = None
    capex: float = Field(ge=0)
    annual_opex: float = Field(default=0, ge=0)
    design_life_years: int = Field(default=30, ge=1, le=150)
    expected_annual_benefit: float | None = Field(default=None, ge=0)
    owner: str | None = None
    dependencies: list[str] = Field(default_factory=list)
    status: str = "proposed"
    attributes: dict = Field(default_factory=dict)

class ModelRunIn(BaseModel):
    study_id: UUID
    engine: str
    engine_version: str | None = None
    model_name: str
    input_dataset_ids: list[UUID] = Field(default_factory=list)
    parameters: dict = Field(default_factory=dict)
    random_seed: int | None = None
    output_manifest: dict = Field(default_factory=dict)
    status: str = "registered"

class RiskResultIn(BaseModel):
    study_id: UUID
    scenario_id: UUID | None = None
    asset_id: UUID | None = None
    model_run_id: UUID | None = None
    metric: str
    value: float
    units: str
    uncertainty: dict = Field(default_factory=dict)
    attributes: dict = Field(default_factory=dict)

class WorkPackageIn(BaseModel):
    study_id: UUID
    intervention_id: UUID | None = None
    wbs_code: str
    name: str
    duration_days: int = Field(ge=1)
    predecessors: list[str] = Field(default_factory=list)
    owner: str | None = None
    budget: float | None = Field(default=None, ge=0)
    planned_start: str | None = None
    planned_finish: str | None = None
    acceptance_criteria: list[str] = Field(default_factory=list)
    status: str = "not_started"

class KPIObservationIn(BaseModel):
    study_id: UUID
    kpi_code: str
    observed_at: str
    value: float
    units: str
    baseline: float | None = None
    target: float | None = None
    source: str | None = None
    notes: str | None = None

@router.get("/status")
def database_status():
    if not os.getenv("DATABASE_URL"):
        return {"configured": False, "connected": False, "engine": "PostgreSQL/PostGIS", "message": "DATABASE_URL is not set; persistent storage is not active."}
    try:
        with connect() as conn:
            row = conn.execute("SELECT version() AS postgres_version, PostGIS_Full_Version() AS postgis_version").fetchone()
        return {"configured": True, "connected": True, "engine": "PostgreSQL/PostGIS", "postgres_version": row["postgres_version"], "postgis_version": row["postgis_version"]}
    except HTTPException as exc:
        return {"configured": True, "connected": False, "engine": "PostgreSQL/PostGIS", "message": exc.detail}

@router.post("/studies", status_code=201, dependencies=[Depends(require_db_key)])
def create_study(body: StudyIn):
    with connect() as conn:
        row = conn.execute("""INSERT INTO studies (name, description, crs, start_date, end_date, scenario_horizon_years, decision_owner, aoi_geojson, aoi_geom, metadata)
        VALUES (%s,%s,%s,%s,%s,%s,%s,%s,ST_SetSRID(ST_GeomFromGeoJSON(%s::text),4326),%s) RETURNING study_id, name, crs, created_at""",
        (body.name, body.description, body.crs, body.start_date, body.end_date, body.scenario_horizon_years, body.decision_owner, jsonb(body.aoi_geojson), geometry_text(body.aoi_geojson), jsonb(body.metadata))).fetchone()
    return row

@router.get("/studies", dependencies=[Depends(require_db_key)])
def list_studies(limit: int = 100):
    limit = max(1, min(limit, 500))
    with connect() as conn:
        return {"items": conn.execute("SELECT study_id, name, description, crs, scenario_horizon_years, created_at FROM studies ORDER BY created_at DESC LIMIT %s", (limit,)).fetchall()}

@router.get("/studies/{study_id}", dependencies=[Depends(require_db_key)])
def get_study(study_id: UUID):
    with connect() as conn:
        row = conn.execute("SELECT * FROM studies WHERE study_id=%s", (study_id,)).fetchone()
    if not row: raise HTTPException(404, "Study not found.")
    return row

@router.post("/datasets", status_code=201, dependencies=[Depends(require_db_key)])
def register_dataset(body: DatasetIn):
    with connect() as conn:
        row = conn.execute("""INSERT INTO datasets (study_id,title,publisher,source_uri,licence,acquired_at,valid_time_start,valid_time_end,crs,units,resolution,checksum,version,uncertainty,metadata,coverage_geojson)
        VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s) RETURNING dataset_id,study_id,title,version,created_at""",
        (body.study_id,body.title,body.publisher,body.source_uri,body.licence,body.acquired_at,body.valid_time_start,body.valid_time_end,body.crs,body.units,body.resolution,body.checksum,body.version,jsonb(body.uncertainty),jsonb(body.metadata),jsonb(body.coverage_geojson))).fetchone()
    return row

@router.get("/studies/{study_id}/datasets", dependencies=[Depends(require_db_key)])
def list_datasets(study_id: UUID, limit: int = 500):
    limit=max(1,min(limit,2000))
    with connect() as conn:
        return {"items":conn.execute("SELECT dataset_id,study_id,title,publisher,source_uri,licence,crs,units,resolution,version,created_at FROM datasets WHERE study_id=%s ORDER BY created_at DESC LIMIT %s",(study_id,limit)).fetchall()}

@router.post("/scenarios", status_code=201, dependencies=[Depends(require_db_key)])
def register_scenario(body: ScenarioIn):
    if body.annual_probability is None and body.annual_frequency is None:
        raise HTTPException(422,"Provide annual_probability or annual_frequency; state the probability basis.")
    with connect() as conn:
        row=conn.execute("""INSERT INTO hazard_scenarios (study_id,name,hazard_type,intensity_measure,probability_basis,annual_probability,annual_frequency,duration_hours,pathway,parameters,source_dataset_ids)
        VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s) RETURNING scenario_id,study_id,name,hazard_type,created_at""",
        (body.study_id,body.name,body.hazard_type,body.intensity_measure,body.probability_basis,body.annual_probability,body.annual_frequency,body.duration_hours,body.pathway,jsonb(body.parameters),body.source_dataset_ids)).fetchone()
    return row

@router.get("/studies/{study_id}/scenarios", dependencies=[Depends(require_db_key)])
def list_scenarios(study_id: UUID, limit: int = 500):
    limit=max(1,min(limit,2000))
    with connect() as conn:
        return {"items":conn.execute("SELECT * FROM hazard_scenarios WHERE study_id=%s ORDER BY created_at DESC LIMIT %s",(study_id,limit)).fetchall()}

@router.post("/assets", status_code=201, dependencies=[Depends(require_db_key)])
def register_asset(body: AssetIn):
    with connect() as conn:
        row=conn.execute("""INSERT INTO elements_at_risk (study_id,asset_type,name,geom,occupancy,asset_value,currency,service_type,owner,attributes)
        VALUES (%s,%s,%s,ST_SetSRID(ST_GeomFromGeoJSON(%s::text),4326),%s,%s,%s,%s,%s,%s)
        RETURNING asset_id,study_id,asset_type,name,created_at""",
        (body.study_id,body.asset_type,body.name,geometry_text(body.geometry_geojson),body.occupancy,body.asset_value,body.currency,body.service_type,body.owner,jsonb(body.attributes))).fetchone()
    return row

@router.get("/studies/{study_id}/assets", dependencies=[Depends(require_db_key)])
def list_assets(study_id: UUID, limit: int = 1000):
    limit=max(1,min(limit,5000))
    with connect() as conn:
        return {"items":conn.execute("""SELECT asset_id,study_id,asset_type,name,ST_AsGeoJSON(geom)::json AS geometry,occupancy,asset_value,currency,service_type,owner,attributes,created_at
        FROM elements_at_risk WHERE study_id=%s ORDER BY created_at DESC LIMIT %s""",(study_id,limit)).fetchall()}

@router.post("/interventions", status_code=201, dependencies=[Depends(require_db_key)])
def register_intervention(body: InterventionIn):
    with connect() as conn:
        row=conn.execute("""INSERT INTO interventions (study_id,name,measure_type,description,geom,capex,annual_opex,design_life_years,expected_annual_benefit,owner,dependencies,status,attributes)
        VALUES (%s,%s,%s,%s,ST_SetSRID(ST_GeomFromGeoJSON(%s::text),4326),%s,%s,%s,%s,%s,%s,%s,%s)
        RETURNING intervention_id,study_id,name,measure_type,capex,status,created_at""",
        (body.study_id,body.name,body.measure_type,body.description, json.dumps(body.geometry_geojson) if body.geometry_geojson else None, body.capex,body.annual_opex,body.design_life_years,body.expected_annual_benefit,body.owner,jsonb(body.dependencies),body.status,jsonb(body.attributes))).fetchone()
    return row

@router.get("/studies/{study_id}/interventions", dependencies=[Depends(require_db_key)])
def list_interventions(study_id: UUID, limit: int = 500):
    limit=max(1,min(limit,2000))
    with connect() as conn:
        return {"items":conn.execute("SELECT intervention_id,study_id,name,measure_type,capex,annual_opex,design_life_years,expected_annual_benefit,owner,status,created_at FROM interventions WHERE study_id=%s ORDER BY created_at DESC LIMIT %s",(study_id,limit)).fetchall()}

@router.post("/model-runs", status_code=201, dependencies=[Depends(require_db_key)])
def register_model_run(body: ModelRunIn):
    with connect() as conn:
        row=conn.execute("""INSERT INTO model_runs (study_id,engine,engine_version,model_name,input_dataset_ids,parameters,random_seed,output_manifest,status)
        VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s) RETURNING model_run_id,study_id,engine,model_name,status,created_at""",
        (body.study_id,body.engine,body.engine_version,body.model_name,body.input_dataset_ids,jsonb(body.parameters),body.random_seed,jsonb(body.output_manifest),body.status)).fetchone()
    return row

@router.get("/studies/{study_id}/model-runs", dependencies=[Depends(require_db_key)])
def list_model_runs(study_id: UUID, limit: int = 500):
    limit=max(1,min(limit,2000))
    with connect() as conn:
        return {"items":conn.execute("SELECT * FROM model_runs WHERE study_id=%s ORDER BY created_at DESC LIMIT %s",(study_id,limit)).fetchall()}

@router.post("/risk-results", status_code=201, dependencies=[Depends(require_db_key)])
def register_risk_result(body: RiskResultIn):
    with connect() as conn:
        row=conn.execute("""INSERT INTO risk_results (study_id,scenario_id,asset_id,model_run_id,metric,value,units,uncertainty,attributes)
        VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s) RETURNING risk_result_id,study_id,metric,value,units,created_at""",
        (body.study_id,body.scenario_id,body.asset_id,body.model_run_id,body.metric,body.value,body.units,jsonb(body.uncertainty),jsonb(body.attributes))).fetchone()
    return row

@router.get("/studies/{study_id}/risk-results", dependencies=[Depends(require_db_key)])
def list_risk_results(study_id: UUID, limit: int = 1000):
    limit=max(1,min(limit,5000))
    with connect() as conn:
        return {"items":conn.execute("SELECT * FROM risk_results WHERE study_id=%s ORDER BY created_at DESC LIMIT %s",(study_id,limit)).fetchall()}

@router.post("/work-packages", status_code=201, dependencies=[Depends(require_db_key)])
def register_work_package(body: WorkPackageIn):
    with connect() as conn:
        row=conn.execute("""INSERT INTO work_packages (study_id,intervention_id,wbs_code,name,duration_days,predecessors,owner,budget,planned_start,planned_finish,acceptance_criteria,status)
        VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s) RETURNING work_package_id,study_id,wbs_code,name,duration_days,status,created_at""",
        (body.study_id,body.intervention_id,body.wbs_code,body.name,body.duration_days,jsonb(body.predecessors),body.owner,body.budget,body.planned_start,body.planned_finish,jsonb(body.acceptance_criteria),body.status)).fetchone()
    return row

@router.get("/studies/{study_id}/work-packages", dependencies=[Depends(require_db_key)])
def list_work_packages(study_id: UUID, limit: int = 1000):
    limit=max(1,min(limit,3000))
    with connect() as conn:
        return {"items":conn.execute("SELECT * FROM work_packages WHERE study_id=%s ORDER BY created_at DESC LIMIT %s",(study_id,limit)).fetchall()}

@router.post("/kpi-observations", status_code=201, dependencies=[Depends(require_db_key)])
def register_kpi_observation(body: KPIObservationIn):
    with connect() as conn:
        row=conn.execute("""INSERT INTO kpi_observations (study_id,kpi_code,observed_at,value,units,baseline,target,source,notes)
        VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s) RETURNING observation_id,study_id,kpi_code,observed_at,value,units,created_at""",
        (body.study_id,body.kpi_code,body.observed_at,body.value,body.units,body.baseline,body.target,body.source,body.notes)).fetchone()
    return row
