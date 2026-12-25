# M.A.S.A. Open-Source Engineering Platform — Execution Roadmap

**Status:** Approved execution baseline / audit-first  
**Hosting constraint:** GitHub repositories + GitHub Pages only  
**Runtime constraint:** Static browser execution; no dedicated server, paid hosting, or secret-bearing client integration  
**Scope:** Shared foundation for Main, R&D, Risk, MHRP, QC, CEE, and the Fractal subdirectory  
**Repository preservation:** Existing repositories, public URLs, site boundaries, and working calculators must be preserved.

## 1. Non-negotiable delivery rules

1. Do not delete, rename, archive, or merge existing repositories.
2. Do not change existing public Pages URLs or repository slugs.
3. Do not replace working calculators or scientific content without equivalent regression tests.
4. Work on feature branches and use pull requests; do not push unreviewed changes directly to production branches.
5. Every dependency requires a licence, maintenance, browser-compatibility, bundle-size, security, and attribution review.
6. No secrets, private API keys, OAuth client secrets, or privileged tokens may be placed in browser code or public repositories.
7. Every scientific model must disclose equations, assumptions, units, data provenance, validation status, and limitations.
8. GitHub Pages remains the deployment target. Server-only features are out of scope unless redesigned as browser-side functionality or a permitted public API integration.

## 2. Initial repository inventory

| Repository / site | Current role | Audit evidence observed | Planned responsibility |
|---|---|---|---|
| `m-amin-saleh-ahmadi.github.io` | Main portal and shared platform | Existing platform-quality, security, Pages, geospatial and RiskChanges tests; Turf dependency; existing GIS/risk modules | Shared contracts, browser libraries, documentation, test fixtures and release governance |
| `R-D` | Research and geospatial engineering | Existing framework and GIS validation; Pages workflow | Research modules, geospatial demonstrations, reproducible methods |
| `Risk` | Risk modelling and decision support | Existing model regression and validation tests | Risk, uncertainty, cascade screening, MCDA and optimization |
| `MHRP` | Knowledge and impacts hub | Next.js static export configured with `output: "export"`, `basePath: "/MHRP"` for Pages; feed refresh workflow | Static knowledge portal and curated data discovery |
| `QC` | Coating and engineering quality control | Existing coating, engineering, steel and science-lab numerical tests | Coatings, geometry, inspection, statistical QC and reports |
| `CEE` | Civil engineering exam learning | Existing question-bank validation and JavaScript checks | Exam engine, learning content, calculators and standards references |
| `Fractal/` in Main | Systems and complexity | Main repository documents it as a subdirectory, not a separate repository | Systems thinking, network analysis and decision intelligence |

This is a repository-level first-pass audit, not a claim that every source file, dependency, deployed page, or numerical model has been fully reviewed.

## 3. Shared foundation architecture

The shared foundation is implemented as versioned, browser-compatible modules. It must not turn each website into one monolithic application.

### Proposed module families

- `scientific-computing`: numerical utilities, unit conversion, statistics, matrix helpers, validated browser-side scientific routines.
- `geospatial`: GeoJSON contracts, CRS metadata, geometry validation, spatial operations, raster metadata and map adapters.
- `hydrology`: reusable hydrology and hydraulics equations with explicit validity domains.
- `remote-sensing`: STAC metadata, imagery provenance, indices and browser-compatible raster workflows.
- `ai-ml`: ONNX Runtime Web and Transformers.js adapters, model cards and inference constraints.
- `physics-informed-ml`: experiment interfaces and validated surrogate-model contracts; no claim of PDE-solving PINN unless implemented and validated.
- `mcda-optimization`: normalization, weighting, AHP, TOPSIS, PROMETHEE, ELECTRE, VIKOR, Pareto and sensitivity-analysis modules where technically portable.
- `engineering`: finite-element and engineering solver interfaces, unit-aware inputs and numerical regression fixtures.
- `coatings`: reusable coating-specific primitives consumed only by QC.
- `visualization`: charts, tables, SVG diagrams and accessible report components.
- `data-connectors`: public, CORS-permitted feeds and static dataset manifests; no credentialed private APIs.
- `reporting`: reproducible calculation records and CSV/JSON/print exports.

