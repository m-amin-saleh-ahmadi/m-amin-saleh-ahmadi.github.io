# Thesis-to-Engine Traceability and Scientific Method Register

**Project:** M.A.S.A. Multi-Hazard Performance & Geospatial Engineering Engine  
**Research basis:** Mohammad Amin Saleh Ahmadi, *Clarifying Minimum Structural Requirements for Buildings Against Flood (Case Study: Pol-e-Dokhtar City, 2019 Flood)*, MSc thesis, University of Tehran.  
**Status:** Research prototype / initial browser implementation. This register distinguishes thesis-reported methods from new extensions and from methods that still require native numerical solvers.

## 1. Traceability to the thesis

| Thesis evidence / method | Engine module | Current implementation | Required evidence for validated production use |
|---|---|---|---|
| Risk workflow, exposure, vulnerability, alternatives, future scenarios (printed pp. 101–106) | Study + risk workflow | Scenario input and expected-loss screening | Georeferenced hazard intensity, exposure inventory, vulnerability functions, event frequencies |
| Hazus-MH occupancy/building classes (printed pp. 102–104) | Exposure / BIM schema | BIM–GIS identifier contract documented | Building inventory with occupancy, structural system, height, age, replacement value |
| Four future development/climate scenarios (printed pp. 105–106) | Scenario engine | User-defined probability and cascading parameters | Locally downscaled climate, land-use, population and infrastructure scenarios |
| ELECTRE concordance/discordance and outranking (printed pp. 119–121) | MCDM | PROMETHEE-II prototype currently executable; ELECTRE still to be implemented | Original decision matrix, thresholds, weights and expert elicitation records |
| AHP expert pairwise comparisons (printed pp. 121–122) | Weighting | Not yet implemented as a full pairwise matrix / consistency-ratio module | Original comparison matrices and consistency checks |
| PROMETHEE preference functions and flows (printed pp. 122–124) | MCDM | Linear preference function, equal weights, editable scores | Verified criteria directions, q/p thresholds, weights and original alternatives |
| ArcMap + HEC-RAS flood modelling (English abstract, final thesis page) | Hydraulic / GIS | MapLibre GIS viewer; no HEC-RAS solver in browser | HEC-RAS project, terrain, geometry, roughness, boundary conditions, calibration and validation |
| GIS / remote sensing / Blender 3D modelling before and after flood (English abstract) | 3D geospatial | 3D terrain/building map where DEM/vector services are available; GLB viewer | Original DEM, orthophotos, pre/post event layers, georeferenced Blender exports |
| Hazus and Iranian Standard 2800 serviceability classification (English abstract) | Structural performance | Generic DCR/drift/flood-protection screening only | Exact standard edition, occupancy class, performance objective, load combinations and structural model |
| STL models + FLOW-3D + finite-element damage analysis (English abstract) | CFD / structural solver | Not implemented as a numerical solver | Original STL, mesh, material/contact data, boundary conditions, solver version, convergence and benchmark results |
| Five flood-safe construction types (English abstract) | Structural alternatives | Not reproduced as certified designs | Original five configurations, dimensions, materials, foundation assumptions, analysis output and detailing |
| Flood loads, erosion/scour and structural failure interaction (English abstract; printed pp. 179–182) | Flood action / geotechnical | Water depth/freeboard screening only | Velocity, debris, hydrostatic/hydrodynamic loads, buoyancy, erosion/scour, soil profile and foundation model |
| Cost-benefit and risk reduction planning (printed pp. 103–106) | CBA / mitigation | Discounted avoided-loss screening | Consistent currency/base year, capital and O&M costs, residual risk, asset life and discount-rate source |

## 2. Implemented calculations and assumptions

### 2.1 Scenario expected-loss screening

For scenarios s, the current calculator evaluates:

`AAL_{screen} = \sum_s P(S_s)\,E_s\,V_s\,C_s`

where E is exposed value, V is the entered vulnerability fraction, and C is an optional consequence multiplier (not yet parameterized in the first UI). This is a simplified screening expression. A production model must avoid double-counting mutually exclusive and dependent events and must use calibrated hazard-intensity/vulnerability functions.

### 2.2 Approximate joint flood–landslide probability

The current UI uses the Bernoulli covariance identity:

`P(F\cap L)=p_Fp_L+\rho\sqrt{p_F(1-p_F)p_L(1-p_L)}`

