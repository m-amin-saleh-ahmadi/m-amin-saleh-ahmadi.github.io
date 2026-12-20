# M.A.S.A. — Zero-cost Cloudflare stack

This deployment path deliberately uses Cloudflare Free services only. It does not require a custom domain, paid Workers plan, paid add-on, or payment method.

## Components

- Frontend: Cloudflare Pages at https://masa-engineering-intelligence.pages.dev/
- API: Cloudflare Worker at `https://masa-api.<your-workers-subdomain>.workers.dev`
- Structured registry: Cloudflare D1 database `masa-db`
- Heavy geospatial processing: remains a separate optional PostGIS/FastAPI service. D1 is not a spatial database and does not replace PostGIS.

## Important limits

Free quotas and product terms can change. D1 is SQLite-compatible and does not provide PostGIS geometry operations. Workers Free has CPU/runtime and request quotas; use it for authenticated metadata, study registry, dataset catalogue and workflow records, not raster processing, Monte Carlo campaigns, PINNs or long-running model execution. Large files should not be stored in D1; store metadata and source links/checksums only. Keep backups/exported SQL in the Git repository or another independent location.

## Deploy using the Cloudflare dashboard

1. Open Workers & Pages in the Cloudflare dashboard and create a Worker named `masa-api`.
2. Paste `cloudflare/worker/src/index.js` into the Worker editor and deploy.
3. Open D1, create a database named `masa-db`, then open its Console and execute `cloudflare/worker/schema.sql`.
4. In the Worker settings, add a D1 binding:
   - Variable name: `DB`
   - Database: `masa-db`
5. Add a Worker secret named `API_TOKEN`. Generate a long random token locally; do not commit it or send it in chat.
6. Add non-secret variables:
   - `APP_ENV=production`
   - `ALLOWED_ORIGINS=https://masa-engineering-intelligence.pages.dev,https://m-amin-saleh-ahmadi.github.io`
7. Set the Worker route/domain to its default `workers.dev` address. Do not buy a domain or enable a paid plan.
8. Test `GET https://masa-api.<workers-subdomain>.workers.dev/health`. It should return `status: ok`.
9. Set the frontend's API base URL to the resulting Worker URL and provide the bearer token only to authenticated administrative clients. Never hard-code a secret in public `index.html`.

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
