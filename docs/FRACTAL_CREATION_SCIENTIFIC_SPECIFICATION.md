# M.A.S.A. Fractal Creation System — Scientific Specification

**Version:** 1.0.0  
**Status:** design specification; not evidence of a trained PINN, production event bus, or autonomous scheduler.  
**Applies to:** Main Portal, R&D, Risk, MHRP, QC and CEE.

## 1. System boundary and scientific semantics

The fractal tree is a recursively decomposable socio-technical information system. Its roots represent problem formulation and causal evidence; the trunk is a governed data pipeline; meanders are feedback and rework paths; branches are independently owned domain applications; capillaries are typed interfaces; leaves are observability signals; fruits are verified artifacts.

The river and tree are **architectural metaphors**. Fluid-mechanics equations must not be applied to arbitrary website traffic, data movement, project schedules or social networks. They apply only to a physical-flow model with defined geometry, state variables, constitutive assumptions and boundary/initial conditions.

Represent the federation as a directed, typed graph:

\[
\mathcal G=(V,E,\tau_V,\tau_E),\qquad e=(v_i,v_j)\in E
\]

where each node has a stable identifier, owner, domain, lifecycle state and evidence lineage; each edge declares an allowed exchange type, schema version, permission mode and provenance. Recursive decomposition is permitted only while child nodes retain explicit ownership and acceptance criteria. A fractal visual pattern does not imply mathematical self-similarity of every subsystem.

## 2. Causal roots and evidence discipline

Use a causal workflow appropriate to the question:

- 5 Whys and Ishikawa for structured hypothesis generation, not proof.
- FTA/ETA and Bow-tie for scenario logic and barrier analysis.
- FMEA for failure modes, effects, causes, controls and action priority.
- Directed acyclic causal graphs for explicit causal assumptions.
- Bayesian updating when new evidence changes uncertainty.

For a hypothesis H and evidence E:

\[
P(H\mid E)=\frac{P(E\mid H)P(H)}{P(E)}
\]

The posterior is only as credible as the likelihood model, sampling process and evidence quality. Observational association alone does not establish causality. Record counter-hypotheses, missingness, measurement error, selection bias and the provenance of each item. Use intervention claims only when the design supports them (for example, a defensible natural experiment, randomized design or explicit causal identification assumptions).

Each decision record should contain: question; decision owner; alternatives; evidence IDs; assumptions; uncertainty; constraints; acceptance threshold; decision; dissent or unresolved issues; review date.

## 3. Typed capillary contract

A cross-site artifact should carry, at minimum:

| Field | Requirement |
|---|---|
| `artifact_id`, `node_id` | Stable, non-reused identifiers |
| `schema_version` | Explicit semantic version |
| `created_at`, `valid_time` | UTC event time and domain-valid time where different |
| `source`, `provenance` | Source URI/ID, licence, transformations and lineage |
| `owner`, `scope` | Accountable domain and permitted purpose |
| `units`, `crs`, `time_basis` | Explicit when applicable; never guessed |
| `method_version`, `parameters` | Reproducible computational context |
| `uncertainty` | Distribution, interval, confidence level or explicit unknown |
| `quality_state` | Pass, warn, quarantine or fail, with test evidence |
| `approval` | Human approval state for consequential/external actions |

Validation order: syntax/schema → identity → provenance/licence → units/CRS/time → completeness → plausibility/domain rules → permission → consumer acceptance. Failed critical checks quarantine the artifact; they do not silently coerce or impute it. Retries must be idempotent and preserve the original payload.

## 4. River pipeline and meander control

The eight pipeline stages are: headwaters; intake/capture; normalization/harmonization; quality confluence; scope-routing gate; specialist channels; delta outputs; audit/renewal.

Model pipeline execution as a finite-state machine. A state transition is allowed only when its preconditions pass:

\[
s_{t+1}=T(s_t,a_t,e_t),\quad a_t\in A(s_t),\quad
\text{Guard}(s_t,a_t,e_t)=\text{true}
\]

A meander is a controlled feedback transition, not uncontrolled looping. Every loop needs a trigger, owner, retry limit, stop condition and audit event. Route upstream when provenance, units or validation fail; branch hypotheses when evidence conflicts; recalibrate only after separating data error, model-form error and parameter error. Use hysteresis or a minimum materiality threshold for noisy alerts to avoid oscillation.

## 5. Bounded PINN research candidate: 2-D shallow-water system

### 5.1 State, assumptions and equations

For a depth-averaged, hydrostatic, incompressible shallow-water approximation, define water depth h(x,y,t), depth-averaged velocities u and v, bed elevation z_b, gravitational acceleration g and Manning roughness n. In vector form:

\[
\frac{\partial h}{\partial t}+\nabla\cdot(h\mathbf u)=r-i
\]

\[
\frac{\partial(h\mathbf u)}{\partial t}
+\nabla\cdot\left(h\mathbf u\otimes\mathbf u+
\frac{1}{2}gh^2\mathbf I\right)
=-gh\nabla z_b-\frac{gn^2\|\mathbf u\|\mathbf u}{h^{1/3}}
+\mathbf S_{ext}
\]

