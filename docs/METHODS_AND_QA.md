# M.A.S.A. Methods, Integration Boundaries & QA

## Deployment target
- Repository: `m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io`
- Branch: `main`
- Site type: GitHub Pages static site
- Build marker in the page footer: `e85b9fa` (feature commit; later hardening commits follow it)

## Protected existing engineering calculators
The six existing calculators remain in `index.html` and their control IDs are preserved:
- Rational method peak runoff: (Q = CiA/360), with (i) in mm/h and (A) in ha, result m³/s.
- Manning open-channel flow: (Q = AR^{2/3}S^{1/2}/n).
- Infinite-slope factor of safety under the stated simplified assumptions.
- Coating theoretical volume using area, DFT, volume solids and loss allowance.
- Return-period exceedance probability over independent stationary years.
- Hydrostatic pressure (p=\rho gh), displayed in kPa.

These are deterministic engineering calculators, not substitutes for code checks, calibrated hydraulic/geotechnical models, coating product qualification or professional design review.

## Risk model separation
1. The existing normalized composite score (100 P I E V_w (1-C)) is a screening/prioritization heuristic only. It is not a calibrated annual probability of loss or monetary risk model.
2. The new AAL calculator integrates a user-supplied loss-exceedance curve using trapezoidal integration over (p=1/T). Inputs must be non-increasing in loss as p increases (equivalently, loss must not decrease as return period increases).
3. The AAL curve uses (L(0)=0) as an explicit boundary condition. This is a simple tail assumption and may understate tail risk. Formal studies should use a justified tail model, adequate extreme-event points, uncertainty bounds and documented hazard frequency data.
4. The CBA tool calculates annual avoided loss, discounted avoided-loss benefits, discounted costs, NPV, BCR and simple payback under constant annual benefit/cost assumptions. It excludes indirect, social and ecosystem co-benefits unless monetized and entered separately.
5. The 4R module separately reports capacity dimensions and a time-integrated functionality recovery measure. Equal weighting and linear recovery are explicit simplifications.
6. The Monte Carlo module uses independent uniform marginal input distributions. Its stress uplift is a bounded sensitivity heuristic, not a copula, conditional dependence model or Bayesian posterior.

## RiskChanges, CLIMADA, InaSAFE and Sahana roles
- RiskChanges: spatial exposure, elements-at-risk, vulnerability, loss, return-period loss, AAL and cost-benefit comparison.
- CLIMADA: probabilistic hazard-event sets, exposure, impact functions, event impacts, expected annual impact and adaptation appraisal. Python runtime is required for actual CLIMADA execution.
- InaSAFE: scenario impact assessment combining one hazard scenario, exposure layers and a compatible impact function; suitable for affected people, buildings, roads and facilities and administrative summaries.
- Sahana EDEN: operational disaster information management (incidents, organizations, facilities, staff/volunteers, shelters, logistics, assets, inventories and requests).

**Current integration boundary:** the GitHub Pages site provides documented external links and a proposed data-exchange workflow. It does not currently host or authenticate to a Sahana EDEN server, execute the InaSAFE QGIS plugin, or invoke the CLIMADA Python package. Do not describe those systems as live API integrations until a backend, secure credentials, schemas and end-to-end tests are implemented.

## GIS and hazard-data limitations
- Leaflet renders a basemap, USGS earthquake event GeoJSON and NASA GIBS imagery/thermal/flood browse layers.
- NASA GIBS imagery layers are visualization products. They are not raw analysis-ready hazard grids or calibrated probabilistic hazard surfaces.
- MODIS flood observations are optical and can miss flooding under clouds, in narrow channels, in urban areas or outside satellite overpass times. Use SAR and authoritative depth grids where appropriate.
- GeoJSON import currently renders user features in the browser. It does not perform raster sampling, geometric intersection, reprojection, zonal statistics or exposure calculation.
- No global calibrated flood-depth, landslide susceptibility, drought return-period, cyclone wind or probabilistic seismic hazard raster catalogue is bundled with this static website.

## QA performed on repository source
- JavaScript parser check: passed.
- Duplicate HTML IDs: none detected.
- Script references to DOM IDs: no missing IDs detected.
- Preserved controls for all six engineering calculators: confirmed in source.
- AAL synthetic linear-curve numerical check: losses (L(p)=1000p) produced AAL = 500 (same currency units per year).
- NASA flood WMS layer name corrected to `MODIS_Combined_Flood_3-Day`; thermal anomaly layer names checked against NASA GIBS layer documentation.

## QA still required on the published site
The public GitHub Pages URL was browser-checked after the new commit and still served the previous build at that time. The new InaSAFE/Sahana and AAL/CBA modules were therefore not yet browser-tested on the public deployment. Re-run the functional browser tests only after the public page shows the new build marker `e85b9fa` (or later). A source-level syntax pass is not equivalent to an end-to-end browser test.

## Primary references
- RiskChanges methodology: https://sdss-documentation.readthedocs.io/en/latest/general_intro.html
- RiskChanges exposure: https://sdss-documentation.readthedocs.io/en/latest/methodology_exposure.html
- RiskChanges loss: https://sdss-documentation.readthedocs.io/en/latest/methodology_loss.html
- RiskChanges risk/AAL: https://sdss-documentation.readthedocs.io/en/latest/methodology_risk.html
- CLIMADA documentation: https://climada-python.readthedocs.io/en/stable/
- CLIMADA v1 paper: https://doi.org/10.5194/gmd-12-3085-2019
- InaSAFE: https://inasafe.org/
- InaSAFE impact functions: https://inasafe.org/manual/application-help/impact_functions/
- Sahana EDEN docs: https://sahana-eden.readthedocs.io/en/latest/
- Sahana EDEN source: https://github.com/sahana/eden
- NASA GIBS GIS access: https://nasa-gibs.github.io/gibs-api-docs/gis-usage/
- NASA MODIS flood product guidance: https://www.earthdata.nasa.gov/s3fs-public/2025-03/MCDWD_VCDWD_UserGuide_RevE_03.24.25.pdf
