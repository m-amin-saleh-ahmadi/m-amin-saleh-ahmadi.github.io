# M.A.S.A. scientific reference and data-source register

**Purpose.** This register identifies primary frameworks, peer-reviewed literature, technical software manuals and scientific data portals relevant to the M.A.S.A. risk-to-action and QC workspaces. A reference listed here is not evidence that its data, equations or software have been integrated into the browser application. Each implementation must record its version, parameterization, provenance, licence, validation evidence and limitations.

**Accessed / reviewed:** 2026-12-22.

## 1. International frameworks and standards

1. UNDRR (2015). *Sendai Framework for Disaster Risk Reduction 2015–2030*. https://www.undrr.org/publication/sendai-framework-disaster-risk-reduction-2015-2030
2. UNDRR & International Science Council (2025). *Hazard Definition and Classification Review: Technical Report*. DOI: 10.24948/2025.05. https://www.undrr.org/publication/documents-and-publications/hazard-definition-and-classification-review-technical-report
3. UNDRR & ISC (2025). *Hazard Information Profiles (HIPs): 2025 version*. https://www.undrr.org/publication/documents-and-publications/hazard-information-profiles-hips-2025-version
4. IPCC (2022). *Climate Change 2022: Impacts, Adaptation and Vulnerability*. Working Group II contribution to the Sixth Assessment Report. https://www.ipcc.ch/report/ar6/wg2/
5. ISO 31000:2018. *Risk management — Guidelines*. https://www.iso.org/standard/31000
6. IEC 31010:2019. *Risk management — Risk assessment techniques*. https://www.iso.org/standard/72140.html
7. IETF (2016). *RFC 7946: The GeoJSON Format*. https://www.rfc-editor.org/rfc/rfc7946
8. NIST. *Community Resilience Planning Guide for Buildings and Infrastructure Systems*. https://www.nist.gov/community-resilience

## 2. Peer-reviewed multi-hazard, interaction and compound-event literature

1. Kappes, M. S., Keiler, M., von Elverfeldt, K., & Glade, T. (2012). Challenges of analyzing multi-hazard risk: a review. *Natural Hazards*, 64, 1925–1958. https://doi.org/10.1007/s11069-012-0294-2
2. van Westen, C. J. (2013). Remote Sensing and GIS for Natural Hazards Assessment and Disaster Risk Management. In *Treatise on Geomorphology*, pp. 259–298. https://doi.org/10.1016/B978-0-12-374739-6.00051-8
3. Gill, J. C., & Malamud, B. D. (2014). Reviewing and visualizing the interactions of natural hazards. *Reviews of Geophysics*. https://doi.org/10.1002/2013RG000445
4. Gill, J. C., & Malamud, B. D. (2016). Hazard interactions and interaction networks (cascades) within multi-hazard methodologies. *Earth System Dynamics*, 7, 659–679. https://doi.org/10.5194/esd-7-659-2016
5. van Westen, C. J., & Greiving, S. (2017). Multi-hazard risk assessment and decision making. In N. R. Dalezios (Ed.), *Environmental Hazards: Methodologies for Risk Assessment and Management*, pp. 31–94. https://doi.org/10.2166/9781780407135_0031
6. Tilloy, A., Malamud, B. D., Winter, H., & Joly-Laugel, A. (2019). A review of quantification methodologies for multi-hazard interrelationships. *Earth-Science Reviews*, 196, 102881. https://doi.org/10.1016/j.earscirev.2019.102881
7. AghaKouchak, A., Chiang, F., Huning, L. S., Love, C. A., Mallakpour, I., Mazdiyasni, O., Moftakhari, H., Papalexiou, S. M., Ragno, E., & Sadegh, M. (2020). Climate Extremes and Compound Hazards in a Warming World. *Annual Review of Earth and Planetary Sciences*, 48, 519–548. https://doi.org/10.1146/annurev-earth-071719-055228
8. Zscheischler, J., et al. (2020). A typology of compound weather and climate events. *Nature Reviews Earth & Environment*, 1, 333–347. https://doi.org/10.1038/s43017-020-0060-z
9. van Westen, C. J., et al. (2025). Modelling hazard interactions and cascading impacts; development of the RiskChanges tool. EGU General Assembly 2025, EGU25-16011. https://doi.org/10.5194/egusphere-egu25-16011