Here r and i are rainfall and infiltration rates (m/s); \(\mathbf S_{ext}\) includes only documented, dimensionally consistent external momentum sources. The Manning friction expression is written in depth-averaged velocity form. Near dry states, the formulation requires a documented wet/dry regularization and a positivity constraint; do not evaluate the singular term at h=0.

These equations assume shallow flow, hydrostatic pressure, depth averaging and a suitable friction closure. They do not automatically represent strongly non-hydrostatic flow, complex turbulence, rapidly varied hydraulic jumps at unresolved scales, sediment transport, debris rheology, urban drainage surcharge or structural failure. Extend the governing equations only when the research question and observations justify it.

### 5.2 Initial and boundary conditions

Specify the computational domain and mesh/geometry; bed topography and vertical datum; initial depth and velocity; inflow hydrographs; outflow/stage conditions; walls/structures; rainfall/infiltration; roughness zones; and wet/dry treatment. State units, time zone/time origin, coordinate reference system, datum transformations and uncertainty for every input. Boundary conditions must be physically compatible and not inferred from the PINN's desired output.

### 5.3 Network and composite loss

A candidate network maps (x,y,t) to (h,u,v). Enforce h>0 using a positivity-preserving output transform where appropriate. Compute PDE residuals with automatic differentiation. A dimensionally normalized objective is:

\[
\mathcal L=\lambda_d\widetilde{\mathcal L}_{data}
+\lambda_c\widetilde{\mathcal L}_{continuity}
+\lambda_m\widetilde{\mathcal L}_{momentum}
+\lambda_0\widetilde{\mathcal L}_{initial}
+\lambda_b\widetilde{\mathcal L}_{boundary}
+\lambda_p\mathcal L_{physical}
\]

Each component should be normalized by a declared scale or uncertainty. Report the weighting method and sensitivity to weights; adaptive weighting must not hide a poorly satisfied physical constraint. Sample collocation points across space-time and near boundaries, wet/dry fronts and high-gradient regions. Use independent spatial and temporal holdouts; prevent leakage from neighbouring time slices or overlapping event records.

### 5.4 Verification and validation protocol

1. **Code verification:** manufactured solutions or analytical limiting cases; gradient checks; deterministic seeds; numerical precision checks.
2. **Solution verification:** collocation refinement, convergence diagnostics, residual distribution and sensitivity to architecture/weights.
3. **Benchmark validation:** compare with an independently configured trusted numerical solver (for example, a suitably configured HEC-RAS 2D or other validated shallow-water solver) and, where possible, field observations.
4. **Physical checks:** water-depth positivity, mass balance, boundary flux consistency and plausible velocity/energy behaviour.
5. **Statistical checks:** spatial/temporal holdout MAE/RMSE, bias, event-peak timing and magnitude, hydrograph error, uncertainty interval coverage and calibration.
6. **Robustness:** perturb roughness, topography, inflow and missing observations; test out-of-distribution events and domain shifts.
7. **Reproducibility:** publish model card, data/version hashes, code/environment, training protocol, failed experiments and limitations.

A useful mass-balance diagnostic is:

\[
\epsilon_M=
\frac{|V(t_2)-V(t_1)-\int_{t_1}^{t_2}(Q_{in}-Q_{out}+R-I)\,dt|}
{\max(V_{scale},\epsilon)}
\]

where all terms use consistent volume units and the control-volume definition is explicit. No universal pass threshold should be invented: set tolerances from solver accuracy, observation quality and the decision's consequence.

Do not promote the model to operational use solely because its training loss is low. Require independent baselines, holdout performance, physical consistency, uncertainty calibration, domain-expert review and a rollback path. If data are sparse, boundary conditions are uncertain or the solver baseline is not credible, keep the PINN as exploratory research.

## 6. Planning and scheduling are separate from PINN

The PINN estimates a physical state and its uncertainty. It does not choose project priorities or resource allocations. Represent work as a precedence graph \(G_p=(J,A)\), with activity durations, resource demands, calendars, constraints, owners and risk.

For a deterministic CPM baseline:

\[
ES_j=\max_{i\in Pred(j)}EF_i,\quad EF_j=ES_j+d_j
\]

Backward pass gives latest start/finish and total float. For uncertain durations, use scenario analysis or a justified PERT approximation; retain optimistic, most-likely and pessimistic estimates rather than disguising uncertainty as a single precise date.

For resource-constrained scheduling, define binary assignment/start variables and enforce:
- precedence and release-date constraints;
- resource capacity by time period;
- working calendars and availability;
- budget and procurement constraints;
- safety, permit and approval gates;
- no-start conditions for missing critical inputs.

A transparent multi-objective objective can combine makespan, cost, risk exposure and lateness:

\[
\min\; w_T T_{finish}+w_C C+w_R R+w_L L
\]

Weights, units, normalization and Pareto trade-offs must be disclosed. CP-SAT/MILP is appropriate for discrete constraints; multi-objective methods are appropriate when trade-offs must remain visible. Use model-predictive control only when there is a measured system state, an update cadence, a feasible action set and an operational feedback channel. Replan on verified changes, not on noisy fluctuations.

