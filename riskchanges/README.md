# RiskChanges — M.A.S.A. GitHub Pages implementation

This directory contains a browser-side adaptation of the analytical workflow from the upstream **RiskChanges** project.

- Upstream source: https://github.com/RiskChanges/RiskChanges
- Upstream documentation: https://sdss-documentation.readthedocs.io/en/latest/
- Upstream version inspected: 2.1.2
- Original authors identified in upstream metadata: Ashok Dahal and Tek Kshetri
- Live site: https://m-amin-saleh-ahmadi.github.io/riskchanges/

## Implemented browser workflow

1. **Project data management** — import hazard GeoJSON, Elements-at-Risk GeoJSON, administrative boundary GeoJSON and vulnerability CSV.
2. **Exposure** — spatial overlap of hazard polygons with point, line and polygon assets. Polygon exposure uses intersection-area ratio; line exposure uses sampled in-polygon length fraction; point exposure uses point-in-polygon.
3. **Loss estimation** — linear interpolation of vulnerability/damage-ratio curves and calculation of physical/economic, population, geometry or count losses.
4. **Risk assessment** — Average Annual Loss using the Dutch Method and multiple return-period loss scenarios.
5. **Multi-hazard risk** — implements the upstream interaction labels: independent, compounding, cascading, coupled and conditional. Current upstream functions use additive aggregation for independent/conditional, maximum loss for coupled, and a maximum-cost cap for compounding/cascading.
6. **Multi-element risk** — combines element-level AAL values.
7. **Administrative aggregation** — assigns asset representative points to administrative polygons and sums AAL.
8. **Cost-benefit analysis** — discounted NPV and BCR using user-entered avoided-loss effectiveness, capital cost, maintenance, analysis period and discount rate.
9. **CSV outputs and JSON project export** — export intermediate and final result tables and a project-state JSON file.

## Input specifications

### Hazard GeoJSON
- Feature geometry: polygon or multipolygon.
- Feature property named by the Intensity attribute field in the form (default intensity); fallback property names intensity, class, or value.
- Hazard type, subtype, intensity unit, return period, representation year and scenario are specified in the upload form.

### Elements-at-Risk GeoJSON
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

This is **not yet a complete one-to-one port of the entire RiskChanges SDSS**. The upstream platform includes database-backed data management, OGC services, raster workflows, GDAL/Rasterio processing, server persistence, authentication and other functionality that cannot be reproduced merely by publishing static files. This release currently supports GeoJSON and CSV; it does not yet support GeoTIFF or zipped Shapefile input, raster hazard extraction, OGC WFS/WCS, PostGIS, or full upstream spatial aggregation parity. All layers must use the same CRS. The browser overlay uses polygon hazard features; reproject and validate input layers before analysis.

The upstream ComputeMultiHazardRisk.py source has a number of assumptions and legacy code paths. The browser implementation reproduces the visible combination rules, but it does not add probabilistic dependence modelling, event trees or copulas that are not in those functions. The current CBA is an indicative module and must be calibrated with project-specific economic assumptions.

## Validation checklist before engineering use

- Confirm CRS and units for every layer.
- Validate topology, geometry validity, unique asset identifiers and required attributes.
- Confirm hazard intensity field and return period metadata.
- Confirm vulnerability curves match the hazard subtype, asset class, intensity type and units.
- Use at least two return periods per asset and hazard for AAL.
- Compare a small test dataset against the upstream Python implementation before relying on project outputs.
- Independently review all results before operational or regulatory decisions.

## Attribution and license

Adapted from RiskChanges by Ashok Dahal and Tek Kshetri. The upstream README states **Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported**. The upstream setup.py metadata separately declares CC BY 4.0, so the upstream repository contains a license inconsistency. This implementation retains attribution and does not claim ownership of the original project. Confirm licensing terms with the copyright holders before redistribution or commercial use.
