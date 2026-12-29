# M.A.S.A. Singular Fractal Federation — Integration Contract

## Architecture objective
One canonical identity and control plane coordinates autonomous specialist nodes. The system is singular in identity, registries, interoperability contracts, governance and observability; federated in execution, domain expertise, data ownership and release lifecycle. It is not a monolithic application or shared database.

## Canonical layers
1. Root/control plane: identity, node index, ownership tree, typed graph, policies and status aggregation.
2. Trunk/integration contracts: stable IDs, result-envelope schema, provenance, event semantics, units/CRS and review gates.
3. Branches/specialist sites: R&D, Risk, MHRP, QC and CEE retain exclusive authority over specialist methods and outputs.
4. Modules/capabilities: recursively decompose into pages, calculators, datasets, workflows, tests and evidence.
5. Leaves/deliverables: calculations, model outputs, reports, exam explanations, inspection records or validated datasets with provenance.

## Fractal invariants
- Every recursive unit has stable ID, parent ID, owner, purpose, inputs, outputs, dependencies, acceptance criteria, evidence and status.
- Ownership is a strict tree: each non-root node has one parent and no cycles.
- Cross-domain collaboration is a separate typed capillary graph; lateral edges never create another owner.
- Aggregation is bottom-up: evidence → capability → module → specialist node → network view. Distribution is top-down: policy/context → node → module → task.
- Children inherit governance constraints, never permission to alter parent or sibling canonical data.
- Every specialist node remains useful if root discovery is unavailable; federation is additive, not a hard runtime dependency.

## Singular integration
- `data/federation-node-index.json` is read-only discovery metadata; each node descriptor remains owned by its repository at `data/masa-node.json`.
- Node metadata contract v1.0.0 is separate from the result interchange contract.
- Cross-node results use M.A.S.A. Result Envelope v2.
- Preserve method, assumptions, source references, units/CRS where applicable, temporal/spatial coverage, uncertainty, limitations and validation status.
- No silent unit conversion, CRS inference, calibration, peer-review status or engineering approval.
- Transfers are curated references, human-reviewed sanitized hand-offs or explicitly implemented adapters with visible confirmation.

## Statistical and physics-informed learning
- Statistical learning is domain-owned and requires versioned evidence, independent train/validation/test partitions, baselines, calibration diagnostics, uncertainty and out-of-distribution warnings.
- Physics-informed learning requires governing equations, boundary/initial conditions, parameter domains and residual diagnostics.
- PINN loss reduction or synthetic demonstrations are not predictive validation.
- Monitoring creates versioned review proposals; no automatic retraining or model promotion.
- CEE learning analytics remain educational; QC inspection evidence remains project-controlled and is not silently repurposed as general training data.

## Runtime control plane
`assets/js/masa-singularity-core.js` exposes read-only registry, graph, tree and node-contract discovery. It checks descriptor identity and contract version, reporting unavailable nodes without blocking specialist sites. It does not execute remote code, transfer project records or write to another repository.

## Validation and release gates
1. JSON syntax and contract version.
2. Unique node IDs, canonical repository and URL consistency.
3. Single-parent tree, cycle detection and valid typed lateral edges.
4. Result provenance, units/CRS declarations and validation state.
5. Specialist numerical regression and independent scientific review.
6. Repository build, browser/security checks and Pages deployment.
7. Post-deployment runtime smoke and human approval for public release.

Merge, deployment, runtime health and scientific validation are separate states.

## Scope boundaries
- R&D: hazard science, hydrology, GIS/EO and reproducible research.
- Risk: probabilistic risk, uncertainty, cascades and decision analysis.
- MHRP: multi-hazard planning, resilience, recovery and knowledge-to-action.
- QC: coatings, blasting, corrosion, inspection and industrial asset integrity.
- CEE: Iranian civil-engineering exam learning for calculations, supervision and execution.
- Root/Fractal: identity, recursive decomposition, integration, governance and orchestration—not ownership of specialist calculations.
