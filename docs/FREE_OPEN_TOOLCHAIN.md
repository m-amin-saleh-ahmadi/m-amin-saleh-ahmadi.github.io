# Free and Open Engineering Toolchain

Reviewed: 2026-12-25

## Policy
- GitHub repositories and GitHub Pages are the only public source and hosting path.
- Do not purchase credits, upgrade plans, provision paid infrastructure, or trigger billable API operations.
- If a provider's free tier, rate limit, or licensing terms are unclear, stop before use.
- Never put credentials in static-site code or public repositories.

## Platform
- GitHub Pages: static publishing.
- GitHub Actions: build, test, scheduled public-feed refresh and deployment.
- CodeQL and Dependabot: code/dependency security workflows where enabled.
- Dependency Review requires repository dependency graph availability. Secret scanning and push protection depend on repository visibility and plan.

## Open geospatial and scientific libraries
- Leaflet, MapLibre GL JS, CesiumJS.
- Turf.js, PROJ/proj4js, GeoRaster, shpjs.
- NumPy, SciPy, pandas, GeoPandas, Rasterio, Shapely, xarray.
- R packages sf and terra; network and sensitivity analysis with igraph and SALib.

Verify each project's license and version before adopting it. A package being open source does not grant rights to proprietary datasets or standards.

## Public data and research
- USGS earthquake feeds, GDACS, NASA EONET, WMO SWIC.
- WorldPop, Humanitarian Data Exchange, INFORM.
- Copernicus Data Space and NASA Earthdata (registration and dataset terms may apply).
- Crossref, OpenAlex, DOAJ and arXiv. arXiv records are preprints unless independently verified as published.

## Connected services
- Firecrawl and TinyFish: public research discovery/extraction, subject to account quotas.
- Metricool and Buffer: read-only social channel and analytics inspection; publishing requires explicit action approval.
- Atom/RSS: public research subscription without an email-list provider.
- PDF, Notion and Google Calendar connectors: use only within available account features and quotas.

## Application boundaries
- R&D/Risk/MHRP: public hazard feeds and open geospatial/scientific libraries; validate source quality, dates, CRS, licensing and model uncertainty.
- QC: open numerical computation; standards texts may be copyrighted or paid. Preserve units, assumptions and traceable inspection records.
- CEE: use official public regulations and properly licensed teaching material; do not republish copyrighted question banks without permission.

“Free” means public/open-source or no-cost access under current provider terms; it does not imply unlimited use, redistribution rights, guaranteed availability or free certification.
