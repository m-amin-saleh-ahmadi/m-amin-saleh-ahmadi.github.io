# M.A.S.A. — Engineering & Research Network

This repository is the canonical root GitHub Pages site for the M.A.S.A. engineering and research network.

## Public entry points

- Main portal: https://m-amin-saleh-ahmadi.github.io/
- Fractal Social Media Intelligence Hub: https://m-amin-saleh-ahmadi.github.io/social/
- Website directory: https://m-amin-saleh-ahmadi.github.io/sites.html
- GitHub Platform Operations: https://m-amin-saleh-ahmadi.github.io/github-platform.html
- Open Data & API Hub: https://m-amin-saleh-ahmadi.github.io/data-hub.html
- Open Scientific API Laboratory: https://m-amin-saleh-ahmadi.github.io/open-data-api-lab.html
- Unified Open Geospatial Engine: https://m-amin-saleh-ahmadi.github.io/platform/geospatial-engine.html
- Geospatial integration architecture: [docs/OPEN_GEOSPATIAL_ARCHITECTURE.md](docs/OPEN_GEOSPATIAL_ARCHITECTURE.md)
- Scientific methods, diagrams, equations and worked examples: https://m-amin-saleh-ahmadi.github.io/data-hub-science.html
- Interactive risk/hydrology calculators: https://m-amin-saleh-ahmadi.github.io/data-hub-calculators.html
- GitHub operating model: [docs/GITHUB_PLATFORM_OPERATING_MODEL.md](docs/GITHUB_PLATFORM_OPERATING_MODEL.md)

## Federated network integration

The six specialist GitHub Pages sites are connected through a shared navigation/footer shell, canonical network registry and topic-routing contract. Start at the [Network Map](https://m-amin-saleh-ahmadi.github.io/network/) and read [docs/NETWORK_INTEGRATION_ARCHITECTURE.md](docs/NETWORK_INTEGRATION_ARCHITECTURE.md). Machine-readable directory and routing rules: [network/registry.json](network/registry.json). The [Unified Control Center](https://m-amin-saleh-ahmadi.github.io/social/control-center.html) connects social operations, site status and platform-native draft preparation. MHRP uses its native Next.js navigation/footer but follows the same reciprocal-link contract.

## Fractal social publishing

The platform-neutral publishing core is documented in [docs/social/FRactal-SOCIAL-OPERATING-SYSTEM.md](docs/social/FRactal-SOCIAL-OPERATING-SYSTEM.md) and [docs/social/PLATFORM-ADAPTERS-AND-OPERATIONS.md](docs/social/PLATFORM-ADAPTERS-AND-OPERATIONS.md). Canonical records live in content/social/; destination readiness is tracked in content/social/platform-registry.json; validation runs through scripts/social_content_validate.py and .github/workflows/social-content-validate.yml. Telegram is a legacy leaf adapter, not the network-wide content hub. Keep its existing queue and delivery workflow intact until the other destination adapters are verified.

## Public website network

| Website | URL | Canonical repository | Scope |
|---|---|---|---|
| Main | https://m-amin-saleh-ahmadi.github.io/ | m-amin-saleh-ahmadi.github.io | Central engineering intelligence portal |
| R&D | https://m-amin-saleh-ahmadi.github.io/R-D/ | R-D | Research, multi-hazard science, resilience and GIS |
| Risk | https://m-amin-saleh-ahmadi.github.io/Risk/ | Risk | Multi-hazard risk modelling and decision support |
| QC | https://m-amin-saleh-ahmadi.github.io/QC/ | QC | Coating, corrosion, inspection and engineering QC |
| CEE | https://m-amin-saleh-ahmadi.github.io/CEE/ | CEE | Civil engineering exam learning and worked solutions |
| MHRP | https://m-amin-saleh-ahmadi.github.io/MHRP/ | MHRP | Global multi-hazard knowledge, data and impacts |
| Fractal | https://m-amin-saleh-ahmadi.github.io/Fractal/ | Root repository Fractal/ folder | Systems engineering and decision intelligence |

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

- GitHub Platform Operations dashboard: github-platform.html
- GitHub Platform Operating Model: docs/GITHUB_PLATFORM_OPERATING_MODEL.md
- Repository security policy: SECURITY.md
- Contribution and scientific review requirements: CONTRIBUTING.md
- Shared CodeQL and dependency review: .github/workflows/security.yml + .github/workflows/reusable-security.yml
- Dependency updates: .github/dependabot.yml
- Main portal structural tests: tests/validate_portal.py

The public Data Hub catalogs authoritative disaster, climate, geospatial, population, humanitarian, research and engineering-standard sources. Browser-side API demonstrations test public endpoint connectivity; they are not scientific validation or an operational early-warning service.

Authenticated providers may require credentials, token scopes, license acceptance or dataset-specific approval. Never commit secrets to this public repository. GitHub Pages is static hosting; protected integrations, scheduled ingestion, durable databases, server-side processing and private credentials require an explicitly authorized backend or managed database.
