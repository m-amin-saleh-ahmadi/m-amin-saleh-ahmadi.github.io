# M.A.S.A. PINN feedback-learning engine

This is an executable **research implementation**, not a trained or deployed model. It combines:

1. **Physical learning:** a 2-D depth-averaged shallow-water PINN. Automatic differentiation evaluates continuity and conservative momentum residuals, including bed slope, Manning friction, rainfall and infiltration.
2. **Statistical learning:** a heteroscedastic observation likelihood predicts state-dependent uncertainty. A held-out calibration split produces conformal absolute-residual interval multipliers.
3. **Feedback assimilation:** new, quality-checked observations can warm-start a new training run. Existing validation rows remain excluded; every run writes a new checkpoint and manifest. Promotion remains a separate human-reviewed step.

## Install

```bash
python -m pip install -r engine/pinn/requirements.txt
```

## Input CSV

Required columns: `x,y,t,h,u,v`. Coordinates are metres, time seconds, depth metres, velocities m/s. All rows must use one documented projected CRS, vertical datum and time origin. Optional columns: `split` (`train` or `validation`), `is_initial` (0/1), `is_boundary` (0/1), and `sample_id`.

Never label a row validation if it was used to fit, tune or select the model. Keep event- or time-separated holdouts to prevent leakage.

## Train

```bash
python engine/pinn/feedback_learning.py train \
  --csv data/observations.csv \
  --out artifacts/pinn/run-001 \
  --epochs 2000 --collocation 4096 \
  --x-scale 1000 --y-scale 1000 --t-scale 3600 \
  --h-scale 5 --u-scale 3 --g 9.80665 \
  --manning-n 0.035 --rainfall 0 --infiltration 0 \
  --bed-slope-x 0 --bed-slope-y 0
```

## Assimilate feedback

```bash
python engine/pinn/feedback_learning.py assimilate \
  --checkpoint artifacts/pinn/run-001/model.pt \
  --manifest artifacts/pinn/run-001/manifest.json \
  --base-csv data/observations.csv \
  --feedback-csv data/new_quality_checked_observations.csv \
  --out artifacts/pinn/run-002 --epochs 1000
```

The feedback CSV must contain only newly accepted observations; validation rows are not used for optimization. The previous checkpoint is used as a warm start. The new run is immutable and separately auditable.

## Objective and limits

The total objective combines normalized observation negative log likelihood, continuity, x/y momentum, initial-condition and boundary-condition losses. Trainable log-variance weights balance task losses; they are clamped for numerical stability. The output head predicts positive depth and log observation variance.

This first version assumes a hydrostatic, depth-averaged shallow-water model and constant Manning n / bed slopes over the training domain. It is not a substitute for wetting/drying-capable finite-volume solvers, calibration of roughness/topography, or expert boundary-condition review. It does not infer unknown forcing. For spatially variable topography, extend the bed-elevation input with a differentiable and independently verified terrain representation.

A checkpoint is **research-only** until an independent solver/field benchmark, mass-balance test, spatial-temporal holdout, interval calibration, sensitivity/OOD review and domain approval are recorded. The code does not deploy, publish or control external systems.
