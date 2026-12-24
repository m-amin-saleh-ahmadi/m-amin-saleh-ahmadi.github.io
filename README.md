# M.A.S.A. — Website Directory

This repository is the canonical root GitHub Pages site for the M.A.S.A. engineering and research network.

## Public website directory

- Main portal: https://m-amin-saleh-ahmadi.github.io/
- All websites: https://m-amin-saleh-ahmadi.github.io/sites.html
- Open Data & API Hub: https://m-amin-saleh-ahmadi.github.io/data-hub.html
- Open Scientific API Laboratory (six public APIs): https://m-amin-saleh-ahmadi.github.io/open-data-api-lab.html
- Unified Open Geospatial Engine: https://m-amin-saleh-ahmadi.github.io/platform/geospatial-engine.html
- Geospatial integration architecture: [docs/OPEN_GEOSPATIAL_ARCHITECTURE.md](docs/OPEN_GEOSPATIAL_ARCHITECTURE.md)
- Scientific methods, diagrams, equations and worked examples: https://m-amin-saleh-ahmadi.github.io/data-hub-science.html
- Interactive risk/hydrology calculators: https://m-amin-saleh-ahmadi.github.io/data-hub-calculators.html
- Research & Development: https://m-amin-saleh-ahmadi.github.io/R-D/
- Multi-hazard risk planning: https://m-amin-saleh-ahmadi.github.io/Risk/
- Coating / industrial QC: https://m-amin-saleh-ahmadi.github.io/QC/
- Civil Engineering Exam: https://m-amin-saleh-ahmadi.github.io/CEE/\n- Multi-Hazard Risk Planning: https://m-amin-saleh-ahmadi.github.io/MHRP/
- Fractal Systems Engineering Network: https://m-amin-saleh-ahmadi.github.io/Fractal/\n- MHRP Scientific Library: https://m-amin-saleh-ahmadi.github.io/MHRP/library/
- M.A.S.A. portal landing page: https://m-amin-saleh-ahmadi.github.io/masa/

## Repository boundaries

The public network contains seven websites. Fractal is maintained as the `Fractal/` subdirectory of the main repository; it is not a separate GitHub repository.

| Site | Canonical repository | Scope |
|---|---|---|
| Main | `m-amin-saleh-ahmadi.github.io` | Central engineering intelligence portal and integrated workspace |
| R-D | `R-D` | Research, multi-hazard science, resilience, GIS and computational research |
| Risk | `Risk` | Physics-informed risk screening, cascading scenarios and decision support |
| QC | `QC` | Coating, corrosion, surface preparation, inspection and engineering QC |
| CEE | `CEE` | Civil engineering exam preparation and educational worked solutions |\n| MHRP | `MHRP` | Global multi-hazard science, data, technologies, learning and impacts hub |
| Fractal | `m-amin-saleh-ahmadi.github.io/Fractal/` | Systems engineering, recursive decomposition, interdisciplinary integration, planning and decision intelligence |

## Maintenance rules

1. Keep the seven public websites within their stated technical scopes.
2. Use the central directory and consistent network navigation to connect them.
3. Preserve existing repository slugs and public URLs unless a deliberate migration plan is approved.
4. Do not mix coating QC content with disaster-risk research or civil-exam educational content.
5. Label preliminary models, illustrative examples and unvalidated calculations explicitly.
6. Treat empty duplicate repositories as candidates for later cleanup; do not delete or archive them without an explicit decision.
7. Keep this M.A.S.A. website-management work within GitHub and GitHub Pages; do not modify Cloudflare or external hosting.

## Repository inventory

The public site inventory and supporting repository classification are maintained in `sites.html`. Private automation and development repositories are not public websites and are listed separately there.


## Open data and integration policy

- Auditable integration register: [docs/DATA_INTEGRATION_REGISTER.md](docs/DATA_INTEGRATION_REGISTER.md)

The public Data Hub catalogs authoritative disaster, climate, geospatial, population, humanitarian, research and engineering-standard sources. It includes browser-side live demonstrations for public no-key endpoints (USGS earthquake GeoJSON, NASA EONET, World Bank Indicators and Open-Meteo). A successful browser request is a connectivity check, not scientific validation or an operational early-warning service.

Authenticated providers (for example Copernicus CDS, some NASA/NOAA products, EM-DAT and selected HDX services) require account credentials, tokens, license acceptance or dataset-specific approval. Never commit secrets to this public repository. GitHub Pages is static hosting; protected integrations, scheduled ingestion, durable databases, server-side processing and private credentials require an explicitly authorized backend or managed database. No external hosting or Cloudflare infrastructure is changed by this repository workflow.
