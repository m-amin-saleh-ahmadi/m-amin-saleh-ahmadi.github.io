# Model interoperability and adapter contracts

## Adapter pattern
Each external engine requires input validation, schema mapping, unit conversion, spatial reference checks, provenance capture, run configuration, job state, output validation and reproducible result packaging.

## Common request fields
study_id, run_id, spatial and temporal domain, hazard/scenario identifiers, exposure inventory reference, vulnerability/impact function reference, units, CRS, resolution, temporal convention, software/model version, parameter set, random seed, uncertainty specification, intended use and acceptance criteria.

## Common response fields
run_id, engine/version, status, timestamps, output identifiers/checksums, spatial risk/loss metrics with units, uncertainty bounds, assumptions/limitations, validation record ID and logs.

## Engine mapping
| Engine | Inputs | Outputs | Boundary |
|---|---|---|---|
| RiskChanges | study boundary, hazard layers, elements-at-risk, vulnerability, scenario | spatial risk indicators and scenario maps | verify exact release and field schema |
| CLIMADA | hazard event set, frequency, exposure, impact functions | impact distributions, AAL, exceedance, adaptation | event frequency, intensity units and calibration must match |
| InaSAFE | hazard layer, exposure layer, impact function, settings | scenario impact counts and map products | scenario impact is not automatically annual risk |
| Sahana Eden | incident, organisation, facility, shelter, resource records | operational status and response coordination | protect personal and sensitive data |
| Rtx/reliability | topology, random variables, limit states, fragility/dependencies | failure probability, reliability, consequences | confirm product identity, licence, API and equations |
| PINN/data assimilation | governing equations, conditions, sensor observations | state estimates, forecasts, diagnostics | independent validation required |

## Status vocabulary
SPECIFIED: contract documented. IMPLEMENTED: adapter code passes tests. CONNECTED: authenticated endpoint configured. INTEGRATION_TESTED: real service request/response tested. VALIDATED_FOR_USE: fitness for stated operational use evidenced. Never collapse these states into a single “connected” badge.
