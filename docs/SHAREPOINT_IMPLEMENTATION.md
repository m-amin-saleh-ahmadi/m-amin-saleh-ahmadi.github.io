# SharePoint deployment specification

## Information architecture
Create a SharePoint Team Site for the study, not a personal OneDrive folder. Apply Entra ID groups and least privilege.

### Document libraries
Controlled Project Documents; Raw Data; Curated Data; GIS Outputs; Model Inputs; Model Outputs; Validation Evidence; Decision Packages; Implementation Evidence.

Enable version history, required metadata, content approval where appropriate, retention and sensitivity labels according to organisational policy.

### Lists
Study Registry; Requirements; Data Catalogue; Data QA; Hazard Scenarios; Elements at Risk; Vulnerability Models; Model Registry; Model Runs; Validation Register; Decision Criteria; Alternatives; Decision Log; Implementation Actions; Monitoring Observations; Change Requests.

## Power Automate flows
- F01 Dataset intake: file creation → metadata completeness → QA task → approval/rejection → curated library.
- F02 Model run registration: run manifest → required-field/version checks → register run and artifact links.
- F03 Validation approval: test report → independent reviewer → accept/reject/conditional acceptance → audit log.
- F04 Decision gate: decision package → criteria/weights/sensitivity check → approval → decision log.
- F05 Action tracking: due dates and owners → reminders → escalation → closure evidence.
- F06 Adaptive review: KPI threshold, new event or model drift → reassessment request → revised study run.

## Security
Use least-privilege groups, approved service principals/connections, conditional access, retention, audit logs and data classification. Never place credentials or tokens in GitHub files. Define personal-data minimisation before connecting Sahana Eden or beneficiary records.

## GitHub Pages hand-off
The browser application exports a JSON study manifest and SharePoint hand-off manifest. These are structured transfer artefacts; they do not create SharePoint lists or upload records. Production integration requires tenant-specific application registration or approved Power Automate connector, permission review, endpoint configuration and integration tests.

## Acceptance tests
1. Dataset without provenance is rejected or routed to correction.
2. File version and approval state remain auditable.
3. Model runs reference exact input dataset IDs and engine versions.
4. Validation approval is performed by an authorised reviewer.
5. Decisions retain criteria, weights, scenario, sensitivity and approver.
6. Actions have owners, due dates and closure evidence.
7. KPI threshold events create review tasks without overwriting prior decisions.