## 7. Observability, uncertainty and drift

Separate data quality, model quality, service reliability and delivery performance. Example metrics include:
- Data: completeness, freshness, schema pass rate, provenance coverage.
- Model: holdout error, residual structure, mass-balance error, interval coverage, drift.
- Service: availability, latency, error rate, queue age and recovery time.
- Delivery: milestone variance, critical-path movement, resource utilization and rework.
- Governance: unresolved approvals, quarantined artifacts, audit completeness.

Every metric needs a definition, unit, source, aggregation window, owner, threshold rationale and action when breached. Monitor covariate drift and concept drift separately. A drift alert triggers diagnosis; it does not automatically retrain or deploy a model.

## 8. Security, governance and release controls

Apply least privilege, read-only defaults, explicit scopes, secret isolation, signed/versioned artifacts where available, dependency and code scanning, audit logs, idempotency and human approval for public publishing, external messaging, destructive operations, spending or consequential engineering decisions.

A release passes separate gates for: source tests; schema and contract tests; scientific verification; domain validation; security review; browser/accessibility smoke tests; deployment health; post-deployment checks; rollback readiness. A green build is not scientific validation, and a successful deployment is not proof that a model is fit for use.

## 9. Implementation sequence and measurable exit criteria

| Phase | Work | Exit evidence |
|---|---|---|
| 1 — Foundations | ownership, causal register, evidence envelope, schemas | every node has owner/scope; contracts validate |
| 2 — Federation | routing, permissions, idempotent adapters, failure paths | contract tests and denied-scope tests pass |
| 3 — Observability | data/model/service/delivery metrics | metric definitions, baselines and alert actions documented |
| 4 — PINN research | bounded benchmark, solver comparison, holdout and uncertainty | reproducible model card and independent validation report |
| 5 — Planning loop | WBS/CPM, resource constraints, rolling update and audit | schedule feasibility, scenario comparison and human approval demonstrated |

The twelve-week roadmap is a planning hypothesis, not a guaranteed delivery date. Re-estimate after Phase 1 using actual repository complexity, data access, compute availability and review capacity. Do not schedule production PINN deployment before its scientific gates pass.

## 10. Explicit non-claims

At this revision, the architecture and interactive page are implemented, but the following are **not** claimed as operational: trained PINN; live telemetry across all sites; server-side event bus; automatic cross-site writes; production scheduler/MPC; continuously synchronized external intelligence. These require separate code, credentials, data rights, runtime infrastructure, tests and explicit authorization.


## 9. Executable hybrid physics/statistical feedback implementation

The repository now includes an executable PyTorch research engine at engine/pinn_feedback.py, dependency-light tests at engine/test_pinn_feedback.py, and the operator/training contract at engine/PINN_FEEDBACK_README.md.

### 9.1 Physical learning

The coordinate network maps (x,y,t) to water depth and depth-averaged velocities. A softplus transform keeps predicted depth positive. Automatic differentiation evaluates the shallow-water continuity equation and conservative x/y momentum equations, including bed slope, Manning friction and a documented wet/dry regularization. Initial and boundary observations can be supplied as explicit penalty sets. The implementation expects consistent SI inputs and caller-defined nondimensionalization; it does not guess units, coordinate systems, vertical datums or boundary conditions.

### 9.2 Statistical learning

A separate output head estimates log observation variance for depth and velocity. The observation objective is a heteroscedastic Gaussian negative log-likelihood, rather than a plain squared-error-only fit. Validation reports bias, MAE, RMSE, Gaussian NLL and empirical prediction-interval coverage. This head estimates aleatoric uncertainty only; epistemic uncertainty requires independently trained ensembles or another justified method.

### 9.3 Feedback and adaptive learning

The feedback controller maintains an exponential moving average of training loss components and returns bounded, normalized weights. Residual-adaptive collocation probabilities concentrate additional samples in high-residual regions while preserving a uniform exploration floor. Validation diagnostics can trigger uncertainty-model review or a PDE-fit/resampling review. These are diagnostic actions, not autonomous deployment commands.

The feedback loop is deliberately leakage-safe: only training observations and training collocation residuals may affect weights or sampling probabilities. Event- and space-time-blocked holdouts remain untouched until evaluation. A failed holdout, conservation, calibration or benchmark gate triggers diagnosis; it does not silently promote or overwrite a model. Retain prior checkpoints and record data, code, configuration and model hashes.

### 9.4 Implementation boundary and promotion

The code and unit tests are implemented, but no project-specific dataset, trained checkpoint, numerical benchmark, field validation or operational PINN is claimed. Training requires a licensed and versioned dataset, bathymetry, roughness, forcing, initial and boundary conditions, declared normalization scales, a trusted independent solver baseline and a reproducible compute environment. Promotion additionally requires mass-balance and positivity checks, event holdouts, calibrated uncertainty, robustness/domain-shift analysis, expert review and rollback capability.
