# M.A.S.A. Zero-Upload Geospatial Intelligence Architecture

## Product rule
The normal user workflow must never require a file, dataset, map, shapefile, GeoTIFF, spreadsheet, or externally prepared geometry to be uploaded or imported. Users provide only numerical study parameters and explicit analytical choices (for example latitude, longitude, radius, hazard family and time window). The platform generates its AOI and retrieves supported public observations automatically.

This is a zero-user-upload design, not a claim that geospatial science can operate without source data or that public data providers are no longer external dependencies.

## Implemented zero-upload workflow
1. User enters numeric latitude/longitude, radius, hazard family and time window.
2. Turf.js generates a geodesic study-area polygon.
3. USGS FDSN GeoJSON is queried for earthquakes in the study time window and bounding box; results are then filtered by radial distance.
4. NASA EONET is queried for supported event categories (wildfire, volcano and severe storm); event geometries are reduced to representative points and filtered to the study radius.
5. Open-Meteo historical archive is queried for precipitation indicators at the study coordinate when the flood/weather option is selected.
6. Results are rendered in MapLibre 2D or Cesium 3D and automatically published to the existing M.A.S.A. browser study store when available.
7. The study AOI and hazard observations can be handed to the other M.A.S.A. modules through the existing data bus.

## User inputs
- Latitude and longitude (decimal degrees).
- Study radius (1–500 km).
- Hazard family (supported options only).
- Time window (24 hours, 7 days, 30 days).

No file picker or manual layer import is part of the standard geospatial engine interface.

## Data sources and limitations
- USGS Earthquake Catalog: public event catalogue; the query uses a minimum magnitude threshold and a study bounding box, followed by radius filtering.
- NASA EONET: public natural-event catalogue. Only supported event categories are included; not every event category is a hazard model.
- Open-Meteo Archive: historical weather/precipitation indicators, not a flood inundation model or authoritative hydrological warning.
- OpenFreeMap basemap and OpenStreetMap tiles: map visualization only; tile availability, attribution and provider policies apply.

Source availability, rate limits, CORS, network access, geographic coverage and historical completeness can vary. Failed sources are reported individually; missing source data must never be silently represented as zero hazard.

## Important scientific boundaries
- A geocoded point/radius AOI is an analytical convenience, not a cadastral or administrative boundary.
- Earthquake catalogue counts and event magnitudes are not probabilistic seismic hazard analysis.
- Precipitation totals are not flood depth, discharge, return period or inundation extent.
- NASA EONET event points are screening locations, not exposure or loss footprints.
- The current system is a research/screening workspace, not a certified operational early-warning system.
- A model must distinguish observed, derived, simulated and unavailable values and preserve source, timestamp, units and method lineage.

## Interoperability
- MapLibre GL JS: 2D renderer.
- CesiumJS: 3D globe renderer, currently ellipsoid terrain without a Cesium ion token.
- Turf.js: geodesic AOI generation, spatial filtering and area/buffer calculations.
- PROJ/proj4: coordinate transformation capability is available as a library; transformation workflows must explicitly declare source and target CRS before being enabled.
- PMTiles: library loaded for a future configured tileset workflow.
- GeoLibre: companion full GIS application; not embedded as a JavaScript SDK.
- deck.gl, DuckDB-WASM Spatial, GDAL and Rust/WASM: documented extension targets, not represented as active engines until implemented, built and tested.

## Storage and privacy
The current browser data bus persists metadata in localStorage and feature payloads in IndexedDB for the same origin and browser profile. This is not a shared server database and does not synchronize between devices. The user can use the engine without uploading a file, but study results are not guaranteed to persist across browsers or devices.

## GitHub Pages boundary
GitHub Pages is static hosting. It cannot safely hold private credentials, run persistent server-side ingestion, guarantee scheduled collection or host a durable multi-user geospatial database. The current public API workflow is browser-to-provider. A future backend may be added for caching, scheduled ingestion, reproducible model execution and durable shared storage, but it must not make user file upload a prerequisite.

## Acceptance criteria
- No file input or upload/import control in the normal user interface.
- Every study can be initiated from numeric parameters alone.
- AOI generation works without a remote geometry file.
- Source failures are surfaced and never silently replaced by zero values.
- Source, time window, units and processing method are retained with each result.
- 2D and 3D views use the same generated study geometry and observations.
- Scientific outputs are labelled according to their evidence level.
