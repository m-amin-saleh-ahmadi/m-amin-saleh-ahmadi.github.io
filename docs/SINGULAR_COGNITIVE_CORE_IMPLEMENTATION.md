# M.A.S.A. Singular Cognitive Core — implementation contract

## Role
The central repository is the network control plane. It owns the canonical federated module registry, typed knowledge graph, shared statistical primitives, physics-plugin eligibility, scheduler policy, model governance and audit contracts. MHRP, SDE, QC, CEE, R&D and Risk retain ownership of their domain algorithms, project records, tests and independent releases.

## Fractal / singular topology
- **Root:** M.A.S.A. central control plane.
- **Trunk:** identity, contracts, knowledge graph, scheduler, provenance, observability and governance.
- **Branches:** R&D, Risk, MHRP, QC, CEE and Fractal.
- **Child branch:** SDE remains under MHRP.
- **Leaves:** specialist calculators, models, datasets, reports and validated artifacts.
- **Capillaries:** typed cross-domain transfer routes. A relationship never grants data-write authority.
- **River:** source → intake → quality gate → specialist model → verification → decision artifact.
- **Feedback loop:** verified field/benchmark outcome → residual/error record → recalibration/reweighting → revalidation.

## Central cognitive cycle
1. Discover the canonical site and module registry.
2. Build the specialist dependency DAG; reject unknown nodes and cycles.
3. Rank only currently executable modules using criticality, expected impact, uncertainty, freshness and compute cost. Dependencies always take precedence.
4. Execute connected specialist adapters in their owning domains; absent adapters are marked `blocked_no_handler`, never simulated as successful.
5. Collect typed outcomes with units, provenance, assumptions, uncertainty, model version and validation state.
6. Call the shared `engine/learning_fabric.py` regression, Gaussian NLL, interval coverage, conformal calibration and leakage-guard primitives; apply statistical ensemble updates only from independently verified feedback on compatible tasks and units.
7. Route physics only through module-declared plugins; connect `engine/pinn_feedback.py` for verified adaptive PINN loss weights and residual-based sampling, then apply residual gates only where governing equations, constitutive laws, units and initial/boundary conditions are defensible.
8. Persist an audit event and produce a screening-only report. Operational decisions remain gated by specialist validation and human approval.

## Cross-module learning policy
The network shares methods, model cards, validation diagnostics and permitted derived results—not raw project records by default. Each transfer edge has source, destination, relation, data classification and required metadata. QC project inspection records are not sent to CEE; only public generic methods may transfer. CEE educational examples do not constitute project design approval. SDE receives MHRP structural-risk briefs; MHRP receives SDE verified option and residual-risk summaries.

## Model lifecycle
`draft → candidate → validated → approved → deprecated`.
Validation requires disjoint train/validation data hashes, metrics, calibration, leakage checks, independent validation, reproducibility record, model card and artifact SHA-256. Physics models additionally require passing residual checks. Promotion to `approved` requires explicit human approval. Automatic promotion is disabled.

## Persistence and runtime
- `data/knowledge-graph.json` and `data/singular-cognitive-registry.json` are versioned, public, read-only canonical metadata.
- `engine/singular_cognitive_core.py` provides deterministic scheduling, provenance validation, typed transfers, verified learning and model governance.
- `cloudflare/worker/migrations/0002_singular_cognitive_fabric.sql` adds persistent D1 stores for graph records, model cards, feedback and audit events.
- Worker API writes require bearer authentication; public reads expose only approved metadata.
- The push deployment workflow attempts D1 schema/migration and Worker deployment when Worker files change; a separate manual workflow requires explicit `DEPLOY` confirmation. No secret is placed in browser code.
- GitHub Pages does not run Python or provide cross-device server persistence by itself.

## Honest deployment status
The central code and D1 migration pass CI, but the first post-merge production attempt failed at the D1 import endpoint with Cloudflare authorization code `10000`; the Worker deployment was skipped. The Cloudflare API token needs Account → D1 → Edit permission before the automatic push deployment can complete. No model weights, raw project datasets or field-validated predictions are implied.


## Production D1 permission prerequisite
The repository's push deployment workflow applies `schema.sql` and then the versioned D1 migration before deploying the Worker. The 2026-12-29 deployment attempt authenticated to Cloudflare but the D1 import endpoint returned API authorization code `10000`; the Worker deployment was therefore correctly skipped. The Cloudflare API token must include **Account → D1 → Edit** permission for the `masa-db` database. The token value is never printed or embedded in client code. After updating the token permission, rerun the Worker deployment workflow; do not bypass the schema step.
