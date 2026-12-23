# M.A.S.A. Global Multi-Hazard Environmental Computational Model

## Purpose
The Global Multi-Hazard Model is a zero-user-upload, parameter-driven scenario screening tool for locations worldwide. It is designed as a research and decision-support framework, not as a substitute for calibrated hazard models, national warning services or engineering design.

## Taxonomy
The hazard-family structure is aligned conceptually with the UNDRR–ISC Hazard Information Profiles (HIPs): geophysical; hydrological; meteorological/climatological; environmental; biological; extraterrestrial; technological; and societal. HIPs provide a standardized taxonomy and profiles; they are not themselves a global gridded hazard dataset or a calibrated model.

## User inputs
- Latitude, longitude and radius define the study domain.
- Exposure index E: 0–5.
- Vulnerability V: 0–1.
- Response capacity C: 0–1.
- Interaction coefficient λ: 0–1.
- For each hazard family: intensity Iᵢ (0–5), annual occurrence likelihood Pᵢ (0–1), and relative weight wᵢ (0–5).

Likelihood and intensity are explicit scenario assumptions unless independently calibrated. The tool does not infer them from event counts.

## Screening calculation
For each hazard family:

Hᵢ = 100 × (Iᵢ / 5) × Pᵢ × (E / 5) × V × (1 − 0.5C)

Weighted base index:

B = Σ(wᵢ Hᵢ) / Σwᵢ

A transparent interaction increment is applied:

S = λ × [(n − 1) / 7] × B × (1 − B / 100)

Composite index:

M = min(100, B + S)

where n is the number of active hazard families (Iᵢ > 0, Pᵢ > 0, wᵢ > 0).

## Interpretation and limitations
- M is a dimensionless scenario screening index (0–100), not a probability of loss, annual average loss, return period, probable maximum loss, or a forecast.
- The interaction term is a user-controlled screening parameter. It does not represent a validated physical dependence model, copula, conditional probability, or cascade network.
- Hazard-family aggregation can hide important differences between physical intensity measures. Do not compare unlike hazards as if their intensities were directly equivalent without normalization and calibration.
- Exposure, vulnerability and capacity inputs are indices, not measured population, asset value or fragility functions.
- Public observations (USGS earthquake catalogue, NASA EONET, Open-Meteo precipitation archive) are contextual indicators only. They are not used to calibrate annual likelihoods automatically.
- Global event feeds have variable coverage, update frequency, category definitions, spatial precision and historical completeness. Source failures are reported.
- No operational early-warning claim is made. Do not use this index alone for evacuation, structural design, insurance pricing or public safety decisions.

## Roadmap to a defensible probabilistic global model
1. Add hazard-specific intensity measures and globally consistent raster/vector products (e.g. flood depth, peak ground acceleration, wind speed, drought index, heat metrics, fire weather and landslide susceptibility).
2. Add exposure layers for population, buildings, critical infrastructure, land use and ecosystem assets with resolution, vintage and licence metadata.
3. Add vulnerability/fragility functions by asset class and hazard intensity measure.
4. Implement event sets, stochastic simulations, loss exceedance curves, AAL and PML where validated inputs exist.
5. Model dependence using validated conditional probabilities, copulas, Bayesian networks or process-based cascading models; retain uncertainty and assumptions.
6. Validate against historical impacts, independent datasets and expert review; quantify sensitivity and uncertainty.
7. Add backend caching, scheduled ingestion, provenance registry and reproducible model versions. GitHub Pages remains a static client and cannot provide durable server-side modelling or shared database services.

## References
- UNDRR & International Science Council, Hazard Information Profiles (2025 update): https://council.science/publications/review-hazard-profiles/
- UNDRR Risk & Resilience Metrics methodology: https://www.undrr.org/building-risk-knowledge/risk-and-resilience/methodology
- UNDRR Global Risk and Resilience Metrics: https://www.undrr.org/building-risk-knowledge/risk-and-resilience
- Global multi-hazard risk assessment in a changing climate (2024): https://pmc.ncbi.nlm.nih.gov/articles/PMC11636830/
- UNDRR Global Assessment Report 2025: https://www.undrr.org/gar/gar2025
