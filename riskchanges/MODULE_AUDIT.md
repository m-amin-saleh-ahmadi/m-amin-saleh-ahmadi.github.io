# RiskChanges module audit — M.A.S.A.

Audit baseline: browser implementation on GitHub Pages, branch `main`.
Upstream reference: https://github.com/RiskChanges/RiskChanges (Python SDSS; this is an adaptation, not a complete port).

## Module-by-module disposition

| Module | Current implementation | Audit disposition | Remaining material limitation |
|---|---|---|---|
| Data management | GeoJSON, zipped Shapefile, single-band GeoTIFF hazard rasters, vulnerability CSV, JSON project import/export | Input validation hardened; CSV parser now handles quoted commas, escaped quotes and embedded newlines | No persistent database, user accounts, OGC WFS/WCS or server-side ingestion; CRS reprojection is not performed |
| Exposure | Polygon hazards against point/multipoint/line/multiline/polygon/multipolygon assets; raster point extraction, line sampling and polygon cell-centre sampling | Functional browser implementation | Overlapping hazard polygons may create duplicate exposure records; line and raster sampling are approximations; polygon raster sampling is cell-centre based |
| Vulnerability / Loss | Linear interpolation of intensity-damage curves; cost, population, geometry and count metrics | CSV rows now reject nonnumeric intensity and damage ratios outside [0,1] | No uncertainty distributions or fragility-curve families; asset valuation semantics must be checked by the analyst |
| Single-hazard Risk | Dutch Method AAL from return-period loss scenarios | Formula regression test included | Requires at least two comparable return periods; no extrapolation to unobserved tails; scenarios are not harmonized automatically |
| Multi-hazard Risk | Independent, compounding, cascading, coupled and conditional combination modes; source-specific weighting and cap logic | Formula regression test included for multi-hazard AAL | Common return periods are required; no probability-dependence model, copula, event tree, conditional probability estimation or upstream curve interpolation/extrapolation |
| Multi-element aggregation | Sums AAL outputs by asset ID | Functional for the supplied output grouping | Does not implement all upstream aggregation hierarchies or dependency models |
| Administrative aggregation | Assigns asset representative points to administrative polygons | Functional simplified summary | Not exact area/length-weighted polygon overlay; line/polygon assets crossing multiple units can be misallocated |
| CBA | Discounted avoided-loss NPV and BCR | Functional indicative calculation | Effectiveness is user-specified; economic assumptions and treatment of maintenance/benefit streams require project-specific review |
| Spatial visualization | Leaflet vector hazard, asset and administrative layers; asset AAL popups | Functional vector map | Raster surfaces are not rendered as map tiles; basemap requires network access |
| Export | CSV result exports and JSON project export | Multi-sheet XLSX workbook with embedded Chart.js charts, raw vector geometries, chunked raster arrays, return-period scenario curves, loss recalculation formulas, AAL integration audit sheets, CBA formula sheet and automated data-quality checks | ExcelJS and Chart.js are loaded from CDNs; workbook size depends on actual project data and browser memory. Large text fields are split across columns; large row tables are split across worksheets. |

## Hardening changes in this audit

- Replaced the simplistic CSV parser with a quoted-field parser supporting commas, escaped double quotes and embedded line breaks.
- Added validation for positive hazard return periods and non-negative hazard weights.
- Added validation for numeric vulnerability intensities and damage ratios constrained to [0,1].
- Added browser Excel workbook export with separate sheets for source inputs, geometries, raster values, exposure, loss, return-period scenarios, risk, multi-hazard outputs, CBA and data-quality checks.\n- Added embedded charts for record counts, asset AAL, hazard loss, exposure, return-period loss, hazard AAL, multi-hazard interaction and CBA.\n- Added formula audit worksheets for loss recomputation, single-hazard AAL integration, multi-hazard AAL integration and CBA NPV/BCR.\n- Added chunked export of large geometry and raster JSON values to avoid Excel cell text limits.
- Added Node regression tests for CSV parsing, interpolation, single-hazard AAL and multi-hazard AAL.
- Added the regression test command to GitHub Actions validation.

## Regression test cases

| Test | Expected result |
|---|---|
| CSV preserves zero-valued intensity | Parsed value remains string "0" and is not dropped |
| CSV quoted comma | Comma remains inside the field |
| CSV embedded newline | Newline remains inside the field |
| CSV escaped quote | Doubled quote is decoded |
| CSV malformed quote | Parser throws an explicit error |
| Vulnerability interpolation at intensity 0.75 | 0.225 |
| Vulnerability below/above curve domain | Clamped to first/last damage ratio |
| Single-hazard AAL for losses [100, 500] and probabilities [0.1, 0.01] | 32 |
| Multi-hazard AAL for losses [100, 500] and probabilities [0.1, 0.01] | 37 |

## Release decision

The browser application is suitable as a **prototype / research decision-support interface** when the user validates input data and independently reviews results. It must not be described as a complete upstream RiskChanges reproduction or used as an unreviewed engineering/regulatory calculation engine. The limitations in the table are open parity and scientific-validation items, not cosmetic tasks.

GitHub Pages is static hosting. PHP, Java, Python, PostGIS and GDAL cannot execute server-side in this deployment. The current implementation is client-side JavaScript and uses external browser libraries.
