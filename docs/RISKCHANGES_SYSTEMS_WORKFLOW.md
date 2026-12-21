# M.A.S.A. RiskChanges-Inspired Systems Workflow

## Purpose and relationship to RiskChanges

This is an original M.A.S.A. workflow informed by the documented RiskChanges Spatial Decision Support System (SDSS). It is not a copy of the RiskChanges application, its Python services, vulnerability database or production algorithms.

RiskChanges is documented as a dynamic, local-level multi-hazard SDSS with data management, exposure, loss, risk, spatial analysis and comparison of current/future risk-reduction alternatives. This M.A.S.A. implementation turns those concepts into a sequential, auditable systems-engineering workflow and adds governance, data-quality gates, implementation planning and monitoring feedback.

References:
- https://sdss-documentation.readthedocs.io/en/latest/general_intro.html
- https://sdss-documentation.readthedocs.io/en/latest/methodology_risk.html
- https://sdss-documentation.readthedocs.io/en/latest/beginners-guide.html
- https://www.charim.net/use_case/46

## End-to-end sequence

~~~mermaid
flowchart TD
 A[1 Requirements and governance] --> B[2 Data governance and GIS readiness]
 B --> C[3 Hazard scenarios and intensity]
 C --> D[4 Elements-at-risk and exposure inventory]
 D --> E[5 Vulnerability, fragility and capacity]
 E --> F[6 Exposure overlay and scenario loss]
 F --> G[7 Risk curves and AAL by hazard]
 G --> H[8 Alternatives and future scenarios]
 H --> I[9 CBA and multi-criteria decision]
 I --> J[10 Implementation and monitoring]
 J -->|Updated observations and performance| B
~~~

Each stage has a contract: required inputs, validation, method note, output and downstream consumer. Editing an upstream input invalidates all downstream outputs. Monitoring updates the data foundation and triggers a new assessment cycle.

## Stage contracts

| Stage | Required input | Output | Downstream use |
|---|---|---|---|
| 1 Requirements | Decision, users, boundary, units, horizon, CRS | Study charter | Acceptance criteria |
| 2 Data/GIS | Dataset register, provenance, quality checks | Data manifest | Spatial processing |
| 3 Hazard | Hazard type, return period, AEP, intensity | Hazard scenario set | Exposure and loss |
| 4 Exposure | Population, buildings, assets, exposed fraction | Elements-at-risk summary | Loss calculation |
| 5 Vulnerability | Vulnerability, capacity, damage ratio, response curve | Impact-function parameters | Scenario loss |
| 6 Loss | Hazard scenarios, exposure, vulnerability | Scenario loss table | Risk curves |
| 7 Risk | Scenario loss by AEP | Hazard-specific AAL and combined screening AAL | Baseline risk |
| 8 Alternatives/futures | Baseline risk, CAPEX, effectiveness, functionality | Current/future residual risk | Appraisal |
| 9 Decision | Avoided risk, CAPEX, O&M, discount rate, MCDA weights | BCR and ranked alternatives | Trade-offs |
| 10 Delivery | Owner, work packages, KPIs, triggers, review cycle | Implementation plan | Feedback loop |

## Risk and AAL

For hazard-specific losses L_i at annual exceedance probabilities p_i, the browser engine uses trapezoidal integration, sorted by AEP and anchored at (0,0):

AAL_h ≈ Σ [(L_i + L_(i-1)) / 2] × (p_i − p_(i-1))

At least two return-period scenarios per hazard are required. AEP is checked against 1/T. Credibility depends on event sets, intensity fields, exposure, vulnerability functions and tail treatment.

The multi-hazard total is the sum of hazard-specific AAL values. An optional interaction uplift is a sensitivity assumption only. It is not a fitted copula, conditional event tree, compound-event model or physically based cascading model. Do not interpret it as calibrated dependence.

## Exposure and loss boundaries

The web form accepts aggregate exposure and a declared exposed fraction. It does not execute GIS overlay or raster zonal statistics. Spatial use requires valid hazard rasters/vectors and elements-at-risk geometries, harmonised CRS, topology checks, asset identifiers and aggregation by the selected administrative boundary.

Browser screening loss = exposed asset value × maximum damage ratio × intensity^exponent × effective vulnerability.

Effective vulnerability = vulnerability × (1 − capacity).

This is not a replacement for hazard-specific physical vulnerability curves.

## Alternatives, future conditions and appraisal

Future screening multiplier = hazard/climate multiplier × exposure-growth multiplier.

Future residual AAL = current AAL × (1 − risk-reduction fraction) × future multiplier.

