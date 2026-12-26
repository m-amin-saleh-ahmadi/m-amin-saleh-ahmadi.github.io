# GitHub Platform Operating Model

## Purpose
This document defines the operating model for the M.A.S.A. GitHub network. GitHub is the source-control, review, automation, and static-publication control plane. GitHub Pages remains a static delivery layer; it is not a private API server, database, or secret store.

## Repository topology

| Repository | Role | Publication |
|---|---|---|
| `m-amin-saleh-ahmadi.github.io` | Network portal, shared navigation, public data/API documentation | GitHub Pages root |
| `R-D` | Research methods, resilience, GIS and computational science | GitHub Pages /R-D/ |
| `Risk` | Multi-hazard risk screening and decision support | GitHub Pages /Risk/ |
| `QC` | Coating, corrosion, inspection and engineering calculations | GitHub Pages /QC/ |
| `CEE` | Civil engineering exam learning system | GitHub Pages /CEE/ |
| `MHRP` | Global multi-hazard knowledge hub and scheduled public feeds | GitHub Pages /MHRP/ |
| `Fractal` | Systems engineering subsite maintained in the root repository | GitHub Pages /Fractal/ |
| `masa-engineering-platform` | Private engineering-platform architecture and future backend control plane | Private source repository |
| `n8n-automation` | Separate automation deployment template; not a public website | Private source repository |

## Implemented repository baseline

The following baseline has been added to the six public application/site repositories and the private engineering-platform repository:
- `SECURITY.md`: private vulnerability reporting guidance and secret-handling policy.
- `CONTRIBUTING.md`: scientific/engineering contribution requirements and pull-request checklist.
- `.github/dependabot.yml`: weekly GitHub Actions dependency updates; MHRP and the platform repository also monitor npm dependencies.
- `.github/workflows/security.yml`: calls the centrally maintained and commit-pinned `.github/workflows/reusable-security.yml`, which runs CodeQL and pull-request dependency review.

Repository-specific validation is retained rather than replaced by a generic check:
- R-D: framework and browser GIS structural validation; pull-request validation added.
- Risk: model syntax, structural regression, and numerical regression.
- QC: coating, extended engineering, and steel-engine regression tests; pull-request validation added.
- CEE: question-bank, methodology, and application validation.
- MHRP: Next.js static-export build validation on pushes and pull requests; separate scheduled public-feed refresh and Pages deployment.
- Main portal: network directory and documentation validation.

## Change and release flow

```mermaid
flowchart TD
  A[Feature branch or change] --> B[Pull request]
  B --> C[Repository-specific tests]
  C --> D[CodeQL analysis]
  D --> E{All required checks pass?}
  E -- No --> F[Fix and rerun]
  F --> C
  E -- Yes --> G[Review and merge to main]
  G --> H[Pages deployment or scheduled data pipeline]
  H --> I[Inspect Actions run and deployment URL]
  I --> J[Update release and validation evidence]
```

1. Changes should be made in small, reviewable commits and preferably proposed through pull requests.
2. Pull-request checks validate the relevant repository's actual code and numerical tests.
3. CodeQL scans JavaScript/TypeScript; Dependabot proposes dependency updates.
4. Production Pages workflows deploy only from the protected/default `main` branch or an explicitly triggered workflow.
5. A green workflow proves only the checks that workflow executes. It is not proof of scientific calibration, browser-level end-to-end operation, or engineering certification.

## Security and credentials

- Public repositories contain no secrets.
- Use GitHub Actions repository/environment secrets for credentials required by automation. Use environment-specific secrets for deployment integrations.
- Prefer GitHub OIDC federation over long-lived cloud credentials when the target provider supports it.
- Restrict workflow permissions to the minimum required. Read-only validation workflows use `contents: read`; Pages deployment uses the Pages and OIDC permissions required by GitHub.
- Never expose private API keys to browser JavaScript or GitHub Pages.
- Rotate exposed credentials immediately; deleting a committed secret is not remediation.
- Do not publish private LinkedIn data, personal records, confidential project files, or unpublished research in public feeds.

## Repository settings that still require owner-side configuration

The GitHub connector used for code changes does not expose repository ruleset/branch-protection, secret, environment, or Pages-settings administration. These controls must therefore be reviewed in GitHub Settings:
- Protect `main`; require pull requests and the repository's validation checks before merge.
- Require conversation resolution; restrict force-push and branch deletion.
- Enable Dependabot security updates and grouped updates where appropriate.
- Enable secret scanning and push protection where available for each repository/plan.
- Review Actions permissions; allow only the required actions and set the default workflow token to read-only.
- Review Pages source and the `github-pages` environment protection policy.
- Add repository/environment secrets only after identifying the exact external integration that needs them.
- Keep the private platform repository private until its code, datasets, and licensing are deliberately approved for release.

## Operational boundaries and next phase

GitHub Pages cannot host a private FastAPI service, persistent PostGIS database, protected OAuth callback, or private credentials. Those require a separately authorized backend and managed database. The private `masa-engineering-platform` repository is the architecture and implementation control plane for that future service; no external hosting, cloud resource, or database has been provisioned by this change.

Before production API deployment, implement environment separation (development/staging/production), database migrations and backups, authentication/authorization, audit logs, rate limits, observability, data-retention rules, and tested recovery procedures.
