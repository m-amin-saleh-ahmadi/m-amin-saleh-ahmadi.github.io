# MASA SharePoint Process Architecture
## Purpose and scope
This specification defines a governed Microsoft 365 process layer for the MASA multi-hazard environmental risk-to-action platform. SharePoint is the system of record for project metadata, evidence, approvals, decisions, implementation records and monitoring observations. The GitHub Pages application remains a user interface and analytical workspace; it is not itself a SharePoint connector or an authoritative database.

## Logical architecture
```mermaid
flowchart TD
 A[Study request / decision charter] --> B[SharePoint Study Register]
 B --> C[Data Catalogue + Raw Data Library]
 C --> D[QA, lineage, CRS and licensing gate]
 D --> E[Curated GIS + Hazard / Exposure / Vulnerability]
 E --> F[Model Run Register]
 F --> G[Risk, cascading hazard and resilience analysis]
 G --> H[3D Digital Twin / scene and asset registry]
 H --> I[Validation and independent technical review]
 I --> J[Future scenarios + alternatives]
 J --> K[MCDA / MOO / Cost-benefit analysis]
 K --> L[Decision Log and approval]
 L --> M[Intervention portfolio + WBS schedule]
 M --> N[KPI observations + monitoring]
 N --> O{Trigger / material change?}
 O -- Yes --> C
 O -- No --> P[Periodic review and adaptive management]
```

## 1. SharePoint site and libraries
Create one private Team Site per programme or a central site with a Study ID partition, depending on governance and scale.

| Library | Purpose | Suggested metadata |
|---|---|---|
| Study Management | Charters, requirements, plans | StudyID, document type, owner, status, version |
| Raw Source Data | Original data, immutable evidence | DatasetID, source, licence, checksum, acquisition date |
| Curated Geospatial Data | Harmonized spatial layers | DatasetID, CRS, resolution, epoch, QA state |
| Model Inputs and Outputs | Run configurations, logs, outputs | ModelRunID, engine, version, seed, checksum |
| 3D and Reality Capture | LAS/LAZ, E57, meshes, 3D Tiles manifests | SceneID, AssetID, CRS, vertical datum, epoch, LoD |
| Validation Evidence | Test reports and independent reviews | EvidenceID, requirement ID, reviewer, disposition |
| Decisions and Investment | MCDA, MOO, CBA, approvals | DecisionID, criteria version, approval status |
| Delivery and Monitoring | WBS, KPI evidence, handover | WBSID, InterventionID, KPIID, observation date |

## 2. Core Microsoft Lists
Use the existing CSV templates in `sharepoint/templates/`. In addition, create the following lists or add equivalent columns:
- Study Register: StudyID, title, AOI, geometry reference, CRS, horizon, lead, decision users, status.
- Requirements Register: RequirementID, StudyID, source, statement, rationale, verification method, acceptance criterion, status.
- Process Register: P01–P16, owner, evidence links, reviewer, status, approval date, rejection reason.
- Data Catalogue: DatasetID, source URI, licence, checksum, format, CRS, vertical datum, scale/resolution, temporal range, uncertainty, QA state.
- Hazard Scenarios: ScenarioID, hazard type, interaction class, probability basis, intensity measure, return period or annual rate, duration, climate horizon, model run.
- Elements at Risk: AssetID, class, geometry reference, occupancy, replacement value, service criticality, dependency group, provenance.
- Vulnerability Functions: FunctionID, asset class, intensity measure, damage-state probabilities, source, calibration domain, uncertainty, validation status.
- Model Run Register: ModelRunID, engine/version, code commit, inputs, scenario, parameters, seed, outputs, checksum, runtime, verification and validation state.
- Risk Results: result ID, StudyID, scenario, asset/group, loss metric, units, uncertainty bounds, model run ID.
- 3D Scene Register: SceneID, source dataset IDs, content URI, format (3D Tiles / LAS / LAZ / E57 / glTF), horizontal CRS, vertical datum, coordinate epoch, LoD, point density, classification, checksum, processing version, QA state.
- Service Functionality: AssetID, hazard scenario, damage state, initial service, time series reference, recovery threshold, time-to-recovery, functionality integral, uncertainty and validation.
- Alternatives and Criteria: AlternativeID, criterion ID, weight, direction, normalization, constraint, score, sensitivity and equity impact.
- Decision Log: DecisionID, approvers, rationale, selected alternative, dissent, residual risk, approval timestamp.
- Intervention Register and Work Packages: scope, cost, life, owner, dependencies, procurement, permits, dates, acceptance criteria, status.
- KPI Observations and Alerts: KPIID, observation timestamp, value, unit, QC flag, threshold, alert state, response owner, closure evidence.
- Change Requests: baseline version, affected records, impact assessment, approval, superseded version.

## 3. Power Automate flow specifications
All flows below are design specifications; they are not deployed flows until created and tested in the target tenant.

### F01 — Study initiation
Trigger: new Study Register item.
1. Validate required metadata (AOI, CRS, horizon, sponsor, decision question, lead).
2. Generate or validate unique StudyID; prevent duplicate creation.
3. Create standard library folder tree and Process Register rows P01–P16.
4. Assign P01/P02 owners and send task notification.
5. Log flow run ID, outcome and errors.

### F02 — Dataset intake and QA
Trigger: new Data Catalogue item or file uploaded to Raw Source Data.
1. Check metadata completeness, licence, checksum, file type, CRS and temporal coverage.
2. If CRS is unknown or licence missing, set Quarantined and assign remediation task.
3. Otherwise create QA task; after reviewer disposition, copy or move to Curated Geospatial Data.
4. Preserve original immutable file and record source checksum.
5. Never infer a CRS or silently reproject without a recorded transformation.

