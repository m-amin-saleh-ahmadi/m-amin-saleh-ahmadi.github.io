# M.A.S.A. Cloudflare Worker

The Worker source is in `src/index.js`; Wrangler configuration is in `wrangler.toml`.

## Existing bindings
- D1 binding: `DB`
- D1 database name: `masa-db`
- D1 database ID is already referenced in `wrangler.toml`.
- Runtime secret: `API_TOKEN` (never commit its value).

## GitHub Actions deployment
Workflow: `.github/workflows/deploy-masa-cloudflare-worker.yml`

Configure these repository Actions secrets:
- `CLOUDFLARE_API_TOKEN`: scoped Cloudflare API token with permission to deploy this Worker and access its D1 binding.
- `CLOUDFLARE_ACCOUNT_ID`: Cloudflare account identifier.
- `MASA_API_TOKEN`: long random API bearer token consumed by the Worker as the `API_TOKEN` secret.

The workflow is manual-dispatch only. To authorize a production deployment, enter `DEPLOY` in the required confirmation input. If any required secret is absent, or the confirmation text differs, it skips deployment without printing secret values.

## Safety
- Never expose these values in Git, client-side JavaScript, issues or logs.
- The API requires an allowed Origin and a bearer token for protected routes.
- Review D1 schema/migrations and run health checks before production use.
- No paid Cloudflare plan or resource upgrade is authorized by this workflow.
