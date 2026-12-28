# M.A.S.A. Learning Singularity — Statistical + Physics-Informed Fabric

## Scope
One shared learning and model-governance layer serves the six specialist sites. Each site retains its own domain engine and data ownership. The shared layer provides statistical baselines/diagnostics, uncertainty calibration, leakage guards, physics-plugin contracts, model metadata and versioned result envelopes.

## Runtime
- Browser: `assets/js/masa-learning-fabric.js` exposes `window.MASA.Learning`.
- Canonical registry: `data/learning-fabric-registry.json`.
- Per-site profile: `data/learning-profile.json` in each of the six repositories.
- Python research engine: `engine/learning_fabric.py`.
- Existing shallow-water model remains in `engine/pinn_feedback.py`.

## Statistical learning available in the shared Python core
- Ridge regression and binary logistic regression baselines.
- Bias, MAE, RMSE and R².
- Heteroscedastic Gaussian negative log-likelihood.
- Prediction interval coverage and split-conformal residual radius.
- Explicit train/evaluation ID disjointness guard.
- Browser-side equivalents for diagnostics, conformal radius and EWMA.

These are reusable primitives, not pre-trained site models. The module profiles register domain-specific method targets for routing; a listed candidate is not proof that its specialist data adapter or trained estimator is already connected. Feature engineering, target definitions, group/time splits, and calibration must be selected per task. The browser API exposes module discovery, plugin eligibility, ridge/logistic fitting and an explicit adapter registration hook.

## Physics-informed deep learning
The PyTorch factory supports trainable coordinate MLPs with a mean head and a heteroscedastic variance head. Hybrid loss combines data likelihood, PDE residuals, initial conditions and boundary conditions.

Implemented residual plugins:
- 2-D shallow-water model: existing `engine/pinn_feedback.py`.
- 1-D heat diffusion.
- 1-D Fickian diffusion.
- 1-D linear elasticity.
- 1-D Euler–Bernoulli beam.

The one-dimensional plugins are manufactured-solution tested. They are deliberately narrow reference models, not universal representations of tanks, complex coatings, soil constitutive behaviour, three-dimensional structures or coupled hazards. Extend only with governing equations, constitutive laws, units, initial/boundary conditions and independent benchmarks.

## Site-to-module routing
- Main: orchestration, network health, geospatial quality, research intelligence and planning.
- R&D: flood hydraulics, GIS/EO, site investigation, structural/material response.
- Risk: hazard frequency, fragility, loss, cascading risk and mitigation decisions.
- MHRP: multi-hazard synthesis, resilience pathways, recovery and resource allocation.
- QC: coating inspection statistics, Fickian transport/corrosion, thermal cure and material response.
- CEE: learner/item analytics, structural mechanics, beam response, hydraulics and geotechnical methods.

Statistical learning applies across all modules. PINN applies only to modules with a defensible physical state, governing equations and boundary/initial conditions. Research search, social routing, exam content ranking and network orchestration remain statistical/causal/optimization problems—not artificial PDEs.

## Governance gates
1. Immutable source IDs, provenance, units, coordinate/time references and versioned schemas.
2. Leakage-safe temporal/group holdout; no test residuals in training or adaptive sampling.
3. Statistical baseline before deep model.
4. Manufactured-solution and numerical-solver verification.
5. Independent field/event holdout, mass/energy balance and positivity checks where applicable.
6. Calibration, domain-shift and sensitivity assessment.
7. Model card, reproducibility record, human engineering approval and rollback.
8. No automatic promotion or autonomous engineering decisions.

## Deployment and honest status
GitHub Pages hosts the browser-side registry and diagnostics. PyTorch training belongs in a controlled Python/compute environment; GitHub Pages does not run Python server-side. No trained weights, real project dataset, field validation, cross-device server event bus or automatic model promotion is claimed by this framework.
