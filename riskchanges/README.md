# M.A.S.A. — Physics-Informed Risk & Systems Planning

A map-free, Persian-first GitHub Pages decision-support workspace for multi-hazard risk screening, physics-constrained learning, systems thinking, cascading-risk scenarios, mitigation planning, and preliminary structural-system prioritization.

## Open the website
After GitHub Pages is enabled and the first deployment succeeds:
https://m-amin-saleh-ahmadi.github.io/riskchanges/

## Current capabilities
- Manual project, exposure, asset, planning-horizon and discount-rate inputs.
- Seven hazard drivers: flood, earthquake, landslide, wildfire, drought, extreme heat and storm.
- User-entered annual probabilities, normalized intensities, vulnerability and consequence weights.
- A small physics-constrained neural surrogate for damage ratio, with bounded output, zero-intensity boundary and monotonicity penalties.
- Optional observed intensity / damage-ratio pairs for calibration.
- Directed hazard-coupling matrix and simplified cascade screening.
- Annualized expected loss screening (AAL).
- Mitigation-package comparison, BCR indicator, weighted criteria, TOPSIS and Pareto screening.
- Preliminary structural typology ranking by the supplied multi-hazard profile.
- Charts, tables, process schematic, CSV/JSON export and print report.

## Run locally
Open `index.html` in a modern browser. No build step, backend or map provider is required.

## Important scientific limitations
This is RiskChanges-inspired, not the official RiskChanges application or a certified implementation. The included physics-informed surrogate is a lightweight constrained neural model, not a validated hazard-specific PINN solving a calibrated PDE. Without observed data it learns from a synthetic physics prior. Cascade effects use a simplified scenario multiplier, not a joint-probability/coplanar or time-dependent event model. TOPSIS/Pareto rank predefined options; they do not generate or optimize structural designs. Structural-system profiles are illustrative and must not be used as design capacities or code compliance evidence.

All outputs are preliminary decision-support screening. Site-specific hazard modelling, independent validation, geotechnical and structural engineering, applicable codes, uncertainty analysis and expert review are required before implementation.

## Repository
- `index.html` — application interface
- `styles.css` — responsive design
- `app.js` — browser-side model and decision analytics
- `docs/MODEL_METHOD.md` — equations, assumptions and limits
- `.github/workflows/pages.yml` — GitHub Pages deployment



## Integrated deployment
This application is published as a subpath of the account's primary GitHub Pages site, in `riskchanges/`. No external hosting or infrastructure is required.
