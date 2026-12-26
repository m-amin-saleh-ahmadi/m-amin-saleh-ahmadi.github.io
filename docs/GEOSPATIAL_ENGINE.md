# M.A.S.A. Geospatial and Multi-Hazard Engine

## Services

- Static research website: https://m-amin-saleh-ahmadi.github.io/
- Vercel serverless API: https://masa-geospatial-engine.vercel.app/api/health
- Render raster/risk API (free tier; deployment may sleep): https://masa-geospatial-raster-risk-api.onrender.com/health
- Machine-readable open-data catalogue: ../data/catalog.json
- CLIMADA notebook: ../notebooks/CLIMADA_end_to_end_colab.ipynb

## RiskChanges-compatible sequence

1. Supply hazard GeoJSON with polygons and an intensity attribute.
2. Supply elements-at-risk GeoJSON (points, lines, polygons) with asset values and asset classes.
3. Call POST /risk/exposure with hazard, elements_at_risk and intensity_field.
4. Call POST /risk/loss with the exposure result and a hazard/asset-specific vulnerability curve.
5. Repeat for multiple return-period scenarios, then call POST /risk/aal with comparable loss and return-period arrays.
6. Use POST /risk/aggregate for administrative aggregation and POST /risk/cba for baseline/alternative appraisal.
7. Use POST /risk/multihazard for multiple hazard curves. For dependent/cascading events supply explicit joint_events with annual_frequency, per-hazard losses and interaction_loss.
8. Use POST /risk/uncertainty for scalar uncertainty propagation. This is not a substitute for multivariate event-set uncertainty.

## Raster and vector processing

- POST /raster/metadata — GeoTIFF metadata.
- POST /raster/clip — AOI clip, GeoTIFF response.
- POST /raster/zonal — zone-level pixel statistics.
- POST /raster/sample — point sampling.
- POST /raster/reproject — raster reprojection.
- POST /vector/validate and POST /vector/reproject — vector checks and reprojection.
- POST /risk/aggregate — exposure/loss aggregation by administrative polygons.

Raster endpoints accept multipart form data. AOI and zones are GeoJSON in EPSG:4326. Upload limits are 100 MB and 80 million pixels; uploads are in-memory and not persisted.

## InaSAFE

POST /inasafe/scenario performs an InaSAFE-compatible hazard–exposure–impact-function scenario calculation. It is not the official InaSAFE QGIS plugin. The official plugin has its own impact-function library, QGIS integration, layer keywords, reporting and validation. Use the official QGIS plugin for full InaSAFE production workflows.

## CLIMADA

CLIMADA is a separate scientific Python framework. The notebook uses native CLIMADA HDF5 Hazard, Exposures and ImpactFuncSet objects and the official ImpactCalc workflow. CLIMADA dependencies are Conda-based; they are deliberately not bundled into the small free Render service. Use a dedicated Conda/Mamba environment (or Colab runtime with micromamba) and validate input schemas, units, frequencies and impact-function IDs.

## Sahana EDEN

Sahana EDEN is the emergency and humanitarian information-management system (organizations, facilities, volunteers, requests, logistics, inventories and operational mapping). It is not a hazard probability or loss model. Configure SAHANA_EDEN_URL and SAHANA_EDEN_TOKEN as private Render environment variables only after an authorized EDEN instance exists. The current endpoint reports connector configuration; it does not create or host an EDEN instance.

## Scientific and model governance

- All uploaded GeoJSON is assumed WGS84 (EPSG:4326); coordinate ranges do not prove CRS correctness.
- Polygon exposure fractions use equal-area EPSG:6933; line fractions use WGS84 geodesic length.
- Hazard intensity fields must be physically meaningful and use consistent units.
- Vulnerability curves must be specific to hazard type, intensity unit, region and asset taxonomy. Structural validation is not scientific validation.
- AAL uses trapezoidal integration with explicit endpoint assumptions (largest-return-period loss held to P=0; zero loss at P=1). Report sensitivity to these assumptions.
- Additive hazard-specific AAL does not represent dependent or cascading events. Use explicit joint event sets and avoid double-counting.
- CBA is deterministic and assumes constant annual avoided losses; include uncertainty, inflation/price year, residual value and non-market benefits where relevant.
- Free hosting has cold starts, small memory/CPU and no durable uploaded-file storage. Use managed persistent storage and a protected database only when required.

## Synthetic test inputs

The files in data/examples are synthetic fixtures for checking the workflow. They are not observed hazard, census, asset or administrative datasets and must never be used for real decisions.


## Expanded site-investigation workspace (December 2026)

