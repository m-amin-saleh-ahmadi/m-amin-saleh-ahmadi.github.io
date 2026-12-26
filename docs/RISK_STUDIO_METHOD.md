# M.A.S.A. Risk, Resilience & Site Study — Calculation Method Register

**Module:** `assets/js/masa-risk-studio.js`  
**User interface:** root `index.html`, section `#risk-studio`  
**Schema:** `MASA-RISK-STUDY-1.0`  
**Execution:** browser-local JavaScript; no backend persistence  
**Status:** transparent screening and calculation aids; not a certified hazard model or engineering design.

## 1. Model boundary and evidence record

Every study should record:
- project/site name, analyst and organization;
- currency (ISO 4217) and price year for every monetary input;
- analysis period, temporal reference, event definition and scenario horizon;
- CRS/EPSG, geometry source, spatial resolution and positional accuracy;
- hazard dataset/provider, version, access date, licence and time coverage;
- exposure inventory, asset replacement value and occupancy reference;
- vulnerability/fragility source, calibration domain, intensity variable and units;
- uncertainty bounds, exclusions, assumptions, validation dataset and reviewer.

The JSON export stores the current form values, study metadata and calculated result objects. Uploaded file bytes are not embedded in the JSON; preserve original source files separately and use stable filenames/hashes in the source register.

### Hazard family and intensity-variable register

For every hazard scenario, register the physical intensity measure, units, duration/time window, spatial support, annual probability/event rate, data source and matching vulnerability/fragility function. Examples include:
- **Geophysical:** earthquake PGA (g), PGV (m/s), MMI; surface rupture displacement (m); liquefaction probability/settlement (m); volcanic ash loading (kg/m²), lava footprint; tsunami depth (m)/velocity (m/s); landslide probability, runout depth or volume; subsidence (mm/year); avalanche pressure/flow depth.
- **Hydrological:** riverine/pluvial/flash/coastal flood depth (m), velocity (m/s), duration (h), discharge (m³/s), storm-surge level (m), dam-break hydrograph.
- **Meteorological:** precipitation intensity (mm/h), wind/gust speed (m/s), hail size (mm), lightning density, snow/ice load (kN/m²), wave height (m).
- **Climatological:** drought SPI/SPEI and soil-moisture deficit, heat/cold intensity (°C plus duration), wildfire fireline intensity/FRP/burn severity, sea-level change (m), coastal retreat (m/year).
- **Environmental:** pollutant concentration and exposure duration, soil/water salinity, erosion rate, groundwater level, ecological condition indicators.
- **Biological and cascading:** epidemic incidence/prevalence, pest pressure, and explicit conditional links such as earthquake→fire, rainfall→landslide, drought→wildfire, storm→power outage or natural hazard→technological accident (NaTech).

This is a variable register, not a universal model catalogue. Intensity units must match the vulnerability function's independent variable. Do not combine unlike physical units in a curve or index without a documented transformation. Compound/cascading event probabilities and interactions require a consistent conditional or joint-event model; the calculator does not infer them from hazard names.

## 2. Risk components — normalized screening index

The screening equation is:

`R* = (H × E × V) / C`

| Symbol | Definition | Input domain |
|---|---|---|
| H | normalized hazard likelihood/intensity score | 0–1 |
| E | normalized exposure score | 0–1 |
| V | normalized vulnerability/susceptibility score | 0–1 |
| C | normalized coping/reduction capacity score | 0–1, strictly >0 |
| R* | unbounded relative screening index | dimensionless |

This is a conceptual normalized screening relationship, not a universal physical law. There are no universal risk-class thresholds in the implementation. Do not interpret R* as annual probability, expected monetary loss, fatality rate or a building code utilization ratio. Document the normalization and calibrate scoring thresholds locally before comparing projects.

## 3. Scenario loss and expected annual loss

For asset `i` and scenario `j`:

`L_ij = V_i × E_ij × DR_ij`

where:
- `V_i`: asset value in the declared currency and price year;
- `E_ij`: fraction of the asset value exposed to scenario `j`, in [0,1];
- `DR_ij`: damage ratio from a hazard- and asset-specific vulnerability function, in [0,1].

Scenario loss:

`L_j = Σ_i L_ij`

Annual event rate:
- If annual event rate `λ_j` is supplied, use it directly (events/year).
- If annual exceedance probability `p_j` is supplied under a stationary Poisson assumption, `λ_j = −ln(1 − p_j)`.
- If return period `T_j` is defined as `T_j = 1 / AEP_j`, with `T_j > 1`, then `λ_j = −ln(1 − 1/T_j)`.

Expected annual loss:

`AAL = Σ_j λ_j × L_j`

**Event-set requirement:** scenario rows must represent a mutually exclusive/disjoint event-rate partition for the simple summation in this calculator. If event definitions overlap, or if multi-hazard dependence/cascades materially alter the joint damage, build a consistent joint-event set, conditional event tree, fault tree or calibrated dependence model. Do not add joint event rates to marginal rates when they describe the same underlying events. The simplified AAL calculator does not automatically generate a copula or physical cascade model.

## 4. Direct, indirect and total impact cost

`C_impact = C_direct + C_downtime + C_response + C_recovery + C_environment + C_social`

All terms must be non-negative and use a consistent currency and price year. Define category boundaries to prevent double counting (for example, do not include the same repair cost in both direct physical damage and reconstruction). Non-market and human impacts require an explicitly documented valuation framework; do not insert arbitrary monetary values.

## 5. Cost–benefit analysis

Annual avoided loss is derived from consistent baseline and residual-risk models:

`B_avoided = AAL_baseline − AAL_residual`

