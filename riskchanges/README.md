# M.A.S.A. Systemic Multi-Hazard Risk Assessment Lab

English-language systems-engineering prototype hosted on GitHub Pages.

## Model architecture
1. Define system boundary, scale, objectives, assets and population.
2. Enter multi-hazard drivers, annual exceedance probability, compound triggers and climate trends.
3. Represent elements at risk as coupled subsystems: built environment, lifeline infrastructure, population/livelihoods, ecosystems and governance/emergency response.
4. Quantify exposure, vulnerability, criticality and adaptive capacity for each subsystem.
5. Define directed dependencies in a signed interdependency matrix. Positive links transmit risk; negative links represent protective or buffering effects.
6. Define reinforcing (R) and balancing (B) feedback loops.
7. Propagate direct risk through the network iteratively and evolve the risk state across annual time steps.
8. Compare intervention portfolios, identify leverage points and calculate indicative BCR/NPV.

## Important scientific qualification
This is a screening-level, transparent deterministic prototype. It is not a calibrated system dynamics model, probabilistic multi-hazard model, Bayesian network, copula model, event tree, agent-based model or validated fragility/loss engine. Normalized hazard intensities, vulnerability, dependencies and loop strengths require empirical calibration or structured expert elicitation. The annual trajectory is a simplified dynamic sensitivity model. BCR/NPV are indicative and depend on the assumed conversion of risk-index reduction into avoided economic loss.

## Conceptual basis
- Cees J. van Westen et al., multi-hazard risk assessment and decision making.
- RiskChanges: exposure, loss, risk, future scenarios and cost-benefit analysis.
- Systems extension: interdependencies, cascading impacts, reinforcing/balancing feedback and adaptive capacity.

## Site investigation and structural screening extension
The site-study panel accepts manual values for Vs30, PGA, PGV, groundwater depth, slope, allowable bearing pressure, estimated settlement, a user-supplied site amplification factor and spectrum corner periods. It displays a Vs30-based preliminary site class and threshold flags for follow-up investigation. The Vs30 class boundaries are indicative screening bins and are not a substitute for the applicable local code classification.

The structural panel supports common structural-system categories, building height, a period override or approximate height-period estimate, yield and ultimate drift thresholds, and a yield base-shear coefficient. It plots a simplified elastic response spectrum and a bilinear drift-capacity function. The displacement estimate is Sd = Sa(T) g T² / (4π²); the global drift proxy is Sd/H. The demand-to-ultimate-drift ratio is a screening indicator only. It is not an inter-storey drift calculation, nonlinear static analysis, response-history analysis, fragility curve, geotechnical site-response analysis or code-compliance check. Importance factor and spectrum parameters are user-supplied simplifications. Structural-system coefficients are illustrative defaults and must be replaced with project/code-specific values.

## Performance-based multi-hazard design extension
The PB-MH panel accepts hazard-specific annual event rates, demand-to-reference-capacity ratios and explicit sequence/interaction multipliers. For each hazard, it evaluates conditional exceedance of IO, LS and CP limit states with a lognormal fragility function:
P(DS ≥ LS | D) = Φ[ln(D / θLS) / β]
where θLS is the user-entered median demand/capacity threshold and β is the lognormal dispersion. The selected engineering solution applies an illustrative multiplier to median capacity. Annual exceedance rates are calculated as the sum of hazard-specific event rate × conditional exceedance probability; conversion to annual probability uses 1 − exp(−rate), assuming independent Poisson event occurrence. This aggregation is not a joint probability model for dependent or cascading hazards. Sequence multipliers are explicit user assumptions, not empirically calibrated coupling models.

The module reports hazard-specific limit-state exceedance, aggregated annual IO/LS/CP rates, fragility curves, a target-rate comparison and indicative present value of retrofit capital plus maintenance cost. It is a transparent scenario-screening tool. The current solution multipliers, hazard rates, demand ratios, fragility medians and dispersion are not code-prescribed or validated values. They must be calibrated for the relevant structural typology, materials, detailing, site conditions and hazard intensity measures. Do not use the tool for final design certification, life-safety certification or replacement of nonlinear structural analysis, geotechnical investigation, fire engineering, flood engineering or applicable building-code checks.

### Performance objectives and engineering solution families
- Immediate Occupancy (IO): limited damage and rapid continued use, subject to project-specific acceptance criteria.
- Life Safety (LS): controlled damage and low likelihood of life-threatening failure.
- Collapse Prevention (CP): prevention of global collapse under the defined assessment scenario; significant damage may remain.
- Candidate solution families include ductility and capacity design, member/connection strengthening, lateral-system upgrades, response control or isolation, robustness and redundancy, nonstructural restraint, flood resilience, fire protection, foundation/geotechnical mitigation and recovery planning. Each must be selected against the governing hazard and failure mechanism, then verified with hazard-appropriate analysis and standards.


## Excel engineering deliverable
The interface provides a browser-side Excel export using ExcelJS. The workbook contains an input register, hazard scenarios, subsystem inputs, signed dependency matrix, system results and KPIs, annual trajectory, site/structural screening, PB-MH hazard-level fragility results, a consolidated assumptions/limitations register, and a Charts worksheet containing snapshots of the six rendered model plots. The export reflects the latest successful browser simulation and entered values. Chart snapshots are images; the numerical source data are retained in the corresponding worksheets.

The Excel export requires a network connection to load the ExcelJS browser library from jsDelivr. No user-entered assessment data are uploaded to a server by the export function; workbook generation occurs in the browser.
