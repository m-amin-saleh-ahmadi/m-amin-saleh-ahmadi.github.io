# Supabase Free PostgreSQL/PostGIS Setup

## Cost and suitability
Use the Supabase Free plan only. Do not select Pro, paid compute, add-ons or a billing upgrade. Current Free allowances include 500 MB database storage, 1 GB file storage and 5 GB egress. Free projects may pause after seven days of low activity and can be resumed from the dashboard. Automatic database backups are not included. This is appropriate for a prototype and small research demonstrator, not an always-on production system or large raster archive.

Official references:
- https://supabase.com/pricing
- https://supabase.com/docs/guides/platform/free-project-pausing
- https://supabase.com/docs/guides/database/extensions/postgis

## Architecture
- GitHub Pages: static English-language scientific interface.
- Existing Render Free FastAPI service: application API (may sleep when idle).
- Supabase Free: PostgreSQL/PostGIS metadata and small vector records.
- GitHub: source control, SQL migrations, technical documentation and CI.
- Large rasters, satellite scenes, DEMs and model outputs: keep outside the database; process locally with QGIS/GDAL/Python and store only catalogue metadata, checksums, footprints and selected outputs in PostgreSQL.

## Account and project creation (account owner action)
1. Open https://supabase.com/dashboard and sign in or create an account.
2. Create an organization on the **Free** plan.
3. Create one project. Select an EU region, preferably Frankfurt if offered, near the existing Render Frankfurt service.
4. Set a unique database password and store it in a password manager.
5. Wait for provisioning to finish.
6. In Database > Extensions, search for `postgis` and enable it. Supabase installs it in the `extensions` schema. Do not move it to `public`.
7. Open SQL Editor and run `raster-service/sql/001_initial_schema.sql` from this repository. PostGIS must be enabled first.
8. Confirm the schema objects exist and `PostGIS_Full_Version()` returns a version.

## Connect the existing Render API
The current Render service is already on its Free plan in Frankfurt. Do not create another service or select a paid plan.
1. In Supabase Project Settings > Database, copy the Session pooler connection URI (use the documented pooler if direct IPv6 connectivity is uncertain). Replace the password locally and URL-encode special characters as required.
2. In Render Dashboard > existing service `masa-geospatial-raster-risk-api` > Environment, add:
   - `DATABASE_URL`: Supabase PostgreSQL connection URI.
   - `DATABASE_WRITE_API_KEY`: a newly generated high-entropy random secret.
3. Save changes. Render may redeploy the Free API.
4. Never paste either secret into chat, commit them to GitHub, or expose them in GitHub Pages.
5. Test `GET https://masa-geospatial-raster-risk-api.onrender.com/db/status`. It must report `configured=true` and `connected=true`.
6. Test authenticated read/write routes using the key in a secure local client. Verify unauthorized requests are rejected.

## Implementation detail
The migration creates application tables in `public`; PostGIS is installed in `extensions`. The migration and API connection use search_path `public,extensions` so PostGIS types and functions resolve without putting application tables in the extension schema.

## Operational constraints
- Database: 500 MB on Free; monitor usage.
- File storage: 1 GB; do not upload raster archives or large model artefacts.
- Egress: 5 GB; avoid serving large raster tiles or files directly from the database.
- Free projects can pause after a week of low activity. Resume them from the dashboard.
- Free plan has no automatic backups. Export regularly with `pg_dump` to an independent location before using important research data.
- Keep local copies of source datasets and model outputs.
- If a quota is reached, stop writes or archive data; do not enable paid overages or upgrade without explicit owner approval.

## Acceptance checklist
- [ ] Supabase organization and project are confirmed on Free plan.
- [ ] PostGIS is enabled in the `extensions` schema.
- [ ] SQL migration completes without errors.
- [ ] Render environment secrets are configured by the account owner.
- [ ] Live `/db/status` reports connected.
- [ ] Create/read tests pass for a study, dataset, scenario, asset and intervention.
- [ ] Invalid API keys are rejected.
- [ ] A local database export has been tested.

## Status boundary
The repository includes the compatible migration and API connection settings. This document does not create a Supabase account/project, provision a database, configure secrets or prove a live connection. Mark the database CONNECTED only after the acceptance checklist passes.
