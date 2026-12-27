# M.A.S.A. Singular Control Center

Static Fractal control surface for the M.A.S.A. network.

## Location
`Fractal/singular-control-center/`

## Modules
- Six specialist-site directory and network overview.
- Snapshot of nine discovered Vercel projects and known Git mappings.
- Local content drafts with JSON export.
- Local media metadata/rights register with JSON export (metadata only; no binary upload).
- Research intelligence and source-registry links.
- Approval-governed distribution policy.
- GitHub PR and Actions shortcuts.

## Multi-infrastructure model
- GitHub: canonical source, reviews, CI and scheduled automation.
- GitHub Pages: static documentation and specialist sites.
- Vercel: dynamic applications and serverless functions after mapping/build validation.
- Cloudflare: DNS/CDN/Workers/Pages/R2/KV/D1 where account access and secrets are configured.
- Other infrastructure only when justified and without unapproved paid usage.

## Limits
- Browser drafts and asset metadata use localStorage and are not shared across browsers/devices.
- The media register does not upload image binaries.
- Provider statuses are a dated snapshot, not live monitoring.
- No secrets or privileged API calls are included in this static page.
- No social content is published; each publication requires explicit approval. Telegram is restricted to `@rehabillation`.
- QC and CEE retain their specialist scopes.

## Verify after merge
`https://m-amin-saleh-ahmadi.github.io/Fractal/singular-control-center/`

## Cloudflare Worker deployment
An existing Worker and D1 binding configuration is maintained in `cloudflare/worker/`. A guarded GitHub Actions workflow at `.github/workflows/deploy-masa-cloudflare-worker.yml` deploys on main-branch changes or manual dispatch only when `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` and `MASA_API_TOKEN` are configured as repository Actions secrets. Actual deployment and D1 health are not asserted by this dashboard.