## 3. Probabilistic hazard and risk software / methods

- GEM Foundation, *OpenQuake Engine Manual*: classical PSHA, event-based PSHA, event-based risk, vulnerability/fragility models, loss curves and loss maps. https://docs.openquake.org/oq-engine/manual/latest/
- CLIMADA Python documentation: hazard event sets, exposure, impact functions, expected annual impact and adaptation analysis. https://climada-python.readthedocs.io/en/stable/
- FEMA Hazus Flood Model Technical Manual: GIS-based flood loss estimation and methodology. https://www.fema.gov/sites/default/files/documents/fema_hazus-flood-model-technical-manual-6-1.pdf
- RiskChanges source and documentation: https://github.com/RiskChanges/RiskChanges and https://sdss-documentation.readthedocs.io/en/latest/
- QGIS: https://www.qgis.org/
- GDAL: https://gdal.org/
- PostGIS: https://postgis.net/documentation/

## 4. Scientific data portals

| Domain | Source | Data / use | Mandatory checks |
|---|---|---|---|
| Hazard taxonomy | UNDRR-ISC HIPs 2025 | Hazard definitions and classifications | Use correct hazard profile and update/version |
| Disaster impacts | EM-DAT | Historical disaster event and impact records | Registration, non-commercial/commercial licence, event definitions, reporting bias |
| Climate | Copernicus Climate Data Store / ERA5 / ERA5-Land | Reanalysis and climate variables | Product, time resolution, version, latency, units, bias |
| Flood | Copernicus GloFAS | River discharge forecasts, reforecasts, reanalysis and thresholds | Version and catchment coverage; does not represent all flash/coastal flood processes |
| Emergency mapping | Copernicus EMS | Preparedness, rapid mapping and recovery products | Activation scope, acquisition time, product type and licence |
| Precipitation | NASA GPM IMERG | Satellite precipitation estimates | Run type, latency, temporal aggregation, scale factor and validation |
| Seismic hazard | USGS / GEM | Hazard curves, ground motion, exposure and vulnerability resources | Model version, tectonic region, intensity measure, site conditions |
| Population | WorldPop | Gridded population and demographic estimates | Year, spatial resolution, population definition and uncertainty |
| Settlement / built-up | Copernicus GHSL | Built-up surface, population and settlement layers | Product, epoch, resolution, classification and licence |
| Earth observation | USGS Landsat / EarthExplorer | Optical imagery, land cover and change detection | Sensor, cloud, processing level, QA bands and acquisition time |
| Weather observations | NOAA NCEI Climate Data Online | Historical weather observations | Station metadata, quality flags, temporal completeness |
| Buildings / roads / POIs | OpenStreetMap | Volunteered geospatial features | ODbL obligations, local completeness, positional accuracy and update time |

## 5. Model governance rules

1. Every model run must retain a study ID, model version, code commit, timestamp, input dataset identifiers/checksums, CRS, units, parameter set, random seed and output checksum.
2. Separate observed, remotely sensed, reanalysis, modelled, synthetic and expert-elicited inputs.
3. Preserve price year, currency, valuation basis, discount rate, temporal horizon and inflation/escalation convention.
4. Separate aleatory variability, epistemic uncertainty, parameter uncertainty and model-form uncertainty.
5. Distinguish hazard event rate from annual exceedance probability and state the Poisson/stationarity assumptions where used.
6. Do not sum marginal and joint hazard rates without a coherent disjoint-event partition or an explicit dependence/event-tree model.
7. A heuristic interaction coefficient must never be described as a calibrated cascade probability or physical model.
8. Distinguish mean annual loss, loss exceedance rate, annual exceedance probability, return period, scenario maximum and probable maximum loss.
9. Record calibration and independent validation datasets separately; report bias, residuals, uncertainty and domain of applicability.
10. Every engineering decision output requires independent technical review and fit-for-purpose validation. Passing software tests does not establish scientific validity.

## 6. Citation practice

Use the publisher, DOI or authoritative institutional landing page. For journal papers record complete authorship, year, title, journal, volume, pages/article number and DOI. For datasets record provider, product name, version, temporal coverage, spatial resolution, licence, access date and citation instructions. Google Scholar and author-name searches are discovery tools, not final references.
