# M.A.S.A. Unified Open Geospatial Engine

## Purpose
A single browser workspace for interoperable 2D/3D map rendering, open geospatial formats and hand-off to the M.A.S.A. multi-hazard workflow. This is an additive integration; the existing Leaflet-based Data Hub and shared study bus remain available.

## Components and current integration status

| Component | Role | Status in this repository |
|---|---|---|
| MapLibre GL JS | Primary 2D vector map renderer | Loaded by `platform/geospatial-engine.html`; shared GeoJSON source |
| CesiumJS | 3D globe renderer | Loaded on demand when the 3D view is selected; ellipsoid terrain, no ion token |
| Turf.js | Browser-side geodesic area, line length and buffer operations | Active |
| shpjs | Shapefile ZIP to GeoJSON import | Active import path |
| GeoTIFF.js | GeoTIFF metadata inspection | Active; raster rendering is not claimed |
| PROJ / proj4 | Coordinate reference transformation ecosystem | Library loaded; explicit transformation UI is a future extension |
| PMTiles | Cloud-optimized vector tile protocol | Library loaded; source-layer-specific rendering is not yet configured |
| GeoLibre | Full open-source GIS companion workspace | Linked for GeoJSON hand-off; not embedded as an SDK |
| deck.gl | Large-scale GPU overlays | Ecosystem reference; not yet mounted as a renderer plugin |
| DuckDB-WASM Spatial | Analytical SQL over spatial data | Ecosystem reference; not yet initialised in the browser |
| GDAL | Raster/vector conversion and processing | External processing ecosystem reference; not executed by GitHub Pages |
| Rust `geo` + WebAssembly | Optional geometry kernel | Rust source crate added; WASM build/package not yet deployed |

## Data contract
- GeoJSON follows RFC 7946 longitude/latitude coordinates (WGS 84) unless the source is explicitly transformed.
- The M.A.S.A. shared data bus stores published layer metadata in localStorage and feature payloads in IndexedDB on the same origin/browser profile.
- GeoJSON can be imported, rendered in either map engine, exported and published to the shared study store.
- Shapefile ZIP is converted to GeoJSON in-browser.
- GeoTIFF import currently inspects raster dimensions, band count, declared CRS keys and bounding box; it does not claim to render or reproject the raster.
- External tile services remain subject to provider availability, CORS, attribution and licence terms.

## Rust/WASM build
The crate in `rust/masa-geo` is source code only. To build locally with Rust and wasm-pack:

```bash
rustup target add wasm32-unknown-unknown
cargo install wasm-pack
cd rust/masa-geo
wasm-pack build --target web --out-dir ../../assets/wasm/masa-geo
```

A production integration still needs a reviewed loader that imports the generated package, plus build and browser tests. Until then the UI correctly reports the Rust/WASM runtime as inactive.

## Static hosting boundary
GitHub Pages serves the browser frontend. It does not provide a persistent server-side GDAL/Rust process, private API credentials, scheduled ingestion or durable shared database. Heavy processing must run in a separately authorised backend; public pages must not contain secrets.

## Licences and attribution
Pin and review the licence of each dependency at upgrade time. Preserve OpenStreetMap attribution and each basemap/data provider's terms. GeoLibre is a separate application and should be used through interoperable file formats rather than copied or represented as a drop-in JavaScript SDK.