### Candidate technologies to evaluate, not blindly install

| Area | Candidates | Integration gate |
|---|---|---|
| Browser Python | Pyodide | Package availability, load size, worker isolation and supported packages |
| Browser SQL | DuckDB-Wasm | Spatial extension compatibility, memory limits and file sizes |
| GIS | MapLibre GL JS, OpenLayers, Turf.js, deck.gl, CesiumJS | Licence, rendering performance, CRS correctness and data-source terms |
| ML inference | ONNX Runtime Web, Transformers.js | Model licence, supported operators, hardware and model-size constraints |
| Charts and diagrams | Plotly.js, Apache ECharts, MathJax, Mermaid | Accessibility, bundle size, formula fidelity and export |
| Scientific methods | SciPy-derived algorithms, SALib, PyMCDM, pymoo | Browser portability, transitive licences and reference benchmarks |
| Earth observation models | Prithvi, TerraMind and other Hugging Face models | Exact model-card licence, weights availability, compute, provenance and validation |
| Engineering solvers | FEAScript, PORTICO and selected solver ports | Independent numerical benchmarks and clear design-use limitations |

Upstream Python packages are not automatically browser-compatible. Pyodide support or a deliberate JavaScript/WASM port must be demonstrated before adoption. Heavy training, large raster processing, full hydrodynamic simulations and server-only APIs are not represented as GitHub Pages capabilities.

## 4. Workstreams and deliverables

### WS0 — Audit, preservation and baseline
- Inventory all repository files, workflows, package manifests, dependencies, licences, Pages settings, data sources and tests.
- Record default branch and baseline commit for each repository.
- Run existing validation workflows and classify failures as baseline, dependency-update, or introduced.
- Identify duplicate libraries and existing functionality before adding alternatives.
- Produce a dependency and licence register plus a compatibility matrix.

**Exit gate:** signed-off inventory, baseline test report, no unexplained destructive changes.

### WS1 — Shared contracts and tooling
- Define common module format, versioning, naming, error handling and browser support.
- Define unit-aware input/output contracts and GeoJSON/CRS metadata conventions.
- Add shared test fixtures and numerical reference cases.
- Choose distribution strategy: versioned ES modules copied or published as static assets without introducing a runtime server.
- Add provenance and model-card templates.

**Exit gate:** a small shared module consumed by at least two sites with reproducible tests and no broken Pages paths.

### WS2 — Scientific computing and visualization
- Build unit conversion, validation, statistics and numerical helpers.
- Standardize charts, tables, equations, SVG schematics and export formats.
- Add calculation trace records: inputs, units, equation, assumptions, output and software version.

**Exit gate:** reference-value tests, dimensional checks, mobile browser checks and accessible UI.

### WS3 — Geospatial and earth observation
- Implement shared GeoJSON validation, geometry operations and map adapters.
- Evaluate MapLibre, OpenLayers, Turf, DuckDB-Wasm and Cesium independently.
- Support file-size limits and user-visible processing status.
- Integrate public data only with source, timestamp, licence, CRS and attribution.
- Evaluate Sentinel/STAC and satellite-model workflows with small reproducible samples.

**Exit gate:** known-answer geometry tests, CRS tests, sample-data provenance and browser performance measurements.

### WS4 — AI/ML and model evaluation
- Evaluate ONNX Runtime Web and Transformers.js on representative target devices.
- Add model cards containing publisher, model revision, licence, input/output schema, data provenance, intended use and limitations.
- Evaluate selected Prithvi/TerraMind-family models using small samples and reproducible metrics.
- Keep model inference optional and disclose memory, network and hardware requirements.

**Exit gate:** licence verified, model revision pinned, reproducible evaluation and graceful fallback when model loading fails.

