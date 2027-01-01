# Data Fusion & Quantum Machine Learning

The canonical M.A.S.A. workbench is [Quantum Intelligence](https://m-amin-saleh-ahmadi.github.io/quantum-intelligence.html).

- [Federated architecture, data contracts, QML governance and acceptance criteria](https://github.com/m-amin-saleh-ahmadi/masa-engineering-platform/blob/main/docs/DATA_FUSION_QUANTUM_ML.md)
- [R&D geospatial method note](../R-D/data-fusion-quantum-ml.html)
- [Risk evidence-fusion method note](../Risk/data-fusion-quantum-ml.html)
- [MHRP method note](../MHRP/data-fusion-quantum-ml.html)
- [QC inspection evidence method note](../QC/data-fusion-quantum-ml.html)
- [CEE educational method note](../CEE/data-fusion-quantum-ml.html)

The browser demonstrator uses synthetic data and an exact two-qubit statevector fidelity kernel. It is not quantum hardware execution, not a validated engineering model and does not claim quantum advantage. See the platform architecture document for provenance, uncertainty, security and validation requirements.

## 9. Live browser-side public-source fusion

The canonical workbench also offers an optional browser-only USGS × Open-Meteo workflow:
- Fetch up to 1,000 USGS FDSN earthquake events for a maximum 31-calendar-day window.
- Fetch Open-Meteo hourly historical reanalysis for a user-entered WGS84 site and the same date window.
- Filter events by great-circle distance to the selected site and match each event to the nearest hourly weather record within a user-selected time tolerance.
- Display the matched event/weather context and export a provenance-bearing CSV including event ID and source URL.

This is explicitly a site-proxy screening method: weather is sampled at the selected site's nearest grid cell, not at each earthquake epicentre. Radius filtering is not spatial co-location. The matched values are contextual covariates only and do not establish causation, triggering, or a validated multi-hazard relationship. Open-Meteo values are reanalysis/downscaled estimates rather than station observations. No credentials are required. The browser sends the selected coordinates/date range to Open-Meteo and the selected date/magnitude filters to USGS; no personal identifiers are sent to M.A.S.A., and the page does not persist results. Open-Meteo attribution and CC BY 4.0 licensing are displayed in the workbench. Its public free API is for non-commercial use; commercial use requires provider approval.
