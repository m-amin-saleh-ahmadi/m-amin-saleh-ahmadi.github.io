# M.A.S.A. Singular Control Hub

## Architecture
- The root GitHub Pages repository is the shared control plane for the M.A.S.A. website network.
- Six specialist Pages sites remain autonomous: R&D, Risk, MHRP, QC, CEE and the Fractal workspace.
- The recursive network tree and repository registry describe canonical site identity and dependencies.
- The dashboard reads the 12-hour discovery snapshot, curated source catalogue, source availability snapshot and fractal research taxonomy.

## Research intelligence pipeline
1. GitHub Actions runs every 12 hours (UTC).
2. The collector queries public scholarly metadata sources (OpenAlex, Crossref and arXiv) and region-localized Google News RSS discovery feeds (US/AU/NZ for academic opportunities and careers).
3. Academic opportunity and university-related job/news leads are constrained to the United States, Australia and New Zealand; a named eligible institution is required by the current allowlist.
4. Offline unit tests cover country allowlisting, date normalization, DOI/provenance fields and HTTPS-only records. The API health probe sends low-volume unauthenticated requests to selected public endpoints and writes `data/source-health.json`.
5. Generated records are marked discovery-only and publication_ready=false. Scholarly records preserve DOI, authors, publisher and publication type; peer-review status remains not_assessed unless independently verified. OpenAlex preprints and Crossref posted-content are classified as preprints, not journal articles. The workflow validates temporal, geographic and schema constraints.
6. Updates are staged on a dedicated branch and proposed through a pull request; the workflow does not merge a PR or publish social content.

## Curated source catalogue
`data/source-registry.json` contains scholarly indexes, preprint servers, research repositories, hazards, EO/geospatial, climate, population, humanitarian, standards and official news sources. Registry presence means curated discovery/documentation, not that every source is automatically harvested or monitored.

## Fractal research taxonomy
`data/research-taxonomy.json` maps each specialist site to relevant source categories and defines evidence-quality gates for DOI/provenance, dates, peer-review status, geospatial metadata, standards editions and licensing.

## API health semantics
`data/source-health.json` measures HTTP availability only for a selected subset of public APIs. It does not measure scientific validity, data completeness, correctness, freshness, licensing, or service-level guarantees. A healthy HTTP response is not a research quality endorsement.

## Evidence and governance
- Preserve canonical source URL, DOI/stable identifier, publisher/issuing agency, publication date and collection timestamp.
- Distinguish peer-reviewed articles, reviews, conference papers and preprints. Never infer peer review from index inclusion.
- Verify official university/employer pages, international eligibility, stipend, tuition, deadline and vacancy status before promoting opportunities.
- For geospatial data, inspect CRS, spatial/temporal resolution, version, processing level, nodata and uncertainty.
- For standards, display identifier, edition/year, publisher and access status; do not reproduce copyrighted standards.
- Respect API rate limits, terms, attribution and dataset licenses.
- No credentials in static pages, JSON or logs. Use GitHub Actions secrets only if an authenticated integration is later approved.
- No social post is published without explicit approval of the specific content.

## Hosting and operational constraints
- Public hosting target: GitHub Pages only.
- No Cloudflare, Vercel, Render or always-on backend dependency is intended.
- GitHub Actions is the scheduled collection/validation layer; GitHub Pages serves static JSON and HTML.
- Private repositories remain private; reserved empty repositories remain untouched.

## Current limitations
The dashboard is a static control plane, not a live orchestration backend. It does not claim live cross-repository writes, private repository introspection, transactional cross-site data synchronization, or real-time monitoring. Third-party GitHub App integrations must be disabled/excluded by the repository owner before merging while the GitHub Pages-only policy is in force.
