# M.A.S.A. Data Integration Register

**Review date:** 2026-12-23  
**Public interface:** https://m-amin-saleh-ahmadi.github.io/data-hub.html  
**Hosting boundary:** GitHub Pages and GitHub repositories only.

## 1. Live public API demonstrations

The following endpoints are called from the user's browser by `data-hub.html`. Endpoint smoke checks returned valid responses during the 2026-12-23 integration review. This confirms endpoint reachability and response shape at that review time; it does not establish a service-level agreement, browser CORS success in every client, scientific fitness, or operational warning capability.

| Provider | Endpoint / API | Purpose | Credential | Integration state |
|---|---|---|---|---|
| USGS | `earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson` | Recent earthquake GeoJSON | None for public feed | Endpoint response verified; browser UI request implemented |
| NASA EONET | `eonet.gsfc.nasa.gov/api/v3/events?status=open` | Open environmental events | None for public endpoint | Endpoint response verified; browser UI request implemented |
| World Bank | `api.worldbank.org/v2/country/{ISO3}/indicator/SP.POP.TOTL` | Population indicator | None for public Indicators API | Endpoint response verified; browser UI request implemented |
| Open-Meteo | Geocoding API + Forecast API | Place search and current weather | No key for basic use; follow provider terms | Endpoint responses verified; browser UI request implemented |

## 2. Catalogued authoritative datasets and portals

These are linked from the Data Hub but are **not represented as live data integrations**. Before implementing ingestion, review the exact product, endpoint, spatial/temporal coverage, terms, attribution, versioning and availability.

### Disaster risk, hazards and loss
- UNDRR Risk & Resilience Metrics; PreventionWeb; Sendai Framework resources.
- GFDRR Risk Data Library; ThinkHazard! data references.
- EM-DAT (registration and terms apply); GDACS.
- USGS earthquake hazards and event feeds.
- NASA EONET and Earthdata/GIBS.
- NOAA NCEI and product-specific services.

### Climate, water and environment
- Copernicus Data Space Ecosystem (account/authentication for many services).
- Copernicus Climate Data Store / ERA5 (account, API key and dataset terms).
- WMO information systems and climate services.
- IPCC reports and Interactive Atlas.
- HydroSHEDS / HydroATLAS.
- ISRIC SoilGrids (REST service availability and rate limits must be checked).
- FAOSTAT and FAO data catalog.

### Exposure, population and humanitarian data
- OCHA Humanitarian Data Exchange / HAPI (service-specific authentication and terms).
- WorldPop and CIESIN SEDAC.
- OpenStreetMap / Overpass (rate limits, ODbL attribution and share-alike obligations).
- geoBoundaries and Natural Earth (boundary-specific licence and attribution).

### Research and modelling
- Zenodo, OpenAlex and Crossref metadata services.
- QGIS, GDAL, PROJ, GeoPandas, Rasterio, xarray, PySAL, DuckDB.
- OpenQuake Engine / GEM, CLIMADA, Oasis LMF, InaSAFE, MapLibre, CesiumJS and deck.gl.
- Google Earth Engine (account, eligibility and project authorization).

### Codes, standards and engineering institutions
- AMPP (SSPC/NACE), ISO, ASTM, ANSI, ASCE, ACI, AISC, AASHTO, NIST and FEMA.
- Iran National Building Regulations Office (INBR), Ministry of Roads and Urban Development, BHRC, and Iran National Standards Organization (INSO).
- Standards are frequently copyrighted or subscription-controlled. The Data Hub links to official publishers; it does not redistribute protected standards or claim to hold licensed full text.

## 3. Security and hosting architecture

1. GitHub Pages is static hosting. Browser-side public requests are suitable only for public, low-sensitivity data and small demonstrations.
2. Never place API keys, passwords, database credentials, private URLs, or user tokens in HTML, JavaScript, Git history, or public Actions logs.
3. Authenticated integrations, scheduled data ingestion, durable databases, server-side processing, access control, and private research datasets require an explicitly authorized backend/database with secret management. No such external backend was provisioned or modified in this work.
4. Avoid exposing personal or project-sensitive information to public APIs. Apply data minimization and check data-provider terms.
5. Store provenance for every research dataset: provider, product, endpoint, retrieval timestamp (UTC), version/collection, licence, CRS, units, spatial/temporal resolution, quality flags, uncertainty, transformation steps and checksum.
6. Do not treat public event feeds or forecast APIs as certified early-warning services. Operational use requires agency validation, redundancy, latency monitoring, quality control, escalation procedures and human oversight.

## 4. Next integration sequence

1. Confirm which authenticated accounts and licences the owner already holds (Copernicus CDS, NASA Earthdata, NOAA, EM-DAT, HDX, Google Earth Engine and any institutional repositories).
2. Select the study geography, hazard domains, update frequency and data retention rules.
3. Add a versioned source manifest and metadata/provenance schema.
4. For public data, implement rate-limited retrieval, retries, caching, timestamping, schema validation and graceful failure.
5. Only after explicit authorization, connect a secure backend and database for private keys, scheduled ETL, persistent storage and role-based access.
6. Add automated data-quality tests and independent scientific validation before using any dataset in decision-support outputs.

## 5. Scope exclusions in this deployment

- No private database, cloud account, API key, credential vault, or institutional subscription was connected.
- No Cloudflare, external hosting provider, private automation repository, or third-party server was modified.
- No licensed standards text or restricted disaster database was copied into the public repositories.
- The four public API demonstrations are not a production ETL pipeline and do not yet persist downloaded records.