### WS5 — Domain engines (parallel)
- R&D/MHRE: geospatial risk, hydrology, exposure, vulnerability, uncertainty and reproducibility.
- Risk: risk functions, cascade scenarios, AAL/EAL integration, MCDA, sensitivity and optimization.
- MHRP: static knowledge catalogue, public-feed provenance, research and opportunity discovery.
- QC: retain existing calculators; expand geometry, coatings, inspection, statistical QC and controlled reports.
- CEE: preserve exam workflows; expand validated question schemas, explanations, standards references and calculators.
- Fractal: systems diagrams, network metrics and scenario reasoning.

**Exit gate:** each domain has separate tests, domain-specific documentation and no scope leakage between sites.

### WS6 — Release, deployment and operations
- Keep independent GitHub Pages deployments for every existing site.
- Pin dependencies and review automated updates before merge.
- Run syntax, unit, integration-contract, link, security and build checks on pull requests.
- Deploy only after required checks pass.
- Maintain rollback instructions and release notes.

**Exit gate:** all target sites build and deploy from their own repositories without requiring an always-on server.

## 5. Implementation sequence

| Phase | Work | Priority | Completion evidence |
|---|---|---|---|
| P0 | Repository and deployment audit | Critical | Inventory and baseline report |
| P1 | Shared contracts and tooling | Critical | Cross-site module proof |
| P2 | Scientific computing and visualization | High | Unit-tested shared package |
| P3 | GIS and data foundation | High | Working browser GIS adapters |
| P4 | AI/ML browser evaluation | High | Model evaluation report |
| P5 | Parallel domain integrations | High | Per-site tested modules |
| P6 | Hardening and release | Critical | Green workflows and deployment verification |

Parallel work is allowed after P1 contracts are agreed. Domain-specific changes must not block preservation or deployment of unrelated sites.

## 6. Required quality gates

- **Correctness:** known-answer numerical tests, tolerance policy, dimensional analysis and edge cases.
- **Scientific validity:** source citation, equation, assumptions, validity domain, calibration and independent validation status.
- **Geospatial integrity:** CRS, axis order, geometry validity, NoData handling and source timestamp.
- **Security:** dependency review, no embedded secrets, safe file parsing and restrictive permissions.
- **Performance:** bundle budgets, lazy loading, worker use where appropriate and graceful degradation on mobile.
- **Accessibility:** keyboard navigation, readable contrast, labels, responsive layouts and bilingual text support where required.
- **Reproducibility:** pinned versions, input provenance, deterministic seeds where applicable and exportable calculation records.
- **Deployment:** each repository retains its own Pages workflow and public URL.

## 7. Known constraints and audit findings

1. Main repository already contains several overlapping GIS, risk, data and API modules. Reuse and consolidation must be assessed before adding new packages.
2. Main repository has a Turf dependency and existing quality workflows; it should be treated as the initial integration host, not rewritten.
3. MHRP already uses Next.js static export and a Pages-specific base path. Preserve this configuration and verify static output on every build.
4. MHRP's backend and any private integrations must not be assumed deployable on GitHub Pages.
5. QC has established numerical regression suites. New features must extend, not replace, them.
6. CEE has question-bank validation; content coverage and official-source verification remain separate from software correctness.
7. Existing CI failures on dependency-update pull requests must be triaged individually; they do not prove that the default-branch deployment is broken.
8. The earlier MHRP README mentions Vercel. This roadmap does not authorize Vercel deployment; GitHub Pages is the only publishing target.

## 8. First implementation tickets

1. Complete baseline audit of all seven public site locations and current workflows.
2. Create the dependency/licence/maintenance register for selected candidate libraries.
3. Define shared module conventions and cross-site import strategy.
4. Implement a minimal unit-aware scientific utility module with tests.
5. Implement shared visualization and report primitives.
6. Implement GeoJSON validation and common geospatial contracts.
7. Add integration examples in Main and R&D without changing their public routes.
8. Add browser compatibility and bundle-size checks.
9. Prepare domain-specific integration PRs for Risk, MHRP, QC, CEE and Fractal.
10. Verify Pages deployments and document rollback for every changed site.

## 9. Definition of done

The program is complete only when the shared foundation is used by multiple repositories, every adopted dependency has a recorded licence and pinned version, each module has tests and technical documentation, all seven site locations retain their established identity and URL, and all production deployments remain GitHub Pages static sites.
