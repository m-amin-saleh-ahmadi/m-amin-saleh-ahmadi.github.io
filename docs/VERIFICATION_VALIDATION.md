# Verification and validation protocol

## Verification
- Unit tests for formulas, probability constraints, unit conversions and normalisation.
- Independent hand calculations for benchmark cases.
- Geometry validity, CRS and topology tests.
- Conservation and mass-balance checks where applicable.
- Numerical convergence, stability and reproducibility with recorded seeds.
- API schema, missing-field, invalid-unit and boundary-condition tests.
- Regression tests on versioned reference datasets.

## Validation
- State intended use, users, domain, resolution, time horizon and acceptance thresholds.
- Compare outputs with independent observed events and impacts.
- Use spatial/temporal holdouts; prevent calibration/validation leakage.
- Report bias, MAE/RMSE, calibration, Brier/reliability and interval coverage as appropriate.
- Test extreme-event representation, distribution shift and non-stationarity.
- Conduct sensitivity and uncertainty analysis, expert review and independent assurance.
- Document limitations and prohibited uses.

A deterministic arithmetic check confirms only implementation of that arithmetic under tested inputs. It does not validate hazard probabilities, exposure completeness, vulnerability functions, event dependence or loss tails. Synthetic examples must remain labelled as synthetic.
