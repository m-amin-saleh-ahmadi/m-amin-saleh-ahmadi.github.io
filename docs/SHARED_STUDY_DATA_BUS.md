# M.A.S.A. Shared Study Data Bus — Interoperability Specification

**Schema:** `masa-system-data-contract-v2`  
**Runtime:** browser-local JavaScript  
**Storage:** IndexedDB for GeoJSON feature collections; localStorage for study metadata, layer manifests, module results and event lineage.  
**Scope:** same browser profile and same origin (`m-amin-saleh-ahmadi.github.io`); no remote database or cross-device synchronization.

## 1. Purpose

The data bus links the main M.A.S.A. GIS workspace, the RiskChanges probabilistic risk/resilience engine and the main Risk Studio calculators. It provides a shared study manifest, geospatial layer hand-off, calculation summaries and a traceable event lineage.

## 2. Data flow

```mermaid
flowchart TD
  A[Main M.A.S.A. GIS] -->|Hazard GeoJSON| B[(IndexedDB layer store)]
  A -->|Exposure GeoJSON| B
  A -->|AOI GeoJSON| B
  A -->|Spatial overlay summary| C[(Shared study manifest)]
  B --> D[RiskChanges page: Import shared GIS]
  D --> E[AOI clipping + fractional spatial exposure]
  E --> F[RiskChanges asset register]
  F --> G[Probabilistic risk / AAL]
  G --> C
  H[Capacity / resilience] --> C
  I[Monte Carlo uncertainty] --> C
  C --> J[Main Risk Studio]
  J --> K[CBA baseline AAL import]
  J --> C
  C --> L[JSON export / lineage]
```

## 3. Browser storage contract

### IndexedDB object store: `geojson-layers`

Each item contains:
- `id`: unique layer identifier;
- `name`, `kind`, `source`;
- `featureCount`, `geometryTypes`;
- `storedAt`, `storage`, `crs`;
- `data`: GeoJSON FeatureCollection.

Layer kinds include `hazard`, `exposure`, `aoi` and `overlay`. GeoJSON is normalized to a FeatureCollection before storage. The original source file should be preserved separately; the bus does not verify the declared CRS, data licence, topology quality or positional accuracy.

### localStorage manifest

Key: `masa-system-data-contract-v2`

Top-level fields:
- `version`: 2;
- `study`: active study metadata;
- `aoi`: latest AOI layer reference;
- `layers`: layer manifests keyed by layer ID;
- `overlay`: latest GIS overlay summary;
- `riskStudio`: latest main Risk Studio inputs/results;
- `riskChanges`: latest risk, resilience, uncertainty and spatial-exposure outputs;
- `events`: capped event lineage (last 200 hand-offs).

Do not store passwords, personal identifiers or sensitive records in this browser-local manifest. Avoid very large raw geometry in localStorage; geometry belongs in IndexedDB.

## 4. Module interfaces

The global API is `window.MASA_SYSTEM`:
- `publish(type, payload, source)`: publish study or calculation metadata.
- `publishLayer(name, kind, geojson, source)`: persist GeoJSON in IndexedDB and register its metadata.
- `getLayer(id)`: retrieve one GeoJSON layer by ID.
- `getLatestLayer(kind)`: retrieve the latest layer of a kind.
- `getSnapshot()`: return the current metadata/results snapshot.
- `getLineage()`: return event lineage.
- `setStudy(payload)`: publish active study metadata.
- `clear()`: clear manifest and IndexedDB layer store.
- `bindAOI()`: publish the currently drawn main-map AOI.

Events:
- `masa:hub:aoi`: AOI changed;
- `masa:hub:registry`: GIS layer registry changed;
- `masa:hub:layer`: GIS layer supplied;
- `masa:gis:overlay`: GIS overlay result;
- `masa:risk:exposure`: spatial exposure result;
- `masa:risk:loss`: probabilistic risk result;
- `masa:system:data`: generic bus event.

## 5. Supported hand-off sequence

1. On the main page, load a hazard polygon GeoJSON and an elements-at-risk GeoJSON in **GIS exposure & impact analysis**. The browser stores both layers in IndexedDB.
2. Draw or edit the study AOI on the shared map. The current AOI is also stored as a GeoJSON layer.
3. Run the main GIS overlay if a binary feature-intersection summary is needed. Its feature-count share is not an area-weighted loss estimate.
4. Open **RiskChanges · probabilistic multi-hazard risk and resilience** in the same browser profile.
5. Click **Import latest GIS layers from main M.A.S.A. study**. The page retrieves the latest hazard, exposure and AOI layers from IndexedDB.
6. Confirm the property names for asset value, currency, price year, population and quantity. Click **Compute spatial exposure and update asset register**.
7. Inspect the generated asset JSON. Missing or invalid asset values must be corrected before risk calculation.
8. Enter hazard event frequencies/intensities and asset-specific vulnerability curves. Run the probabilistic risk calculation; the AAL, currency, price year and scenario summaries are published to the shared manifest.
9. Run capacity/resilience and Monte Carlo calculations if required. Their outputs are also published.
10. Return to the main page and click **Import RiskChanges AAL** to transfer the latest compatible AAL into the CBA baseline. Confirm currency, price year, study boundary, event set and model assumptions before calculating NPV/BCR.

## 6. Calculation and evidence controls

- The GIS main-page overlay is a binary intersection workflow. It does not calculate fractional asset damage or AAL.
- RiskChanges spatial exposure uses geometry-specific intersection fractions for supported points, multipoints, polygons, multipolygons, lines and multilines. AOI clipping is applied before hazard exposure where an AOI is available.
- The RiskChanges probabilistic engine still requires explicit event frequencies, hazard intensity values and vulnerability/fragility curves. GIS geometry does not infer these.
- Joint/cascading events require a defensible joint event set and dependence assumptions. Do not add marginal and joint event rates if they overlap.
- The CBA import copies AAL only. It does not automatically prove that the baseline and residual models are comparable.
- Monte Carlo uncertainty currently uses a common multiplier on asset values in the RiskChanges engine. It is not a spatially correlated hazard-field simulation.
- Capacity and service-resilience indices retain their stated simplified methods and must be calibrated to project indicators.

## 7. Persistence, privacy and failure modes

- Data remain in the browser profile. Another device, browser profile or private session will not see them.
- Clearing site data or browser storage can delete the manifest and IndexedDB layers.
- If IndexedDB is unavailable or quota is exceeded, layer publication fails and the UI reports the hand-off error; keep source GeoJSON files as backups.
- A successful hand-off means the browser stored/retrieved the data, not that the underlying source data or model are scientifically valid.
- Export the source files and each study's JSON result package for archival and reproducibility. The bus is not a version-controlled scientific database.

## 8. Verification

Automated checks:
- `tests/shared-study-contract.test.js`: verifies required bus API and module wiring.
- `node --check assets/js/masa-system-integration.js`
- `node --check riskchanges/risk-resilience-engine.js`
- `node --check riskchanges/risk-resilience-ui.js`
- `node tests/risk-studio.test.js`

These checks establish source syntax and integration-contract presence. A manual browser walkthrough with representative project GeoJSON is still required to verify the complete hand-off in a specific browser and dataset.
