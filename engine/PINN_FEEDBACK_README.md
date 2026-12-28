# Hybrid PINN feedback engine

This is an executable research scaffold for a bounded 2-D shallow-water case.

- pinn_feedback.py: PyTorch coordinate PINN, positive water-depth output, continuity and conservative momentum residuals, Manning friction, heteroscedastic Gaussian observation likelihood, bounded loss feedback, residual-adaptive collocation probabilities and holdout diagnostics.
- test_pinn_feedback.py: dependency-light tests for statistical diagnostics and feedback control.

## Training contract

Use a versioned, licensed dataset with explicit SI units, CRS, vertical datum, UTC/time origin, bathymetry/DEM, roughness, rainfall/infiltration, initial state and boundary hydrographs. Split holdouts by event and/or spatial-temporal blocks; avoid leakage from adjacent pixels or time slices.

Install PyTorch in an isolated research environment. Normalize coordinates and physical variables using training-only statistics and record inverse transforms. Train with observation likelihood and PDE residuals. The model learns aleatoric variance from its statistical head; epistemic uncertainty requires independently trained ensembles or another justified method. Recompute validation metrics on untouched events. Never feed validation/test residuals into training or adaptive sampling.

At each feedback cycle:
1. Compute training PDE residuals and observation likelihood.
2. Update bounded loss weights from training diagnostics.
3. Increase collocation probability in high-residual regions while retaining uniform exploration.
4. Validate on untouched events: bias, MAE, RMSE, Gaussian NLL and interval coverage.
5. Diagnose data, boundary, parameter, model-form and numerical error separately.
6. Retrain only on approved training data; preserve prior checkpoints and lineage.
7. Require benchmark, conservation, uncertainty, robustness and expert gates before promotion.

The code does not fetch external data, publish models, run a live event bus, or autonomously approve engineering actions. No trained weights or real-world performance claim is included.
