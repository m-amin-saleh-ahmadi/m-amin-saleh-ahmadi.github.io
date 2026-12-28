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

## Autonomous agent runtime
- `POST /api/agent/run` is bearer-authenticated and origin-restricted.
- Configure `MODEL_API_URL`, `MODEL_NAME` and `MODEL_API_KEY` as Worker secrets only; never place them in the browser or repository. The guarded deployment workflow can load these from repository Actions secrets `MASA_MODEL_API_URL`, `MASA_MODEL_NAME` and `MASA_MODEL_API_KEY` when all three are present. The model provider remains owner-selected and may incur usage charges.
- The model receives five fixed, read-only tools over public M.A.S.A. registries. It cannot run arbitrary code, write D1 records, commit, deploy or publish social content.
- If model configuration is absent, the route returns a controlled `503`; no model is called. No paid provider or deployment is enabled by this repository change.

## Safety
- Never expose these values in Git, client-side JavaScript, issues or logs.
- The API requires an allowed Origin and a bearer token for protected routes.
- Review D1 schema/migrations and run health checks before production use.
- No paid Cloudflare plan or resource upgrade is authorized by this workflow.


### Runtime bounds
- At most 12 conversation messages, 8,000 characters per message and 24,000 total characters are accepted.
- Model execution is bounded to four provider rounds, a 45-second upstream timeout and at most three read-only tool calls per round.
- The assistant tool-call declaration is restricted to the same three calls that are actually executed, so provider conversations never contain unmatched tool-call IDs.
- Each tool reads only fixed public JSON paths, including the versioned declarative skill registry and returns at most ten deduplicated records.


### Guarded deployment
Use `.github/workflows/deploy-masa-cloudflare-worker.yml` only after reviewing the code and adding the Cloudflare account credentials and API token as repository Actions secrets. Type `DEPLOY` into its manual confirmation field to authorize production deployment. To activate model inference in the same deployment, also add the three `MASA_MODEL_*` secrets. Without them the Worker can be deployed but the model route intentionally returns HTTP 503. Never paste secrets into chat or commit them.

Provider compatibility: this Worker currently speaks the OpenAI Chat Completions request/response format. A native Vertex AI/Google ADK adapter is not implemented. If the owner selects Vertex AI, an authenticated adapter and its Google Cloud identity/permission model must be designed and tested before enabling it.