For constant annual flows paid/received at year-end:

`PV(B) = Σ[t=1..N] (B_avoided + B_other,t) / (1+r)^t`

`PV(C) = CAPEX + Σ[t=1..N] O&M_t / (1+r)^t`

`NPV = PV(B) − PV(C)`

`BCR = PV(B) / PV(C)`

The user interface currently assumes constant annual avoided losses, constant annual O&M and constant other annual benefits. It does not automatically model escalation, inflation, tax, financing, salvage value, replacement cycles, distributional weights or uncertainty in future cash flows. Use a common real/nominal price basis and a discount rate consistent with that basis. If residual AAL exceeds baseline AAL, avoided loss is negative and must remain a disbenefit rather than being clipped to zero.

## 6. Capacity and service resilience

Weighted capacity index:

`CI = Σ_k(w_k × c_k) / Σ_k w_k`

where `c_k ∈ [0,1]` are anticipation, absorption, adaptation, response and recovery scores, and `w_k ≥ 0` are explicit user weights with positive total.

Simplified linear service-recovery index:

`R_s = 1 − I × min(T_r/T_h, 1) / 2`

where `I` is initial service impact fraction, `T_r` recovery time and `T_h` analysis horizon in the same time units. This represents the normalized area under an idealized linear recovery curve. It is not a measured resilience standard. Replace it with observed or modelled service trajectories, multiple service functions, interdependencies, recovery resource constraints and uncertainty for operational studies.

## 7. Preliminary site suitability — weighted sum model

`SI = Σ_i(w_i × s_i) / Σ_i w_i`

Scores `s_i` must be directionally normalized so that larger values consistently mean greater suitability. Weights are explicit project judgements. The module includes separate veto gates for hazard, geotechnical/legal and environmental/social constraints; a failed mandatory gate excludes a site irrespective of the weighted score.

The weighted sum is compensatory and can mask a poor score in one criterion. Use non-compensatory constraints, sensitivity analysis, alternative weight sets, AHP consistency checks or outranking methods (e.g. PROMETHEE/ELECTRE) where appropriate. The score only compares the alternatives assessed under the same criteria, data, scale and weights. It is not a land-use permit or site safety certificate.

## 8. Spatial site investigation workflow

The browser GeoJSON inspection checks JSON structure, geometry type, coordinate count and longitude/latitude numeric bounds. It does **not**:
- prove that the source CRS is EPSG:4326 or reproject coordinates;
- verify positional accuracy, topology, datum transformation or survey control;
- calculate a calibrated hazard surface or fractional exposure;
- perform geotechnical, seismic site-response, hydrogeological or environmental certification.

Use the integrated GIS overlay for supported GeoJSON exposure workflows, and a projected local CRS for engineering area/distance measurements. A site-specific investigation should include, as applicable, boundary and title, topography/DEM, geology/geomorphology, active faults and seismic sources, flood/hydrology/drainage, slope instability, erosion, groundwater, boreholes, SPT/CPT, laboratory tests, liquefaction/settlement, contamination, access, utilities and critical lifelines. Confirm field evidence and applicable national/project standards.

## 9. Validation protocol

1. Verify input types, bounds, units, currency and price year.
2. Recalculate a hand-worked test case independently.
3. Check limiting cases: zero exposure, zero damage ratio, zero event rate, zero discount rate and no capacity weights.
4. Test monotonicity: increasing exposure, asset value or damage ratio must not reduce event loss; increasing baseline AAL relative to residual AAL must not reduce avoided loss.
5. Test conservation/aggregation: sum of asset losses equals scenario loss; sum of scenario contributions equals AAL.
6. Compare spatial exposure with an independent GIS package and a suitable projected CRS.
7. Validate vulnerability functions against local observed damage and independent datasets; report calibration error and domain limits.
8. Perform sensitivity/uncertainty analysis and independent technical review before high-consequence decisions.

Automated regression tests are in `tests/risk-studio.test.js`. Passing software tests confirms the tested implementation paths, not the scientific validity of user-supplied data, vulnerability functions or model assumptions.

## 10. Reference register

- UNDRR, [Risk and Resilience Metrics — Methodology](https://www.undrr.org/building-risk-knowledge/risk-and-resilience/methodology): probabilistic risk metrics, exposure, vulnerability and expected annual loss.
- UNDRR, [National Disaster Risk Assessment Guidelines](https://www.unisdr.org/files/52828_nationaldisasterriskassessmentpart1.pdf): hazard, exposure, vulnerability, capacity and uncertainty.
- Asian Development Bank, [Disaster Risk Assessment for Project Preparation](https://www.adb.org/sites/default/files/institutional-document/388451/drm-project-preparation-practicalguide.pdf): project risk assessment and economic appraisal.
- OECD, [Compendium of Good Practices on Quality Infrastructure 2024](https://www.oecd.org/en/publications/compendium-of-good-practices-on-quality-infrastructure-2024_54d26e88-en.html): infrastructure resilience and risk assessment.
- [A framework of evidence-based multi-hazard risk screening for disaster risk reduction and resilience planning (2025)](https://doi.org/10.1080/19475705.2025.2605119): multi-hazard exposure, vulnerability, criticality and coping-capacity screening.
- [RiskChanges upstream project](https://github.com/RiskChanges/RiskChanges) and [SDSS documentation](https://sdss-documentation.readthedocs.io/en/latest/): upstream context; this M.A.S.A. browser implementation is not a complete reproduction of the upstream platform.

---
**Use statement:** screening and research support only. All engineering decisions require competent professional judgement, validated site-specific inputs, applicable standards and independent review.