The avoided annual loss for appraisal is calculated against the future baseline, so it includes the future hazard and exposure multipliers. The present-value factor assumes constant annual benefits. For discount rate d and n years:

PVF = [1 − (1 + d)^(-n)] / d; when d = 0, PVF = n.

Screening BCR = PV(avoided AAL) / PV(CAPEX + O&M). This does not include price escalation, benefit ramp-up, asset life, residual value, distributional welfare or parameter uncertainty.

MCDA scores are screening scores, not validated AHP, PROMETHEE, ELECTRE or global optimisation results. Weights must be elicited transparently and sensitivity-tested.

## Software architecture and clean-code rules

- assets/js/masa-riskchanges-workflow.js contains the new workflow implementation.
- assets/js/integrated-risk-system.js is retained as legacy source but is no longer loaded by index.html.
- State is schema-versioned under masa-riskchanges-workflow-v2.
- Existing study-frame values from masa-integrated-risk-v1 are migrated on first load; the legacy key is not deleted.
- Each stage has its own validation and calculation contract; shared helpers handle parsing, formatting, rendering and persistence.
- No API keys, private tokens or credentials are stored in the repository or exported state.
- JSON export is a local snapshot; it does not imply D1 synchronisation.

## Production integration roadmap

1. Replace aggregate exposure with geometry-backed Elements-at-Risk layers and spatial overlay.
2. Add versioned vulnerability curves keyed by hazard, intensity measure and asset class.
3. Add validated event sets, hazard-specific loss curves and tail treatment.
4. Represent compound, triggered and cascading events through explicit conditional models, not a generic uplift.
5. Connect a separately deployed GIS/risk compute service with versioned input/output schemas.
6. Persist datasets, model runs, loss results, decisions and work packages to D1 only after authenticated API integration tests.
7. Add user roles, audit trails, review gates and scheduled KPI updates.

## Decision-use disclaimer

The current browser implementation is a guided screening and systems-planning tool. It does not run the RiskChanges backend, produce authoritative hazard maps, execute spatial exposure overlays, calibrate fragility functions, validate AAL estimates, or approve engineering and public investment decisions.


## Shared M.A.S.A. systems data contract (v1)

The static website now has a browser-side integration bus in \`assets/js/masa-system-integration.js\`. It is a typed-by-convention event contract, not a remote database.

### Connected hand-offs

- Geospatial Data Hub AOI drawing publishes \`aoi\`; the workflow records the geometry and boundary reference.
- Geospatial Data Hub vector imports publish \`layer\`; the workflow adds the layer to its dataset register.
- GIS Spatial Analysis hazard and exposure file inputs publish their GeoJSON payloads.
- GIS Spatial Analysis overlay publishes feature totals and the affected-feature share; the workflow imports the share as a screening exposure fraction and explicitly records that it is a binary feature-count result.
- RiskChanges Engine can use the shared hazard and exposure GeoJSON when its own file inputs are empty.
- RiskChanges Engine exposure and loss outputs publish result events for the shared lineage and workflow.

### Data flow

\`\`\`mermaid
flowchart TD
 AOI[Geospatial Data Hub AOI] --> BUS[Shared browser data contract]
 LAYERS[Hub vector layers] --> BUS
 GIS[GIS hazard and exposure imports] --> BUS
 BUS --> WF[10-stage sequential workflow]
 BUS --> RISK[RiskChanges vector engine]
 GIS --> OVERLAY[Spatial overlay]
 OVERLAY --> BUS
 RISK --> RESULTS[Exposure and loss results]
 RESULTS --> BUS
 BUS --> TRACE[Local lineage and audit snapshot]
\`\`\`

### State and boundaries

- Browser state is stored under \`masa-system-data-contract-v1\`; workflow state remains under \`masa-riskchanges-workflow-v2\`.
- Data hand-offs are local to the current browser profile. They do not synchronise between devices or users.
- The integration bus does not upload data to a server and does not create database credentials.
- GeoJSON is retained in browser storage only when browser quota and serialisation permit; large datasets should remain in files and be re-imported.
- The GIS overlay's affected share is a feature-count share. It must not be interpreted as fractional building area, asset value, population, or calibrated risk.
- Raster processing, hazard probability generation, vulnerability calibration, copula/conditional dependence, cascading-event simulation and production-grade RiskChanges equivalence are not provided by this static integration.
- The existing API registry and its private token field remain separate. No Cloudflare, database, server, hosting or credential configuration was changed as part of this GitHub Pages integration.