then clips the result to the Fréchet bounds. Here rho is interpreted as the Pearson correlation of two binary event indicators, not as a generic continuous-hazard correlation. This is not a fitted copula or a validated cascading-event model. A future version should support empirical joint-frequency analysis and copula families with goodness-of-fit diagnostics.

### 2.3 Monte Carlo uncertainty

The prototype samples independent lognormal multipliers for the baseline expected loss and vulnerability/probability uncertainty, with a deterministic seed. Independence is a simplifying assumption. It does not represent spatial correlation, epistemic/aleatory decomposition, parameter dependence, or event-set simulation. Reported percentiles are conditional on the chosen inputs and distributions.

### 2.4 Structural performance screening

The current calculator reports demand-to-capacity and drift-limit utilization ratios:

`DCR=Demand/Capacity;\quad U_{drift}=\theta_{demand}/\theta_{limit}`

and checks entered flood depth against entered protection elevation. It does not perform nonlinear static/dynamic analysis, component fragility, FEMA P-58 loss analysis, ASCE 41 acceptance checks, foundation stability, scour analysis, or code design. It must not be used as a structural design certification.

### 2.5 PROMETHEE-II

The current implementation uses a linear preference function with p=25 score points, q=0, equal weights, and user-editable 0–100 criterion scores. Positive, negative and net flows are calculated. This is a transparent demonstration, not a reproduction of the thesis decision matrix. Criterion direction, thresholds, weights and scores must be validated before substantive ranking.

### 2.6 Cost-benefit screening

The calculator computes discounted avoided annual loss and O&M costs:

`NPV=-C_0+\sum_{t=1}^{N}(B_t-O\&M_t)/(1+r)^t`

and BCR from the present value of benefits divided by capital plus O&M present value. Currency, price year, residual value, risk transfer and uncertainty must be handled consistently.

## 3. GIS–BIM information contract

Every spatial/BIM element should retain:
- stable GIS feature ID and BIM IFC GlobalId;
- source dataset, publisher, version, date, licence and lineage;
- horizontal CRS, vertical datum, units and coordinate transform;
- building occupancy/use, structural system, material, age, floor count and elevation;
- hazard intensity and scenario identifier;
- vulnerability/fragility function identifier and version;
- exposure value, currency and price year;
- performance objective, demand/capacity data and analysis provenance.

GeoJSON import in the browser assumes WGS84 longitude/latitude. Reproject and validate data before metric area, distance, terrain or engineering calculations. GLB is supported by the viewer; native IFC authoring and semantic IFC parsing are not implemented in this initial version. Preserve original IFC and its GUID mapping when converting for visual review.

## 4. Data sources to register (not silently assume)

- Copernicus Data Space / Sentinel-1 and Sentinel-2: https://dataspace.copernicus.eu/
- Element 84 Earth Search STAC: https://earth-search.aws.element84.com/v1/
- Microsoft Planetary Computer STAC: https://planetarycomputer.microsoft.com/api/stac/v1/
- OpenStreetMap: https://www.openstreetmap.org/ (check ODbL attribution)
- USGS 3DEP / global DEM alternatives: use the authoritative dataset appropriate to the study region and document vertical datum.
- Local hydro-meteorological, geological, geotechnical, cadastral and building records: obtain from competent agencies and attach source metadata.
- HEC-RAS documentation: https://www.hec.usace.army.mil/software/hec-ras/
- QGIS documentation: https://docs.qgis.org/
- FEMA Hazus: https://www.fema.gov/flood-maps/tools-resources/flood-map-products/hazus

Availability, licence, spatial coverage and fitness-for-purpose must be checked for every dataset. A catalogue link is not evidence that a particular layer was downloaded or validated.

## 5. Thesis references visible in the bibliography

