# SharePoint List Import Templates

These CSV files are **schema and training templates**, not a live SharePoint site or pre-created Microsoft Lists. The example rows are synthetic and must not be used as real study data.

## Suggested SharePoint information architecture

Create a Team Site for the programme, then create the document libraries and Microsoft Lists below. Import each CSV into a new List using **New → List → From CSV** (the exact UI wording may vary). Confirm each column's data type after import; CSV import often creates text columns even where dates, numbers, currency, choices or lookups are more appropriate.

| Template | Suggested List | Key configuration |
|---|---|---|
| Process_Register.csv | Process Register | Gate ID as unique text; status and approval as Choice |
| Data_Catalogue.csv | Data Catalogue | Dataset ID unique; dates as Date/Time; source URI as Hyperlink |
| Hazard_Scenarios.csv | Hazard Scenarios | Probability and frequency numeric; hazard type and probability basis Choice |
| Elements_At_Risk.csv | Elements at Risk | Asset ID unique; occupancy/value numeric; geometry reference as text/URL |
| Vulnerability_Functions.csv | Vulnerability Functions | Curve JSON as multiple lines of text; version and validation status Choice |
| Model_Run_Register.csv | Model Run Register | Model Run ID unique; run date/time; parameters and uncertainty JSON as multiple lines |
| Risk_Results.csv | Risk Results | Value numeric; units/currency explicit; link to scenario, asset and model run |
| Intervention_Register.csv | Intervention Register | Capex/OPEX currency; design life integer; status and approval Choice |
| Work_Packages.csv | Work Packages | WBS ID unique; duration integer; start/finish Date; predecessor IDs as text or lookup |
| KPI_Observations.csv | KPI Observations | Value/baseline/target numeric; observed time Date/Time |
| Decision_Log.csv | Decision Log | Decision ID unique; gate and outcome Choice; rationale multiple lines |
| Validation_Register.csv | Validation Register | Metrics numeric; reviewer and approval Choice; evidence hyperlink |

## Recommended libraries
- Controlled Project Documents
- Raw Data (read-only for most users)
- Curated Data
- GIS Outputs
- Model Inputs and Outputs
- Validation Evidence
- Decision Packages
- Implementation and Handover Evidence

## Governance
1. Define Study ID, Dataset ID, Scenario ID, Asset ID, Model Run ID, Intervention ID and WBS ID as stable identifiers.
2. Use SharePoint lookup columns where useful, but retain stable text IDs for export and cross-system interoperability.
3. Enable version history and approval controls on controlled documents.
4. Keep raw source files immutable; record licence, provenance, checksum, CRS, units, temporal coverage and uncertainty.
5. Apply least-privilege permissions. Do not store person-level sensitive data unless the legal basis, privacy impact assessment and retention policy are approved.
6. Use Power Automate only after the actual site, lists, columns, owners and service accounts are configured.
7. Do not treat a CSV import as validation of the underlying hazard, risk or engineering model.

## Current connection boundary
The connected Microsoft drive discovery currently exposes a personal OneDrive drive only; it does not expose a SharePoint Team Site or site-level list creation actions. Therefore these templates are committed to GitHub for import, but no SharePoint site, Microsoft List or Power Automate flow has been created or modified. To activate the enterprise workflow, connect the correct SharePoint tenant/site and grant the necessary delegated permissions.
