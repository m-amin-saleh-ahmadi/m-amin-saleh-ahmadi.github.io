# Dedicated PostGIS Deployment and Database Activation

## Current deployment state
The repository contains a FastAPI geospatial/risk service deployed on Render in Frankfurt:
- Service: `masa-geospatial-raster-risk-api`
- Runtime: Python / FastAPI / Uvicorn
- Repository root: `raster-service/`
- Health endpoint: `/health`
- API documentation: `/docs`
- The existing service is configured on the free service plan and uses ephemeral application storage.

A Render PostgreSQL database named `n8n-db` is visible in the account, but it is a separate n8n workload, is located in Oregon and has a stated free-tier expiration. It must not be repurposed for this multi-hazard project. A dedicated database has not been provisioned by this change.

## Architecture
- Public GitHub Pages: static user interface only; no secrets are embedded.
- Render FastAPI: geospatial processing and risk-calculation API.
- Dedicated PostgreSQL/PostGIS: persistent study, dataset, hazard scenario, exposure asset, model run, risk result, intervention, work package and KPI records.
- GitHub: source control, SQL migrations, technical documentation and CI.
- SharePoint/Power Automate: separate enterprise document-control and workflow layer, requiring a SharePoint site and tenant permissions. A personal OneDrive connection is not equivalent to a SharePoint Team Site.

## Database provisioning decision
Use a dedicated PostgreSQL instance in the same Render region as the API (Frankfurt) to enable private networking and reduce cross-region latency. Select a non-expiring production plan with sufficient storage, backups and recovery characteristics for the intended data. Do not use a 30-day free database for authoritative project records.

Provisioning a paid database incurs a financial commitment. The infrastructure has deliberately not been created automatically. Review the current Render plan and price in the dashboard and obtain explicit budget approval before provisioning.

## Required Render environment variables
Set these in the Render service's Environment page; never commit them to Git:
- `DATABASE_URL`: the dedicated database's internal connection string where available. If the provider requires TLS, use its documented secure connection string.
- `DATABASE_WRITE_API_KEY`: a high-entropy secret generated and retained by the account owner. Use a password manager. Do not reuse a GitHub, Microsoft or other account password.

The API's `/db/status` endpoint reports whether a database is configured and reachable. All database list/read/write routes except status require `X-API-Key`; this prevents anonymous access to project records. The browser operations console accepts the key for the current page session only and does not persist it.

## Apply schema migration
From a shell in the Render service root directory (`raster-service/`), after setting `DATABASE_URL`:
```bash
python db_migrate.py
```
The migration creates PostGIS extension and the following tables:
- studies
- datasets
- hazard_scenarios
- elements_at_risk (PostGIS geometry, SRID 4326, GiST index); hazard footprints, dataset coverage and intervention geometry are spatially indexed
- interventions
- vulnerability_functions
- decisions
- model_runs
- risk_results
- work_packages
- kpi_observations
- schema_migrations

The migration is idempotent for the initial schema: tables and indexes use `IF NOT EXISTS`; the migration version is recorded. Back up the database before future schema changes.

## API registry routes
- `GET /db/status` — public configuration/connectivity status; never returns connection credentials.
- `POST /db/studies`, `GET /db/studies`, `GET /db/studies/{study_id}`
- `POST /db/datasets`, `GET /db/studies/{study_id}/datasets`
- `POST /db/scenarios`, `GET /db/studies/{study_id}/scenarios`
- `POST /db/assets`, `GET /db/studies/{study_id}/assets`
- `POST /db/interventions`, `GET /db/studies/{study_id}/interventions`
- `POST /db/model-runs`, `GET /db/studies/{study_id}/model-runs`
- `POST /db/risk-results`, `GET /db/studies/{study_id}/risk-results`
- `POST /db/work-packages`, `GET /db/studies/{study_id}/work-packages`
- `POST /db/kpi-observations`

## Example API calls
Check status:
```bash
curl https://masa-geospatial-raster-risk-api.onrender.com/db/status
```

Create a study (replace the placeholder with the locally supplied key):
```bash
curl -X POST https://masa-geospatial-raster-risk-api.onrender.com/db/studies \
  -H 'Content-Type: application/json' \
  -H 'X-API-Key: YOUR_DATABASE_WRITE_API_KEY' \
  -d '{"name":"Demonstration multi-hazard study","crs":"EPSG:4326","scenario_horizon_years":10}'
```

Register a dataset:
```bash
curl -X POST https://masa-geospatial-raster-risk-api.onrender.com/db/datasets \
  -H 'Content-Type: application/json' \
  -H 'X-API-Key: YOUR_DATABASE_WRITE_API_KEY' \
  -d '{"study_id":"STUDY_UUID","title":"DEM source inventory","publisher":"Source publisher","source_uri":"https://example.org/dataset","licence":"See source licence","crs":"EPSG:4326","version":"1"}'
```

Do not use the example URI as a real source; replace it with a verified authoritative data source and its actual licence.

## Coordinate and geometry contract
The current API registry stores GeoJSON geometry in SRID 4326. Convert and validate source geometries before registration. Record the original CRS and transformation history in dataset metadata. Do not relabel projected coordinates as longitude/latitude. For national-scale analysis, use suitable projected or geodesic calculations for area/length; the registry's SRID 4326 geometry is a storage convention, not a guarantee that planar measurements in degrees are meaningful.

## Activation and acceptance checklist
1. Provision dedicated PostgreSQL/PostGIS in Frankfurt after budget approval.
2. Add `DATABASE_URL` and `DATABASE_WRITE_API_KEY` as Render secrets.
3. Run `python db_migrate.py`.
4. Confirm `GET /db/status` reports `configured=true` and `connected=true`.
5. Test API-key rejection with no key and an incorrect key.
6. Create a test study, dataset, scenario, asset and intervention.
7. Read the records back using the same API key.
8. Verify geometry SRID, GiST index, foreign keys, constraints and timestamps.
9. Configure backups, retention, access review, monitoring and incident recovery.
10. Only then mark the persistence layer CONNECTED and INTEGRATION_TESTED.

## Explicit non-claims
The schema and API adapter are implemented in source control. Persistent storage is not active until a dedicated database is provisioned, environment variables are set and migration/round-trip tests pass. A schema file alone is not a live database. No real municipal data or personal data should be uploaded until access controls, privacy review, backups and operational ownership are established.