The thesis bibliography includes, among others:
- Dutta, D., Herath, S. & Musiake, K. (2003), “A mathematical model for flood loss estimation,” *Journal of Hydrology*, 277(1), 24–49.
- Hammond, M.J. et al. (2015), “Urban flood impact assessment: a state-of-the-art review,” *Urban Water Journal*, 12(1), 14–29.
- HAZUS-MH (2003), *Flood Model: Technical Manual*, FEMA.
- Jalayer, F. et al. (2016), “Performance-based flood safety-checking for non-engineered masonry structures,” *Engineering Structures*, 106, 109–123.
- Kelman, I. & Spence, R. (2004), “An overview of flood actions on buildings,” *Engineering Geology*, 73(3), 297–309.
- Kreibich, H. et al. (2009), “Is flow velocity a significant parameter in flood damage modelling?”, *Natural Hazards and Earth System Sciences*, 9(5), 1679–1692.
- Merz, B. et al. (2010), “Assessment of economic flood damage,” *Natural Hazards and Earth System Sciences*, 10(8), 1697–1724.
- Scawthorn, C. et al. (2006), “HAZUS-MH flood loss estimation methodology. II. Damage and loss assessment,” *Natural Hazards Review*, 7(2), 72–81.
- Thieken, A.H. et al. (2005), “Flood damage and influencing factors,” *Water Resources Research*, 41(12).

These are transcribed from the thesis bibliography and should be checked against the original publications before formal citation in a new paper or design report. The thesis also discusses FEMA/NFIP, ASCE flood provisions, erosion, scour, hydrodynamic loading and breakaway walls.

## 6. Release gates before engineering use

1. Import and hash the thesis source datasets, original calculation workbooks, HEC-RAS files, STL/Blender models and expert survey sheets.
2. Reproduce each thesis table/figure from raw inputs; document discrepancies rather than tuning inputs to force agreement.
3. Add automated unit tests and reference cases for every equation, including edge cases and dimensional consistency.
4. Implement AHP consistency ratio, ELECTRE concordance/discordance thresholds, PROMETHEE variants and sensitivity analysis.
5. Add hazard-specific solvers or verified external model exchange for hydraulic, geotechnical, seismic and structural analysis.
6. Validate GIS/BIM coordinate transforms, topology, vertical datum and element-level data lineage.
7. Obtain independent review by qualified hydraulic, geotechnical and structural engineers before any design or safety decision.


## 6. Research evidence visual atlas (2026-12-22)

**Web module:** `platform/research-evidence-visual-atlas.html`

| Evidence source | Atlas treatment | Scientific boundary |
|---|---|---|
| Thesis Figure 18, printed p. 113 | Original vector redraw of the research workflow | Redraw is a legible explanatory reconstruction, not the original scanned figure |
| Thesis Table 21, printed pp. 114–116 | Data-layer inventory: DEM, land cover, building inventory, hydrology, soils, social/economic data | Original source, date, CRS, resolution and QA must be rechecked before reuse |
| Thesis MCDM method section, printed pp. 117 onward | Links weighting, outranking and preference methods to decision-support modules | Original decision matrices, weights and thresholds must be recovered for exact replication |
| Poldokhtar probabilistic flood-risk study (2023), DOI: 10.1016/j.ejrh.2023.101393 | Reference for HEC-RAS 2D, LS-SVM surrogate and Monte Carlo risk workflow | Published study is external evidence; its calibration and numerical outputs are not imported as this platform's results |
| Sentinel-1 Pol-e-Dokhtar study (2021), DOI: 10.1007/s11069-020-04414-w | Remote-sensing and ground-displacement evidence | Event-specific observations must not be generalized without spatial/temporal checks |
| Flood fragility/loss study (2020), DOI: 10.1016/j.ress.2020.106971 | Lognormal fragility formula and depth-duration discussion | Browser calculator is illustrative; median and dispersion require calibration |
| Microscale flood damage review (2022), DOI: 10.3390/su142113817 | Evidence for building/component-level loss assessment | Review findings are not a substitute for local empirical damage data |
| Bridge multi-hazard study (2021), DOI: 10.1016/j.ress.2021.107564 | Flood–earthquake and scour interaction reference | Bridge-specific models cannot be transferred directly to buildings |

### Browser calculation components

- Drag screening: (F_D=\frac12\rho C_D A v^2).
- Scenario EAL: (EAL=\sum_i\lambda_i E[L\mid S_i]).
- Illustrative lognormal fragility: (P(DS\ge k\mid IM)=\Phi(\ln(IM/\theta)/\beta)).
- Monte Carlo drag interval: 10,000 seeded uniform draws for velocity and drag coefficient; this is a reproducible demonstration, not a calibrated uncertainty model.

The atlas explicitly distinguishes (1) thesis-reported evidence, (2) published external research, (3) newly redrawn conceptual diagrams, and (4) illustrative browser calculations. It does not host the full thesis PDF publicly and does not claim to run HEC-RAS, FLOW-3D, CFD, FEM, scour solvers, or validated building fragility models in the browser.
