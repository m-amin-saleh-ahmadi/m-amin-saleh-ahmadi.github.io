# M.A.S.A. — Zero-cost Cloudflare stack

This deployment path deliberately uses Cloudflare Free services only. It does not require a custom domain, paid Workers plan, paid add-on, or payment method.

## Components

- Frontend: Cloudflare Pages at https://masa-engineering-intelligence.pages.dev/
- API: Cloudflare Worker at `https://masa-api.<your-workers-subdomain>.workers.dev`
- Structured registry: Cloudflare D1 database `masa-db`
- Heavy geospatial processing: remains a separate optional PostGIS/FastAPI service. D1 is not a spatial database and does not replace PostGIS.

## Important limits

Free quotas and product terms can change. D1 is SQLite-compatible and does not provide PostGIS geometry operations. Workers Free has CPU/runtime and request quotas; use it for authenticated metadata, study registry, dataset catalogue and workflow records, not raster processing, Monte Carlo campaigns, PINNs or long-running model execution. Large files should not be stored in D1; store metadata and source links/checksums only. Keep backups/exported SQL in the Git repository or another independent location.

## Deploy through GitHub Actions (configured)

The repository includes `.github/workflows/deploy-masa-worker.yml`. It deploys automatically when Worker files change on `main`, or can be started manually from GitHub Actions. It reapplies the idempotent D1 schema before deploying the Worker. The D1 binding and database ID are recorded in `wrangler.toml`.

Before running the workflow, add these two **GitHub Actions repository secrets** under Settings → Secrets and variables → Actions:

- `CLOUDFLARE_API_TOKEN`: a Cloudflare API token scoped to this account with Workers Scripts:Edit, D1:Edit, and the account permissions Wrangler requires to deploy.
- `MASA_API_TOKEN`: a long random bearer token used by the API itself. Keep it private; do not paste it into chat or commit it.

Both secrets are mandatory. The workflow validates that they exist and that `MASA_API_TOKEN` has at least 32 characters; it stops before deployment if either is missing. Then open Actions → “Deploy M.A.S.A. Cloudflare Worker” → Run workflow. The workflow deploys the schema, sets the Worker secret, and deploys the Worker.

The existing dashboard Worker was created earlier but its code is still the default Hello World template. This workflow is the intended replacement path. After a successful run, verify `GET https://masa-api.disaster-engineering-ir.workers.dev/health`; expected JSON includes `"status":"ok"`. Do not mark the API operational before this check succeeds.

The dashboard-created D1 binding is `DB` → `masa-db`; allowed origins are `https://masa-engineering-intelligence.pages.dev` and `https://m-amin-saleh-ahmadi.github.io`. Do not buy a domain or enable a paid plan. Never hard-code a secret in public `index.html`.

## API endpoints

All registry endpoints require `Authorization: Bearer <API_TOKEN>` and an allowed Origin.

- `GET /health`
- `GET /api/studies?limit=100`
- `POST /api/studies`
- `GET /api/studies/{study_id}`
- `GET /api/studies/{study_id}/datasets`
- `POST /api/studies/{study_id}/datasets`

Example create-study body:

```json
{
  "name": "Poldokhtar Multi-Hazard Risk Study",
  "description": "Spatial and probabilistic multi-hazard assessment",
  "crs": "EPSG:4326",
  "scenario_horizon_years": 10,
  "metadata": {
    "analysis_units": ["city", "region", "critical_infrastructure"],
    "risk_approach": ["spatial", "probabilistic"]
  }
}
```

## Security and durability

- The shared bearer token is a single-owner bootstrap control, not multi-user identity management. Rotate it if exposed. For multi-user deployment, add Cloudflare Access or a proper identity provider only after verifying a free entitlement and its limits.
- Do not expose PostgreSQL/PostGIS ports to the public internet.
- Keep the existing Oracle/PostGIS design optional until an Always Free VM is actually provisioned and tested.
- Cloudflare Free is not a contractual uptime guarantee. Export D1 data regularly and keep the repository as the source of truth for schemas and deployment configuration.