The public website now includes:
- Multiple editable AOI polygons combined as a single Polygon/MultiPolygon for analysis; rectangle, polyline, circle and marker annotations remain available.
- Additional browser import paths for zipped Shapefile and GeoTIFF visualisation (dependent on third-party browser libraries); CSV and GeoJSON imports remain available.
- Spatial tools: centroid, convex hull, bounding box, simplify, geodesic area/length, point-in-AOI count, nearest point, AOI intersection and polygon union/dissolve.
- Google Earth Engine workbench with direct Code Editor, noncommercial access and dataset catalogue links; the selected drawn AOI can be inserted into a starter JavaScript script.
- Reproducible starter script at `gee/masa_site_investigation.js` for Sentinel-2 composite/NDVI, NASADEM terrain/slope, CHIRPS precipitation and JRC surface-water context.
- Direct AI/research tooling links (Colab, AI Studio, Hugging Face, Kaggle, NotebookLM, Elicit, Consensus, SciSpace, ResearchRabbit, Connected Papers, Semantic Scholar, OpenAlex, CORE and Zotero).
- Site suitability weighted screening and transparent future-risk/adaptation scenario arithmetic.

## Important implementation boundaries

- Google Earth Engine is linked as an external authenticated workspace. This site does not hold Earth Engine credentials, submit jobs to a user's account or automatically ingest/export GEE assets. Users must register, review access eligibility, run the script and export results themselves.
- The site-suitability index is a user-entered weighted screening score, not a validated AHP/MCDA model or a replacement for geotechnical, environmental, seismic or hydraulic design.
- The future-risk tool is a transparent multiplicative scenario calculator, not a climate projection or calibrated probabilistic forecast.
- GeoTIFF import in the browser is for map visualisation only. Raster clipping, zonal statistics and reprojection must use the separate Raster API; the service is free-tier, may sleep, enforces upload/pixel limits and does not persist uploaded files.
- Shapefile import expects a ZIP containing the required .shp/.shx/.dbf components. CRS is not inferred reliably; reproject to WGS84 before overlay unless the input pipeline explicitly handles projection.
- Geometry operations based on Turf.js use geographic coordinates. For engineering-grade area/distance, use a suitable projected CRS and validated geodesy/GIS software.
- AI provider links are free/freemium entry points, not guarantees of unlimited free usage. Verify current quotas, licensing, data retention and privacy terms.
- Multi-polygon AOIs are unioned for analysis; overlapping polygons may be dissolved into a MultiPolygon. Drawn lines, circles and markers are annotations, not automatically part of the AOI.

## Recommended study-site workflow

1. Define study boundary and alternatives; record coordinate reference system and boundary source.
2. Build a dated evidence inventory: DEM, slope, geology/soil, faults, rainfall, flood, seismicity, landslide, wildfire, drought/heat, land cover, population and critical facilities.
3. Derive terrain/remote-sensing indicators in GEE or QGIS; document scale, cloud masking, resampling, temporal window and uncertainty.
4. Create hazard-specific intensity/probability surfaces. Do not treat event points, satellite observations or generic basemaps as calibrated hazard probabilities.
5. Prepare elements-at-risk with exposure attributes, replacement values, population and service criticality.
6. Run spatial exposure, vulnerability/impact functions, loss and probabilistic risk; keep hazard-specific and joint-event assumptions explicit.
7. Compare site alternatives and risk-reduction measures using life-cycle costs, avoided losses, equity, environmental safeguards and residual risk.
8. Test future scenarios over 5–30 years; distinguish climate, exposure, vulnerability and cascading-system assumptions.
9. Validate with field surveys, authoritative agencies, historical events, expert elicitation and sensitivity/uncertainty analysis.
10. Archive inputs, code, provenance, licences, parameters, versions and reproducible outputs.

## Quality assurance checklist

- CRS and units validated; no silent axis-order or degree/metre confusion.
- Data dates, resolution, scale, nodata, coverage and licences recorded.
- Hazard intensity units and return periods checked.
- Exposure geometry and asset-value fields validated; duplicates/topology inspected.
- Vulnerability curves sourced, applicable to asset class/region and intensity range.
- Correlation and cascading dependencies not double-counted.
- Model endpoints, tail assumptions and uncertainty documented.
- Results independently spot-checked against GIS software and known test cases.
- Outputs marked screening, scenario, probabilistic or operational; never conflate these classes.


## December 2026 UI verification update

The public browser application now exposes:
- Four basemap choices: OpenStreetMap, Esri World Imagery, OpenTopoMap and USGS Topographic.
- NASA GIBS overlays for MODIS Terra/Aqua true colour, thermal anomalies, VIIRS active fires, observed flood extent, land-surface temperature and NDVI, subject to provider layer availability and date coverage.
- Custom HTTPS WMS and XYZ tile-template inputs. Verify service capabilities, CRS, CORS, attribution, legends, dates and terms before use.
- Multi-AOI drawing and editing: multiple polygons are unioned for analysis; rectangles, polylines, circles and markers can also be retained as annotations.
- Shapefile ZIP and GeoTIFF visual import paths. GeoTIFF visual rendering is not a substitute for raster analytics; Shapefile ZIP needs the associated sidecar files.
- Guided six-step workflow and direct links to Google Earth Engine, dataset records, open AI/research tools and GIS utilities.

A live browser smoke test confirmed that two AOI polygons remain simultaneously on the map. A separate live browser test confirmed the default site-screening result of 68.15/100 and the illustrative future-risk arithmetic: baseline 1,000,000; future 1,650,000; adapted future 1,072,500; nominal avoided loss 577,500. These are UI test values only, not a real site assessment or forecast.
