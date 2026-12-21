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
