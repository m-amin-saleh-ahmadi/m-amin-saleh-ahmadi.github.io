# Fractal — Systems Engineering & Planning Network

Fractal is the systems-orchestration workspace in the M.A.S.A. engineering network. It is designed to decompose complex challenges recursively, connect disciplines and evidence, sequence analytical methods, plan implementation, monitor delivery and learn from observed outcomes.

## Operating model

Observe → Frame → Decompose → Connect → Analyse → Model → Decide → Plan → Execute → Monitor → Learn → Reframe

The model is recursive: any branch can become a system with its own sub-branches, evidence, methods, dependencies, deliverables and feedback loops. Stable identifiers and parent-child relationships preserve traceability between levels.

## Current workspace modules

- Recursive project tree with editable purpose, evidence, ownership and status.
- Interdisciplinary capability taxonomy and a conceptual integration network.
- Method library and editable analytical sequence.
- Work breakdown register and deterministic finish-to-start CPM calculation.
- Specialist capability cards and local knowledge-exchange prototype.
- Brain-inspired functional architecture: perception, attention, working memory, long-term knowledge, causal/predictive reasoning, executive planning, monitoring and adaptation.
- PINN objective explorer for weighted data, physics, boundary, initial-condition and regularisation losses.
- Weighted multi-criteria decision screening matrix.
- JSON export/import for workspace portability.

## Scientific integrity boundaries

- The PINN panel is a loss-ledger calculator, not a neural-network trainer or PDE solver.
- The decision matrix is a weighted-sum screening example, not AHP or TOPSIS.
- The schedule currently uses deterministic finish-to-start CPM. It does not yet include calendars, resource levelling, lags, constraints or probabilistic duration distributions.
- The specialist directory and knowledge stream are local browser prototypes. They do not authenticate users or publish to a shared social network.
- Seed data and scores are illustrative. Replace them with documented evidence, assumptions, units, provenance and validation results before operational use.

## Target architecture

### Application layers
1. Experience layer — responsive workspace, accessible interaction, project dashboards and discipline views.
2. Domain layer — ontology, recursive work graph, method registry, decision records, schedule engine and knowledge objects.
3. Intelligence layer — causal models, probabilistic inference, PINN/Scientific ML jobs, optimisation, retrieval and human approval gates.
4. Integration layer — versioned REST/JSON APIs, webhooks, event stream, geospatial formats, scientific file exchange and external engineering tools.
5. Data layer — relational project metadata, graph relationships, object storage, vector/semantic index, immutable audit events and model artefacts.

### Core entities
- Workspace, Project, SystemNode, Discipline, Method, Evidence, ModelRun, Decision, WorkPackage, Activity, Milestone, Resource, SpecialistProfile, KnowledgePost, Review, Event.
- Every entity should have a stable ID, tenant/workspace scope, created/updated timestamps, owner, version and provenance where applicable.
- Every relationship should be typed and traceable (parent_of, depends_on, informed_by, validates, owned_by, contributes_to, supersedes).

### Human-in-the-loop control
AI agents may propose decomposition, causal hypotheses, method chains, schedules and model updates. They must not silently approve safety-critical decisions, overwrite validated baselines or publish specialist content. Require named human review, provenance, confidence/uncertainty and a reversible change record.

## Next implementation stages

1. Foundation: authentication, workspace tenancy, PostgreSQL schema, migrations, audit log, API validation and role-based access.
2. Systems graph: graph editing, dependency validation, cycle detection, change-impact analysis, graph visualisation and semantic search.
3. Planning engine: CPM/PERT, calendars, resource constraints, cost and earned-value controls, scenario comparison and schedule risk analysis.
4. Scientific compute: queued Python/PyTorch PINN jobs, experiment tracking, dataset registry, model cards, validation gates and reproducible artefacts.
5. Decision intelligence: Bayesian updating, Monte Carlo, sensitivity analysis, MCDA methods and decision records.
6. Professional network: verified profiles, expertise graph, project rooms, peer review, publications, opportunities, moderation, notifications and privacy controls.
7. Learning loop: compare forecasts with outcomes, detect drift, curate lessons and create reviewable model/method updates.

## Deployment

The static workspace can be served from the Fractal/ directory on Vercel. For production collaboration and persistent multi-user data, connect managed database, authentication and object storage services using environment variables; never commit secrets.
