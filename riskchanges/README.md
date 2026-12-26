# RiskChanges — M.A.S.A. GitHub Pages implementation

This directory contains a browser-side adaptation of the analytical workflow from the upstream **RiskChanges** project.

- Upstream source: https://github.com/RiskChanges/RiskChanges
- Upstream documentation: https://sdss-documentation.readthedocs.io/en/latest/
- Upstream version inspected: 2.1.2
- Original authors identified in upstream metadata: Ashok Dahal and Tek Kshetri
- Live site: https://m-amin-saleh-ahmadi.github.io/riskchanges/

## Implemented browser workflow

1. **Project data management** — import hazard GeoJSON, zipped Shapefile or single-band GeoTIFF, Elements-at-Risk GeoJSON or zipped Shapefile, administrative boundary GeoJSON or zipped Shapefile, and vulnerability CSV.
2. **Exposure** — spatial overlap of hazard polygons with point, line and polygon assets. Polygon exposure uses intersection-area ratio; line exposure uses sampled in-polygon length fraction; point exposure uses point-in-polygon.
3. **Loss estimation** — linear interpolation of vulnerability/damage-ratio curves and calculation of physical/economic, population, geometry or count losses.
4. **Risk assessment** — Average Annual Loss using the Dutch Method and multiple return-period loss scenarios.
5. **Multi-hazard risk** — implements the upstream interaction labels: independent, compounding, cascading, coupled and conditional. Current upstream functions use additive aggregation for independent/conditional, maximum loss for coupled, and a maximum-cost cap for compounding/cascading. The upstream computeMulRisk applies hazard weights for cascading and conditional interactions; the browser implementation follows that distinction.
6. **Multi-element risk** — combines element-level AAL values.
7. **Administrative aggregation** — assigns asset representative points to administrative polygons and sums AAL.
8. **Cost-benefit analysis** — discounted NPV and BCR using user-entered avoided-loss effectiveness, capital cost, maintenance, analysis period and discount rate.
9. **Spatial visualization** — Leaflet map overlays for vector hazards, elements-at-risk, administrative boundaries and asset AAL values.
10. **CSV outputs and JSON project export** — export intermediate and final result tables and a project-state JSON file.

## Input specifications

### Hazard input (GeoJSON, zipped Shapefile or GeoTIFF)
- Vector hazards: polygon or multipolygon geometry; intensity field named by the form setting.
- Raster hazards: single-band GeoTIFF with georeferencing in WGS84 / EPSG:4326. Raster values are sampled at asset points, sampled along lines, or counted at raster cell centres within polygons.

### Hazard GeoJSON
- Feature geometry: polygon or multipolygon.
- Feature property named by the Intensity attribute field in the form (default intensity); fallback property names intensity, class, or value.
- Hazard type, subtype, intensity unit, return period, representation year and scenario are specified in the upload form.

### Elements-at-Risk GeoJSON or zipped Shapefile
- Feature geometry: point, multipoint, line, multiline, polygon or multipolygon.
- Stable identifier: id, ID, fid, FID, or OBJECTID (otherwise feature order is used).
- Asset value fields: cost, value, asset_value, or replacement_cost.
- Population fields: population or pop.
- Geometry quantity fields: area, length, or areaOrLen.
- Set the asset type/subtype in the upload form.

### Vulnerability CSV
Required columns: hazard_type, asset_type, intensity, damage_ratio.

Use * for a generic hazard or asset class. damage_ratio should be in the interval [0,1]. Example:

| hazard_type | asset_type | intensity | damage_ratio |
|---|---|---:|---:|
| Flood | Building | 0.0 | 0.00 |
| Flood | Building | 0.5 | 0.10 |
| Flood | Building | 1.0 | 0.35 |
| Flood | Building | 2.0 | 0.80 |

## Technical constraints — GitHub Pages

GitHub Pages serves static files. It does not execute PHP, Java, Python, PostgreSQL/PostGIS, GDAL or server-side code. This implementation therefore runs in the browser with JavaScript and the Turf.js spatial library.

This is **not a complete one-to-one port of the entire RiskChanges SDSS**. The upstream platform includes database-backed data management, OGC services, raster workflows, GDAL/Rasterio processing, server persistence, authentication and other functionality that cannot be reproduced merely by publishing static files. This release supports GeoJSON, zipped Shapefile, single-band GeoTIFF hazard rasters and CSV vulnerability curves. Raster processing is browser-side sampling and is not a full GDAL/Rasterio equivalent; the current raster safety limits are two million cells per uploaded raster and 200,000 cells per asset window. Shapefile input is converted by shpjs to GeoJSON; GeoTIFF and vector coordinates must align in WGS84 (EPSG:4326). OGC WFS/WCS, PostGIS, full GDAL reprojection and exact upstream spatial aggregation parity are not available. Reproject and validate input layers before analysis.

