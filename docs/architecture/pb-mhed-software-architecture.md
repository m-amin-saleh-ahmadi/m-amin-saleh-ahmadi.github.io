# PB-MHED software architecture

## Scope
PB-MHED is a deterministic, user-data-driven research calculator. It evaluates supplied demand/capacity samples, reliability models, fragility functions, hazard occurrence-rate bins, consequences and recovery assumptions. It is not a structural solver, hazard generator, code-compliance checker or certified design tool.

## Component architecture

~~~mermaid
flowchart TB
  UI["Browser UI / JSON input"] --> V["Input validation and unit/provenance checks"]
  V --> PF["Performance functions: g(X)=C(X)-D(X)"]
  V --> REL["Reliability: FORM / SORM / Monte Carlo / importance sampling"]
  V --> FR["Fragility: lognormal evaluation / grouped-binomial MLE"]
  V --> HZ["Scenario and hazard-rate integration"]
  PF --> AGG["Risk-chain orchestration"]
  REL --> AGG
  FR --> AGG
  HZ --> AGG
  AGG --> LR["Loss and recovery: EAL / downtime / functionality trajectory"]
  LR --> OUT["Results, assumptions, limitations and audit-ready JSON"]
  T["CI: unit, regression, benchmark, browser-link checks"] -.-> V
  T -.-> PF
  T -.-> REL
  T -.-> FR
  T -.-> AGG
  T -.-> LR
~~~

## Runtime boundaries and contracts

| Layer | Input contract | Output contract | Key invariant |
|---|---|---|---|
| UI | User-entered JSON and explicit units | Parsed request; rendered results | No silent default for project acceptance criteria |
| Validation | Domain checks, bounds, scenario IDs | Validated inputs or explicit error | Reject invalid values and ambiguous rate semantics |
| Performance functions | Paired demand/capacity samples | Limit-state and scenario results | Pair index preserves only supplied dependence |
| Reliability | Limit-state in independent standard-normal coordinates | FORM/SORM or sampling estimate with diagnostics | No silent transform of correlated/non-normal variables |
| Fragility | Median/dispersion or grouped observations | Exceedance and exact damage-state probabilities | Enforce damage-state nesting; expose fitting assumptions |
| Hazard integration | Disjoint incremental annual occurrence-rate bins | Annualized exceedance/failure frequency | Never sum overlapping cumulative exceedance rates |
| Loss/recovery | Damage-state consequences and recovery parameters | EAL, repair cost, downtime and trajectory | Consequences are inputs, not inferred facts |
| Reporting | Numerical results and metadata | Tables, charts, assumptions, limitations | Preserve method, units, provenance and warnings |

## Data flow
1. User supplies scenario classes, paired demand/capacity samples, intensity measure observations, occurrence-rate bins and consequence mappings.
2. Validation rejects malformed, non-finite, dimensionally inconsistent or semantically ambiguous inputs.
3. Each scientific engine computes only its declared mathematical scope.
4. Orchestration joins scenario-conditional results using explicit mutually-exclusive/disjoint-rate assumptions.
5. Loss/recovery integrates damage-state probabilities with user-provided consequence and recovery models.
6. UI presents estimates together with diagnostics, assumptions and limitations.

## Reliability methods
- FORM: HLRF iteration in independent standard-normal space; one design point.
- SORM: Breitung approximation using finite-difference Hessian and tangent-space principal curvatures; requires converged FORM and valid curvature factors.
- Crude Monte Carlo: seeded pseudo-random standard-normal sampling with Wilson confidence interval.
- Importance sampling: normal-shift proposal and likelihood-ratio weighting; quality depends on the supplied shift point.

No Nataf/Rosenblatt transformation, correlated-variable model, multiple-design-point aggregation or system reliability solver is implied.

## Failure handling and observability
- Invalid inputs fail explicitly; invalid SORM curvature factors are not silently clipped.
- Non-converged FORM withholds its probability estimate.
- Sampling methods expose seed, sample count, standard error and interval/diagnostics where implemented.
- Performance benchmark records runtime, throughput and heap delta; wall-clock values are hardware-dependent.
- CI success demonstrates software regression checks and benchmark execution, not empirical validation of a real asset.

## Validation ladder
1. Unit tests: analytical values, boundary conditions and invalid-input rejection.
2. Numerical regression: linear and nonlinear reliability benchmarks; deterministic seeds.
3. Integration tests: cross-engine probability and consequence flow.
4. Performance tests: repeatable workloads with environment metadata and broad timeout guard.
5. Engineering validation (not supplied by CI): calibrated hazard/ground-motion data, validated nonlinear structural analyses, traceable capacity/fragility data, empirical loss/recovery observations, independent review and applicable acceptance criteria.
