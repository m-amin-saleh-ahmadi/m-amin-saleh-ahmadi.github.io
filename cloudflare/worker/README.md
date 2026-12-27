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


## Agent inference endpoint

POST /api/agent/run is an authenticated, CORS-restricted OpenAI-compatible chat-completions adapter. Configure these Worker values server-side:

- MODEL_API_URL: HTTPS chat-completions endpoint.
- MODEL_NAME: model identifier accepted by that endpoint.
- MODEL_API_KEY: provider API key, set as a Worker secret; never add it to GitHub Pages or browser code.

The endpoint accepts at most 12 user/assistant messages (24,000 total characters), enforces a 45-second upstream timeout, and rejects caller-supplied system messages and tool definitions. The model may invoke only four server-defined read-only tools: search_masa_network, search_masa_sources, search_masa_research and search_masa_architecture. These search fixed public JSON registries on the canonical M.A.S.A. Pages site; they cannot fetch arbitrary URLs or mutate data. The UI asks for the existing API_TOKEN interactively and keeps it in page memory only. Model-provider credentials remain on the Worker.

Set MODEL_API_KEY with `npx wrangler secret put MODEL_API_KEY` from cloudflare/worker. Set non-secret MODEL_API_URL and MODEL_NAME in wrangler.toml or the Worker dashboard. A model provider may incur usage charges; check current pricing and obtain account-owner approval before enabling one. Production deployment remains manual and requires the explicit DEPLOY confirmation.