The upstream ComputeMultiHazardRisk.py source has a number of assumptions and legacy code paths. The browser implementation uses observed common return periods and does not reproduce the upstream linear extension/interpolation routine for hazard loss curves. It does not add probabilistic dependence modelling, event trees or copulas that are not in those functions. The current CBA is an indicative module and must be calibrated with project-specific economic assumptions.

## Excel workbook export\n\nUse **EXPORT EXCEL WORKBOOK** to generate `MASA-RiskChanges-Full-Analytical-Report.xlsx` from the current browser project. The workbook contains project dashboard metrics; hazard metadata; original vector geometries and properties; administrative boundaries; vulnerability curves; complete exposure and loss records; recomputed-loss formula checks; return-period loss curves; single- and multi-hazard AAL outputs; multi-hazard scenario details; multi-element and administrative aggregation; CBA inputs and formula audit; methodology/QA notes; automated data-quality checks; and embedded PNG charts generated from the project's actual records. Raw raster cells are exported in partitioned worksheets, and large tables are split across worksheets before Excel's row limit. ExcelJS and Chart.js are loaded from public CDNs, so internet access is required. Empty analysis outputs are not fabricated; if a module has not been run, its results are absent and identified in the workbook. The file size depends on the real project inputs, raster cell count, geometries and calculation outputs; it is not artificially padded. CSV exports remain available as a fallback.\n\n## Validation checklist before engineering use

- Confirm CRS and units for every layer.\n- Confirm hazard polygons do not overlap in a way that double-counts the same asset exposure; current feature-by-feature vector overlay can emit multiple records for overlapping hazard polygons.\n- Confirm the asset metric and cost/population fields are appropriate for the selected loss metric.\n- Confirm all return-period scenarios are comparable in year, climate scenario and probability basis.
- Validate topology, geometry validity, unique asset identifiers and required attributes.
- Confirm hazard intensity field and return period metadata.
- Confirm vulnerability curves match the hazard subtype, asset class, intensity type and units.
- Use at least two return periods per asset and hazard for AAL.
- Compare a small test dataset against the upstream Python implementation before relying on project outputs.
- Independently review all results before operational or regulatory decisions.

## Attribution and license

Adapted from RiskChanges by Ashok Dahal and Tek Kshetri. The upstream README states **Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported**. The upstream setup.py metadata separately declares CC BY 4.0, so the upstream repository contains a license inconsistency. This implementation retains attribution and does not claim ownership of the original project. Confirm licensing terms with the copyright holders before redistribution or commercial use.


## Probabilistic multi-hazard engine (new)

The separate `engine.js` module adds a seeded annual-maximum Gaussian-copula Monte Carlo model, exposed in the Multi-hazard module by `probabilistic-ui.js`.

- Marginal input: per-asset, per-hazard loss curves assembled from the uploaded loss results and their return periods.
- Dependence: user-entered equicorrelation of latent Gaussian variables; the engine checks positive definiteness.
- Simulation: user-entered iteration count (1,000–500,000), integer seed and loss coefficient of variation (CV).
- Loss uncertainty: optional mean-preserving lognormal multiplicative uncertainty with the entered CV.
- Outputs: simulation mean annual aggregate loss, standard deviation, empirical 95% simulation interval, hazard-level mean contributions and empirical PML at 10, 20, 50, 100, 200 and 500 years.
- Marginal interpolation: linear interpolation in annual exceedance-probability space between input return-period scenarios.
- Tail: power-law extrapolation beyond the largest supplied return period, fitted from the last two positive loss points. The engine rejects a tail exponent greater than or equal to one because the implied mean loss is non-finite.
- Validation: monotonic loss curves, duplicate return periods, positive-definite correlation, explicit parameter checks and deterministic seeded regression tests.

**Interpretation and limitations:** this is a materially more explicit probabilistic calculation than the legacy heuristic interaction selector, but it is not a universal multi-hazard model. Equicorrelation is a strong simplifying assumption; latent Gaussian correlation is not the Pearson correlation of losses. It does not infer conditional triggering, event-tree sequences, spatially varying dependence, common-cause rates, time-varying climate distributions or hazard-specific copula families. The 95% interval describes simulation variability under the specified model and is not a complete epistemic uncertainty interval. Calibration against joint historical events and independent benchmark data is required before engineering use. The legacy interaction methods remain available and are not silently reinterpreted as probabilistic dependence models.
