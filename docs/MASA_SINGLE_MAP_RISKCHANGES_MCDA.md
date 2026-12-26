# M.A.S.A. — Single-map GIS and RiskChanges decision workflow

## Purpose

The website is organised around one study boundary, one visible multi-hazard map, one GIS toolbox and one sequential RiskChanges-inspired decision workflow. The map is the shared spatial workspace; GIS and RiskChanges outputs are overlays or data hand-offs, not separate maps.

## User sequence

1. **Define the study area (AOI).** Draw and edit the AOI on the Geospatial Data Hub map. The AOI is stored in the browser as `window.MASA_AOI` and is shared with the GIS overlay and RiskChanges workflow.
2. **Prepare GIS data.** Import GeoJSON, CSV, Shapefile ZIP or GeoTIFF where supported. Use layer registry, clipping, buffer, dissolve, summary, geometry operations, STAC search, WorldPop, OSM/Overpass, GEE starter workflow and raster inspection/zonal tools. Check CRS, units, date, licence and completeness.
3. **Run spatial exposure analysis.** Load a polygon hazard footprint and elements-at-risk GeoJSON in the GIS analysis panel. The overlay uses the shared AOI and the same visible map. Results can be exported as GeoJSON and are drawn on the shared map.
4. **Transfer data to RiskChanges.** In RiskChanges stages 3 and 4, use **Import GIS data from the shared map**. Hazard features must contain `hazard_id` (or `hazard` / `type`), `return_period`, `aep` and `intensity` properties. Exposure features may contain `asset_value`, `population`, `asset_type` and related numeric attributes.
5. **Estimate losses and annualised risk.** Complete the sequential RiskChanges stages for vulnerability, scenario loss, AAL and future alternatives. Upstream changes invalidate downstream results.
6. **Compare interventions.** The decision stage reports BCR, weighted-sum MCDA, TOPSIS closeness and Pareto non-dominated alternatives.

## Decision model

The current alternative table contains the following criteria:

| Criterion | Objective direction | Current representation |
|---|---|---|
| Risk reduction | Maximise | Avoided AAL / reduction percentage |
| Lifecycle cost | Minimise | Converted to a cost-efficiency benefit score |
| Equity / inclusion | Maximise | Analyst score, 0–100 |
| Ecosystem co-benefit | Maximise | Analyst score, 0–100 |
| Functionality / feasibility | Maximise | Analyst score, 0–100 |

The current weighted-sum score is:

`S_i = \sum_{j=1}^{m} w_j r_{ij}`

where weights sum to 1 and criteria scores are on a 0–100 scale.

TOPSIS uses min–max normalisation of the supplied alternatives and the declared weights. Its closeness coefficient is:

`C_i = D_i^- / (D_i^+ + D_i^-)`

where `D_i^+` is distance to the ideal best point and `D_i^-` is distance to the ideal worst point. Higher `C_i` is preferred.

Pareto dominance identifies alternatives that are not worse on every objective and strictly better on at least one. Non-dominated alternatives form the screening Pareto set. BCR remains a separate economic indicator; it is not folded into the MCDA score.

## Important limits

- This is a **RiskChanges-inspired browser screening workflow**, not the official RiskChanges application or a production backend.
- The GIS overlay is a feature-level geometric intersection. Its affected share is a feature-count share; it is not automatically area-weighted, population-weighted or asset-value-weighted.
- RiskChanges loss calculations use the declared simplified scenario inputs and vulnerability assumptions. Replace illustrative defaults with validated local evidence before interpreting results.
- Hazard-specific AALs are currently integrated from the supplied return-period scenarios. The additive multi-hazard option is not a fitted copula, conditional event-tree model or cascading-hazard simulation.
- TOPSIS and Pareto filtering rank the alternatives supplied by the analyst; they do not generate new engineering designs or solve a continuous optimisation problem.
- Weights are entered manually. AHP pairwise-comparison matrix, consistency ratio, stakeholder voting and automated weight-sensitivity analysis are not implemented yet.
- Browser storage is local to the browser profile. It is not a shared database and does not provide multi-user synchronisation.
- Raster tools depend on browser library support and data size; they do not replace QGIS/GRASS/SAGA or a validated raster processing service for large or decision-grade workloads.

## Reproducibility requirements

For every study, record the AOI, source URLs, licence, acquisition date, coordinate reference system, spatial resolution, units, hazard scenario definition, vulnerability source, model assumptions, weights, criteria direction and model version. Export the workflow JSON and impacted GeoJSON with the final decision record.
