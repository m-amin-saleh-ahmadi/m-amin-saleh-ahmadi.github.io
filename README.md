# M.A.S.A. — Engineering & Research Network

This repository is the canonical root GitHub Pages site for the M.A.S.A. engineering and research network.

## Public entry points

- Main portal: https://m-amin-saleh-ahmadi.github.io/
- Website directory: https://m-amin-saleh-ahmadi.github.io/sites.html
- GitHub Platform Operations: https://m-amin-saleh-ahmadi.github.io/github-platform.html
- Open Data & API Hub: https://m-amin-saleh-ahmadi.github.io/data-hub.html
- Open Scientific API Laboratory: https://m-amin-saleh-ahmadi.github.io/open-data-api-lab.html
- Unified Open Geospatial Engine: https://m-amin-saleh-ahmadi.github.io/platform/geospatial-engine.html
- Geospatial integration architecture: [docs/OPEN_GEOSPATIAL_ARCHITECTURE.md](docs/OPEN_GEOSPATIAL_ARCHITECTURE.md)
- Scientific methods, diagrams, equations and worked examples: https://m-amin-saleh-ahmadi.github.io/data-hub-science.html
- Interactive risk/hydrology calculators: https://m-amin-saleh-ahmadi.github.io/data-hub-calculators.html
- GitHub operating model: [docs/GITHUB_PLATFORM_OPERATING_MODEL.md](docs/GITHUB_PLATFORM_OPERATING_MODEL.md)

## Singular Control Hub

- Central control dashboard: https://m-amin-saleh-ahmadi.github.io/hub/
- Scientific/API/data source registry: `data/source-registry.json`
- Research taxonomy and site-to-domain mapping: `data/research-taxonomy.json`
- Public API availability snapshot (HTTP-only): `data/source-health.json`
- Scheduled low-volume API probe: `intelligence/validate_sources.py`
- Architecture and governance: `docs/SINGULAR_CONTROL_HUB.md`
- Dashboard aggregates the scheduled discovery feed; indexed items and news leads require source verification.

## Fractal network operations

- Interactive website, brand and social-channel map: https://m-amin-saleh-ahmadi.github.io/network/
- Fractal repository and website tree: https://m-amin-saleh-ahmadi.github.io/network/tree.html
- Fractal Social Intelligence Hub: https://m-amin-saleh-ahmadi.github.io/social/
- Unified Social & Network Control Center: https://m-amin-saleh-ahmadi.github.io/social/control-center.html
- Research Intelligence Digest: https://m-amin-saleh-ahmadi.github.io/social/intelligence.html
- Live Research & Opportunity Search (12-hour collection): https://m-amin-saleh-ahmadi.github.io/intelligence/
- Canonical machine-readable registry: `data/network-registry.json`
- Full repository inventory (including private prototypes and empty reserved repos): `repository_catalog` in the canonical registry
- Fractal tree source: `data/network-tree.json`
- Directed cross-reference graph: `data/network-reference-graph.json`
- Social destination registry: `content/social/platform-registry.json`
- Architecture contract: `docs/NETWORK_INTEGRATION_ARCHITECTURE.md`

The network has one core, five independent specialist websites (R&D, Risk, MHRP, QC and CEE), the SDE structural-engineering child module under MHRP, the Fractal systems workspace, brand-specific editorial branches, and independently permissioned social platform leaves. Shared navigation and search connect the sites; the registry and graph preserve explicit routing and provenance. GitHub Pages is the sole hosting target.

## Public website network