### F03 — Model run registration
Trigger: new Model Run Register item or secure webhook from API.
1. Validate ModelRunID, engine/version, input DatasetIDs, ScenarioIDs, code commit, parameters and seed.
2. Check output URI and checksum; record run state (Submitted, Running, Completed, Failed).
3. Create verification task; attach logs and test results.
4. A Completed model run does not imply Validation=Approved.

### F04 — Risk / validation review
Trigger: validation package submitted.
1. Verify evidence links, uncertainty disclosure, calibration domain, validation dataset separation and acceptance metrics.
2. Route to a reviewer independent of the model author where feasible.
3. Approve, reject or request changes with rationale and evidence.
4. Only approved evidence can satisfy the associated gate; rejected packages return to the owner.

### F05 — Decision approval
Trigger: decision package status becomes Ready for Approval.
1. Check criteria definitions, weights, direction, normalization, constraints, sensitivity, Pareto alternatives and distributional/equity impacts.
2. Route sequential or parallel approvals according to delegation matrix.
3. Freeze decision version, approvers, timestamps and rationale.
4. Create Change Request for any later material change.

### F06 — Portfolio and work package deployment
Trigger: Intervention Register item approved.
1. Create WBS work package records and owner tasks.
2. Validate predecessor IDs, dates, duration, budget and acceptance criteria.
3. Notify owners and schedule reminders/escalations.
4. Track actual dates, changes, evidence and handover.

### F07 — 3D scene / point-cloud ingestion
Trigger: new 3D Scene Register item or approved scene manifest.
1. Validate supported format, URI, checksum, coordinate reference, vertical datum, epoch, units and LoD.
2. Confirm point-cloud classification and density metadata where relevant.
3. Validate asset IDs and scene-to-asset links; reject unknown or duplicated IDs.
4. Register immutable scene version and create visual QA task.
5. Publish only the approved scene reference to the Digital Twin catalogue.

### F08 — Sensor and KPI observation
Trigger: new observation received through approved connector/API or manually registered.
1. Validate timestamp, unit, sensor identity, calibration metadata and quality-control flag.
2. Apply threshold logic only for approved KPI rules and retain source observation.
3. Create alert/response task, notify accountable owner and record acknowledgement/closure.
4. Do not treat this flow as a public warning system without safety assurance and operational authorization.

### F09 — Change control
Trigger: Change Request submitted.
1. Identify affected datasets, model runs, hazard scenarios, decisions, interventions and KPIs.
2. Assess impact on requirements, validation and approved baselines.
3. Route change for approval; preserve prior versions and traceability.
4. Reopen affected process gates where required.

### F10 — Periodic review and adaptation
Trigger: scheduled review interval or material KPI trigger.
1. Aggregate KPI observations, residual risk, overdue actions and new evidence.
2. Request review from Study Lead and technical owners.
3. Record lessons learned and adaptation decisions.
4. Re-run affected models only under a new ModelRunID with immutable provenance.

## 4. Security, records and reliability controls
- Use Entra ID groups and least privilege; separate submitter, data steward, model author, technical reviewer, decision approver and administrator roles.
- Enable version history and retention controls for controlled libraries.
- Keep raw data immutable; store curated outputs separately.
- Never store secrets in SharePoint Lists, GitHub Pages JavaScript, CSV templates or exported manifests.
- Use stable identifiers and idempotency keys (StudyID + RecordID + Version) to avoid duplicate flow actions.
- Configure bounded retries, concurrency control, failure notifications and a Flow Error Register.
- Log UTC timestamps, actor/service identity, flow run ID, input/output record IDs and outcome.
- Apply privacy impact assessment and retention policy before storing person-level exposure data.
- Use independent technical review for safety-critical or high-consequence model outputs.

## 5. Digital Twin / 3D data integration contract
The Digital Twin should reference governed scene content rather than embed large binaries in Microsoft Lists. Store LAS/LAZ/E57 and source meshes in an approved document/object store; publish tiled content (e.g., 3D Tiles) via an approved HTTPS endpoint/CDN. Keep the scene manifest in SharePoint:
- SceneID, SceneVersion, StudyID, DatasetIDs, content URI, format, checksum.
- Horizontal CRS, vertical datum, coordinate epoch, units, bounding volume.
- LoD, point density, classification schema, acquisition date, processing pipeline version.
- AssetID mapping, QA status, reviewer, limitations and licence.
- Hazard layer references and temporal validity.
For very large point clouds, use tiled/streamed visualization; do not attempt to load the complete LAS/LAZ file into the browser.

## 6. Integration boundaries
The current GitHub Pages application can export local JSON/CSV packages. The existing connected Microsoft connector exposes drive/file operations, but not Team Site creation, Microsoft Lists CRUD or Power Automate flow deployment. Thus the repository can supply architecture, import templates and process definitions; actual tenant provisioning requires an authorized SharePoint site, Microsoft Lists and Power Automate permissions. Any API synchronization should use a secured server-side integration (not browser-embedded credentials).

## 7. Acceptance tests before go-live
1. Study creation yields one unique StudyID and exactly one initial P01–P16 register.
2. Missing licence/CRS or checksum routes dataset to quarantine without advancing P03/P04.
3. A completed but unvalidated model run cannot pass P09/P10/P11.
4. Rejected validation evidence returns to owner and preserves review comments.
5. Decision approval stores exact criteria/weights/version and approver timestamps.
6. Intervention approval creates WBS tasks with validated predecessors and dates.
7. A 3D scene with wrong CRS/vertical datum or invalid checksum is rejected.
8. Sensor observations with invalid units/timestamps/QC flags cannot trigger an operational alert.
9. Material change reopens all impacted gates and preserves prior baselines.
10. Scheduled review produces a traceable KPI summary and action register.
