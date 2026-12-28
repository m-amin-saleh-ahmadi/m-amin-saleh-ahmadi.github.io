# M.A.S.A. Learning Fabric — Module Integration Guide

## Purpose

This package provides one shared statistical-learning core and a registry-driven physics-informed learning layer for the six M.A.S.A. destinations. Each site's `data/learning-profile.json` declares module-level statistical methods and the physics plugins that are scientifically relevant to that module.

The shared fabric is a framework and executable baseline. It is not a set of pretrained or field-validated project models.

## Shared statistical methods

- `fit_ridge`: deterministic L2-regularized regression baseline.
- `fit_logistic`: binary logistic-regression baseline.
- `regression_metrics`: bias, MAE, RMSE and R².
- `gaussian_nll`: heteroscedastic Gaussian likelihood diagnostic.
- `interval_coverage` and `conformal_radius`: uncertainty calibration.
- `assert_disjoint_ids`: train/evaluation leakage guard.
- `ewma`: process and time-series monitoring.
- `zscore_outliers`: baseline anomaly screening; use robust/seasonal alternatives when assumptions fail.
- `rolling_mean_forecast`: transparent short-horizon baseline, not a seasonal forecasting model.

The browser API exposes per-module regression, classification, diagnostics, uncertainty and capability routing through `window.MASA.Learning.runModule(moduleId, input)`.

## Physics-informed plugins

| Plugin ID | Governing relation | Intended module domains |
|---|---|---|
| `shallow_water_2d` | Depth-averaged mass and conservative momentum | Flood hydraulics, hydrodynamic hazard |
| `heat_diffusion_1d` | Transient heat diffusion | Thermal exposure, materials, coatings |
| `fick_diffusion_1d` | Fickian species diffusion | Corrosion and transport through coatings |
| `elasticity_1d` | 1-D dynamic or quasi-static linear elasticity | Structural and material response |
| `euler_bernoulli_beam_1d` | (EI w'''' - q = 0) | Slender-beam response |
| `terzaghi_consolidation_1d` | (u_t - c_v u_{zz} = 0) | 1-D saturated-soil consolidation |
| `darcy_seepage_2d` | (
ablacdot(K
abla h)=0) | Steady saturated seepage |
| `wave_equation_1d` | (u_{tt} - c^2 u_{xx} - s = 0) | Bounded seismic/structural wave problems |
| `arrhenius_cure_kinetics` | (d\alpha/dt - A e^{-E_a/(RT)}(1-\alpha)^n = 0) | Thermoset coating/material cure |

`evaluate_physics_residual(plugin_id, ...)` dispatches a residual operator by stable plugin ID. `PhysicsInformedMLP` supplies a generic coordinate network with a heteroscedastic observation head. `hybrid_loss` combines statistical observation likelihood with PDE, initial-condition and boundary-condition penalties. `train_physics_informed_step` performs a clipped optimizer step. The specialized `ShallowWaterPINN` remains available for the 2-D hydrodynamic system.

## Module routing across the six sites

- **Main:** orchestration, research intelligence, geospatial quality and flood-physics routing.
- **R&D:** flood hydrodynamics, site investigation/consolidation/seepage, structural/material response and spatial/research statistics.
- **Risk:** probabilistic hazard frequency, structural fragility pathways, loss uncertainty, cascading risk and mitigation optimization.
- **MHRP:** multi-hazard evidence fusion, resilience pathways, recovery/resource allocation and knowledge intelligence.
- **QC:** inspection/process statistics, Fickian corrosion transport, thermal diffusion and Arrhenius cure, material response and coating-system ranking.
- **CEE:** learner analytics, structural/beam/wave mechanics, hydraulics, geotechnical consolidation/seepage and construction process control.

Statistical methods apply across every registered module. Physics plugins apply only where a defensible equation and boundary-value problem exist. Search, social routing, exam text, orchestration, MCDA and planning are not forced into artificial PDEs.

## Required inputs and promotion gates

Every physics run must declare coordinate convention, SI units or documented nondimensionalization, material/constitutive parameters, forcing, initial conditions, boundary conditions and source provenance. A plugin ID alone does not establish a valid physical problem.

Before model promotion require:
1. Leakage-safe train/validation/test partitions.
2. Manufactured-solution and autograd verification.
3. Comparison with a trusted numerical solver or analytical baseline.
4. Independent field/event holdouts where available.
5. Positivity, conservation and domain-specific invariant checks.
6. Uncertainty calibration, sensitivity and domain-shift checks.
7. Versioned model card, reproducibility record, expert approval and rollback path.

Current governance deliberately records: no connected real-project training datasets, no trained weights, no completed field validation, no automatic promotion and no server-side cross-site event bus.
