# M.A.S.A. Local Engineering Backend (starter)

This folder provides a no-subscription local PHP API and Python MCDA calculation engine for the public GitHub Pages platform.

## Requirements
- PHP 8.2+ CLI with `proc_open` enabled
- Python 3.10+
- No Composer packages, database server, API key or paid service is required for this starter.

## Run locally
From the repository root:

```bash
php -S localhost:8000 -t . router.php
```

Open:
- Public-compatible interface: `http://localhost:8000/platform/structural-design.html`
- Health endpoint: `http://localhost:8000/api/health`

The browser interface remains usable as a client-side prototype. The PHP API exposes `POST /api/rank` and delegates the calculation to `engine/structural_rank.py`. For a local API call, send JSON with `method`, `criteria` (weights summing to 1; each criterion has `key`, `weight`, optional `direction`), and `alternatives` (each has `id`, `name`, and a `values` object keyed by criterion).

Example:
```bash
curl -X POST http://localhost:8000/api/rank -H "Content-Type: application/json" -d '{
 "method":"topsis",
 "criteria":[
  {"key":"risk","weight":0.6,"direction":"benefit"},
  {"key":"cost","weight":0.4,"direction":"cost"}
 ],
 "alternatives":[
  {"id":"A","name":"System A","values":{"risk":80,"cost":50}},
  {"id":"B","name":"System B","values":{"risk":90,"cost":80}}
 ]
}'
```

## Architecture
- `api/index.php`: local HTTP API and input hand-off.
- `engine/structural_rank.py`: dependency-free TOPSIS and weighted-sum calculations.
- `platform/structural-design.html`: GIS-enabled browser decision workspace.
- GitHub Pages cannot execute PHP. Keep the public static website on GitHub Pages; run this backend locally or deploy it later to a PHP-capable host only if you explicitly choose one.

## Engineering limitations
The structural-design page includes schematic hazard buffers and editable qualitative system scores to demonstrate the workflow. It does **not** contain calibrated hazard maps, structural finite-element analysis, response-history analysis, fragility functions, code design checks, geotechnical calculations or a certified recommendation. For production, connect validated hazard intensity grids and event sets, site investigation, structural solvers (e.g. OpenSees / OpenSeesPy where appropriate), fragility and loss models, and independent review. Do not use illustrative scores for construction decisions.

## Suggested next integration
Connect the interface's JSON report to a project database, add authenticated project/version control, connect PostGIS for authoritative hazard and asset layers, and add validated structural analysis adapters. Local AI can later be connected through a local model runtime; it is not bundled or required by this starter.