| Website | URL | Canonical repository | Scope |
|---|---|---|---|
| Fractal | https://m-amin-saleh-ahmadi.github.io/ | `m-amin-saleh-ahmadi.github.io` | Central engineering intelligence portal |
| R&D | https://m-amin-saleh-ahmadi.github.io/R-D/ | `R-D` | Research, multi-hazard science, resilience and GIS |
| Risk | https://m-amin-saleh-ahmadi.github.io/Risk/ | `Risk` | Multi-hazard risk modelling and decision support |
| QC | https://m-amin-saleh-ahmadi.github.io/QC/ | `QC` | Coating, corrosion, inspection and engineering QC |
| CEE | https://m-amin-saleh-ahmadi.github.io/CEE/ | `CEE` | Civil engineering exam learning and worked solutions |
| MHRP | https://m-amin-saleh-ahmadi.github.io/MHRP/ | `MHRP` | Global multi-hazard knowledge, data and impacts |
| SDE (MHRP child module) | https://m-amin-saleh-ahmadi.github.io/MHRP/sde/ | `MHRP/public/sde/` | Structural design, performance-based engineering and verification; subordinate to MHRP |
| Fractal | https://m-amin-saleh-ahmadi.github.io/Fractal/ | Root repository `Fractal/` folder | Systems engineering and decision intelligence |

Fractal is a subdirectory of the root repository, not a separate GitHub repository.

## Repository boundaries

1. Keep the seven public websites within their stated technical scopes.
2. Use the central directory and consistent network navigation to connect them.
3. Preserve existing repository slugs and public URLs unless a deliberate migration plan is approved.
4. Keep coating QC separate from disaster-risk research and civil-exam educational content.
5. Label preliminary models, illustrative examples and unvalidated calculations explicitly.
6. Do not delete or archive empty/duplicate repositories without an explicit decision.
7. Keep this website-management work within GitHub and GitHub Pages; external hosting is not modified by these workflows.

## Platform governance

- [GitHub Platform Operations dashboard](github-platform.html)
- [GitHub Platform Operating Model](docs/GITHUB_PLATFORM_OPERATING_MODEL.md)
- Repository security policy: `SECURITY.md`
- Contribution and scientific review requirements: `CONTRIBUTING.md`
- Shared CodeQL and dependency review: `.github/workflows/security.yml` + `.github/workflows/reusable-security.yml`
- Dependency updates: `.github/dependabot.yml`
- Main portal structural tests: `tests/validate_portal.py`

The public Data Hub catalogs authoritative disaster, climate, geospatial, population, humanitarian, research and engineering-standard sources. Browser-side API demonstrations test public endpoint connectivity; they are not scientific validation or an operational early-warning service.

Authenticated providers may require credentials, token scopes, license acceptance or dataset-specific approval. Never commit secrets to this public repository. GitHub Pages is static hosting; protected integrations, scheduled ingestion, durable databases, server-side processing and private credentials require an explicitly authorized backend or managed database.

- The discovery feed normalizes DOI, authors, publisher and work type; peer-review status is never inferred from index inclusion. Offline quality tests run in the harvester workflow.


## Fractal federation architecture

- [Fractal federation architecture](docs/FRACTAL_FEDERATION_ARCHITECTURE.md) defines the branching-tree, capillary, river, respiratory, leaf-venation, mycelial, control-plane and delta patterns across all specialist websites.
- [Root fractal node contract](data/masa-node.json) defines the core's scope, interfaces and governance.
- [Machine-readable network and flow model](data/fractal-flow-model.json) records typed nodes, parent-child branches, cross-domain hand-offs, evidence pipelines and feedback loops.
- [Fractal federation validator](scripts/validate_fractal_federation.py) and `.github/workflows/fractal-federation-validation.yml` check topology integrity on pushes and pull requests.
- Specialist sites remain autonomous; shared navigation is not a shared database or automatic write permission. Every transfer must use a documented adapter or a reviewed hand-off.


## Canonical repository tree

All specialist sites, private infrastructure and reserved repositories are indexed in [`data/network-tree.json`](data/network-tree.json). The same versioned tree is rendered in the [interactive tree explorer](network/tree.html) and the shared website footer. See the [singular fractal federation architecture](docs/FRACTAL_FEDERATION_ARCHITECTURE.md) for boundaries, integration contracts and validation rules.
