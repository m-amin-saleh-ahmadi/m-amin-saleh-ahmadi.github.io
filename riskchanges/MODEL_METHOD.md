# MASA Physics-Informed Risk & Systems Planning

## Purpose
Map-free, manually parameterized decision support for multi-hazard risk screening, systemic interactions, mitigation planning and preliminary structural-system prioritization.

This is **RiskChanges-inspired**, not the official RiskChanges application, its model library, or a certified reproduction of internal algorithms.

## Workflow
1. Define the planning system, population, asset value, replacement cost, horizon and discount rate.
2. Enter normalized hazard intensity, annual probability, baseline vulnerability and consequence weight.
3. Train a bounded monotonic neural surrogate for damage ratio.
4. Calculate annualized scenario loss and a simplified systemic interaction factor.
5. Compare mitigation packages and structural typologies.
6. Rank alternatives with weighted criteria and TOPSIS; identify Pareto non-dominated alternatives.
7. Export JSON/CSV and print the report.

## Physics-informed surrogate
The browser model is a small single-hidden-layer neural network with sigmoid output, trained using user-entered intensity / observed damage-ratio pairs when available. Otherwise, a synthetic physics-prior curve generates training points. The objective includes data fit, a zero-intensity boundary penalty, and pairwise monotonicity constraints. The sigmoid constrains output to [0, 1].

This is a lightweight physics-constrained learning surrogate, **not a validated hazard-specific PINN solving a calibrated PDE**. It does not establish generalization to unseen regions or hazards. A full PINN extension requires hazard-specific governing equations, boundary/initial conditions, dimensional inputs, validated observations and independent validation.

## Risk screening equations
For hazard h:
- Damage ratio = f_PINN(intensity) × vulnerability × consequence weight, clipped to [0, 1].
- AAL_h = asset value × annual probability × damage ratio.
- AAL_base = sum of AAL_h.

A simplified cascade factor is computed from user-entered directed coupling coefficients:
- C = 1 + min(0.5, 0.15 × sum(intensity_i × coupling_ij × probability_j)).
- AAL_system = AAL_base × C.

This is a screening approximation only. It is not a joint probability model, copula, conditional event tree, fault tree, time-dependent cascading simulation or calibrated multi-hazard event set. A simple AAL sum may double-count losses when hazards are dependent.

## Decision analysis
The prototype evaluates predefined mitigation packages and structural typologies against risk reduction, lifecycle cost (reversed cost criterion), equity, critical-function performance and environmental performance. Criteria are normalized and weighted. TOPSIS closeness and Pareto dominance are calculated. Direct weights are used; AHP pairwise comparison and consistency ratio are not implemented. Multi-objective analysis ranks the supplied option set; it does not generate designs or solve a continuous optimization problem.

## Structural system screening
Structural typologies have illustrative relative profiles. These are not code-based capacities or site-specific fragility functions. A final choice requires site-specific hazard parameters, geotechnical investigation, structural analysis under applicable codes, material/detailing/construction/maintenance data, lifecycle costing, serviceability and recovery targets, and independent engineering review.

## Data quality
Record units, sources, dates, uncertainty ranges and responsible analysts for every input. Do not mix normalized indices with physical engineering quantities without a documented transformation. Distinguish annual probability from return period and event probability. Validate the surrogate against independent data; report calibration error and uncertainty.

## Technical limits
- Static GitHub Pages frontend; calculations run in the user's browser.
- No backend, account database, collaborative workspace or remote ML training.
- No GIS, map, external data ingestion or automated observation collection.
- Outputs are preliminary screening evidence, not design certification or a substitute for engineering judgement.
