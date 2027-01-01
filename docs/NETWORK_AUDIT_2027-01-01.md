# M.A.S.A. Network Audit — 2027-01-01

## Scope and method
Repository-level review of the connected M.A.S.A. GitHub projects: the Fractal portal, R&D, Risk, MHRP, QC, CEE, masa-engineering-platform, and n8n-automation. Reviewed repository metadata, recursive Git trees, network registry/reference graph, node contracts, representative project documentation, selected pull-request patches, and GitHub Actions run/job summaries.

This is a source-repository and CI audit, not a claim that every deployed URL, API, external account, or engineering calculation has been manually exercised in a clean live browser. Public-site runtime checks and full scientific validation remain separate gates.

## Repository inventory
| Repository | Visibility | Default branch | Main purpose |
|---|---|---|---|
| m-amin-saleh-ahmadi.github.io | Public | main | Canonical M.A.S.A. Fractal portal and shared services |
| R-D | Public | main | Research, hazard science, geospatial and computational methods |
| Risk | Public | main | Probabilistic risk, uncertainty and decision support |
| MHRP | Public | main | Multi-hazard risk planning and resilience |
| QC | Public | main | Coatings, corrosion, inspection and industrial QC |
| CEE | Public | main | Iranian civil engineering examination learning |
| masa-engineering-platform | Private | main | Platform/API and quantum-intelligence service scaffold |
| n8n-automation | Private | main | Workflow automation and scientific worker infrastructure |

## Positive evidence
- The six public specialist repositories have recent successful main-branch validation runs covering their respective build, browser smoke, link-integrity, security, and domain regression workflows.
- The canonical portal's 2027-01-01 main-branch run reported successful network/API validation, shared security, link/asset integrity, workbench smoke, and several engineering regression workflows.
- MHRP's 2027-01-01 main-branch run reported successful GitHub Pages deployment, build validation, link/asset integrity, browser smoke, advanced lab and security workflows.
- The central network registry identifies the six primary specialist sites and SDE as an MHRP child module. QC and CEE retain separate applied-engineering scopes.
- Repository-level node contracts describe read-only discovery, explicit reviewed hand-offs, provenance, units/CRS requirements, and approval gates for public publication.

## Defects and remediation
### 1. Intelligence provenance labelling — corrected in PR branches
The specialist footer intelligence components accepted entries from the Atom editorial digest but presented the combined set as verified. Atom inclusion alone is not equivalent to independent source verification. Updated both PR branches:
- M.A.S.A. PR #152: assets/js/masa-global-footer.js now preserves a reviewed-feed flag and labels editorial digest items as not independently verified.
- MHRP PR #62: app/site-intelligence.js now distinguishes reviewed feed records from editorial digest entries and reports the reviewed count separately.

These changes were committed to the existing PR branches. Both PRs remain Draft and are not merged by this audit.

### 2. PR validation
- MHRP PR #62: latest head is mergeable; validation workflows were queued/running after the provenance correction. Merge only after all required checks complete successfully and the PR is explicitly made ready.
- M.A.S.A. PR #152: latest head is now reported mergeable; validation workflows were queued/running after the provenance correction. A previous run on the earlier head had a failed browser-statistics test job in the shared learning-fabric workflow. The latest head must pass a fresh run before merge. Do not infer the prior failure is fixed until the new run completes.

### 3. Deployment quota
Previous PR checks reported Vercel deployment quota exhaustion. GitHub Pages main-branch deployment succeeded for the canonical portal and MHRP. Keep GitHub Pages as the stable public deployment path where configured; reduce duplicate Vercel triggers or use existing free infrastructure only. No paid upgrade is authorised by this report.

## Remaining verification gates
1. Inspect the completed workflow runs on the updated PR heads and diagnose any new failures from job logs.
2. Test all canonical public URLs and key routes in a clean browser, including mobile viewport, navigation, 404 handling, feed fetch/CORS, and API health.
3. Compare every URL in data/network-registry.json, data/network-reference-graph.json, site footers, and each data/masa-node.json contract; verify reciprocal navigation and canonical deployment targets.
4. Validate the schemas and referenced endpoints, including the M.A.S.A. Result Envelope schema and the skill registry.
5. Review workflow trigger duplication, deployment concurrency, and Vercel usage across all repositories; do not expose or print secret values.
6. Inspect the private platform and n8n workflow configuration without accessing or disclosing credentials. Validate backup/restore workflows and service health independently.
7. Treat scientific/engineering model verification as a separate evidence-based process; green software tests do not certify engineering correctness.

## Governance
No repository was deleted, no secret was read or displayed, no paid service was enabled, no social post was published, and no pull request was merged as part of this audit.