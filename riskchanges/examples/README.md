# Sample RiskChanges data

All geometries in these examples use longitude/latitude coordinates (WGS 84 / EPSG:4326).

1. Open the RiskChanges page.
2. Select Flood, subtype River flood, intensity attribute intensity, unit m, return period 10, and upload flood-10yr.geojson.
3. Change return period to 100 and upload flood-100yr.geojson.
4. Select Building / Residential and upload buildings.geojson.
5. Upload vulnerability.csv.
6. Run Exposure, then Loss, then Risk. For the Risk module to calculate AAL, keep the same asset IDs in both hazard files.
7. For multi-hazard calculations, add hazard layers for different hazard types and return periods, then select an interaction model.

These are synthetic teaching examples, not real hazard or asset data. Do not use them for engineering or planning decisions.
