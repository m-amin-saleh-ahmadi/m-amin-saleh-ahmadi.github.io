# M.A.S.A. Singularity Core — Integration Contract

## Purpose
The Singularity Core is a lightweight, read-only federation layer for the M.A.S.A. network. GitHub Pages is the canonical public entry point; individual repositories may also use separately configured deployment mirrors. It connects autonomous specialist sites through canonical network metadata and shared browser-side discovery without collapsing their domain-specific applications into one monolith.

## Topology
- **Main** is the control plane and canonical discovery entry point.
- **R&D** owns research methods, hazard science, GIS/EO and computational modelling.
- **Risk** owns probabilistic risk, uncertainty, cascading dependencies and decision support.
- **MHRP** owns multi-hazard risk-reduction planning and resilience pathways.
- **QC** owns coatings, blasting, corrosion, inspection and industrial asset integrity.
- **CEE** owns Iranian civil-engineering examination learning.
- **Fractal** owns recursive decomposition, systems integration, WBS and CPM.
- **Data Hub / Intelligence** provide shared discovery and public-data pathways.
- **Social Hub** owns canonical editorial content, brand routing and platform adapters; it is not an autonomous publisher.

## Canonical sources
| Resource | Responsibility |
|---|---|
| `data/network-registry.json` | Site, capability, brand and channel inventory |
| `data/network-reference-graph.json` | Typed relationships and cross-domain discovery |
| `content/social/platform-registry.json` | Platform identities, adapters and write-readiness |
| `content/social/items/` | Canonical evidence-backed content and derivatives |
| `state/social-publication-ledger.json` | Destination-specific idempotency and delivery state |
| `assets/js/masa-singularity-core.js` | Browser-side read-only registry and graph client |
| `data/singular-cognitive-registry.json` | Canonical cross-site module inventory, DAG dependencies and transfer policy |
| `data/knowledge-graph.json` | Versioned typed knowledge graph for sites, methods, governance and dependencies |
| `engine/singular_cognitive_core.py` | Adaptive scheduler, provenance, verified transfer, statistical feedback and model governance |
| `cloudflare/worker/migrations/0002_singular_cognitive_fabric.sql` | Persistent D1 graph, event, model, feedback and audit schema |

The registry is authoritative for discovery metadata, not proof of account access, engineering validity, or permission to publish.

## Browser API
The shared footer loads `assets/js/masa-singularity-core.js` on pages that consume the M.A.S.A. global shell:

```js
await window.MASA.Singularity.getRegistry();
await window.MASA.Cognitive.getRegistry();
await window.MASA.Cognitive.getGraph();
await window.MASA.Cognitive.getStatus();
await window.MASA.Singularity.getGraph();
await window.MASA.Singularity.find('qc');
await window.MASA.Singularity.search('coatings', { types: ['sites','capabilities'] });
await window.MASA.Singularity.related('risk');
const unsubscribe = window.MASA.Singularity.subscribe('registry:loaded', detail => console.info(detail));
unsubscribe();
```

Methods: `getRegistry({refresh?})`, `getGraph({refresh?})`, `find(id)`, `search(query,{types?})`, `related(id)`, `subscribe(event,callback)` and `notify(event,detail)`. Events are namespaced as `masa:registry:loaded`, `masa:registry:error`, `masa:graph:loaded` and `masa:graph:error`.

## Interoperability contract
Specialist tools remain authoritative for their own calculations. Cross-site exchange uses versioned JSON envelopes with `schema_version`, `record_id`, `source_site`, `created_at`, `units`, `method`, `assumptions`, `data`, `provenance` and `validation_status`. Units and uncertainty must never be silently discarded. Use explicit adapters for GeoJSON, CSV, WMS/XYZ, measurement tables and domain-specific calculator results.

## Governance
- GitHub Pages remains the canonical public entry point. Optional Vercel or Cloudflare mirrors may be configured per repository and must be validated independently; their presence does not imply synchronization or permission to incur paid costs.
- The browser cognitive client is read-only. Protected Worker endpoints accept typed graph metadata, pending events, candidate models and feedback; feedback verification and model promotion require authenticated server-side review. The adaptive scheduler runs in the central Python orchestration layer and does not autonomously issue operational decisions.
- Social publication requires current explicit approval for the exact content item and exact destination.
- Telegram remains connection-test-only with `DRY_RUN=true` and `VERIFY_CONNECTION=true` until live bot identity and channel permissions pass preflight.
- Academic and university opportunities are restricted to the USA, Australia and New Zealand.
- Preserve the specialist scope of QC and CEE; cross-linking does not merge their domain logic.
- Never store secrets in static assets, registries, browser storage or public repository files.

## Integration phases
1. Core federation: shared registry, graph, browser client and navigation.
2. Data interoperability: versioned result envelopes and explicit adapters between GIS, Risk, MHRP, QC and CEE.
3. Operational observability: CI, Pages deployment status, registry freshness and validation dashboards.
4. Knowledge distribution: canonical research records and platform-native drafts with destination-specific approval.
5. Evidence and quality: provenance, source verification, unit tests, schema checks and engineering-domain review gates.

A phase is complete only after CI and deployed behavior are verified. A pull request or commit is not itself a deployment.


## Executable result contract (v2)

The canonical JSON Schema is data/schemas/masa-result-envelope-v2.schema.json. The browser module assets/js/masa-singularity-contracts.js exposes window.MASA.Interoperability:

- createEnvelope(input) builds a versioned result record and rejects missing provenance, ambiguous units or unregistered source modules.
- validateEnvelope(record) returns {valid, errors, warnings}; a pending record is explicitly not represented as validated.
- toFeatureCollection(record) adapts a GeoJSON Feature or FeatureCollection while preserving source, method, units, assumptions, uncertainty and validation metadata in the masa_provenance foreign member.
- fromFeatureCollection(geojson, metadata) wraps spatial features in the common envelope.
- serialize(record) serializes only records that pass structural validation.

Example:
```js
const record = window.MASA.Interoperability.createEnvelope({
  record_id: 'qc-inspection-2026-001',
  source_site: 'qc',
  units: { thickness: 'micrometre', area: 'm2' },
  method: 'UT thickness survey; project inspection procedure',
  assumptions: ['Calibration certificate current at survey date'],
  data: { readings: [{ point: 'P-01', thickness: 612 }] },
  provenance: { sources: [{ id: 'inspection-sheet-001' }] },
  validation_status: 'pending'
});
const check = window.MASA.Interoperability.validateEnvelope(record);
```

Engineering rule: structural validity is not engineering approval. Each specialist application must apply its own standards, calibration, uncertainty and domain-specific acceptance criteria before changing validation_status to validated. Units are metadata, never silently converted. GeoJSON geometry is preserved; the adapter does not invent coordinates or infer spatial reference systems.


## Browser-local cross-site result exchange
The shared shell loads `assets/js/masa-federation-bridge.js` after the v2 contract. It exposes `window.MASA.Federation`:

- `publishResult(envelopeOrInput)`: validates and stores an explicitly submitted result.
- `list({source_site?, limit?})` and `get(record_id)`: retrieve recent records.
- `subscribe(callback)`: observe same-tab events.
- `status()`: reports persistence state and the storage scope.
- `prepare(input)`: queues a result for the visible confirmation control.

Specialist modules raise `window.dispatchEvent(new CustomEvent('masa:result-ready', {detail: input}))`. The bridge displays a confirmation action; it does not share automatically. A successful share is stored in same-origin browser `localStorage`, so it is available across the M.A.S.A. GitHub Pages paths in the same browser profile. A storage event notifies other open tabs. No record is uploaded to a server, synchronized across devices, or sent to a third party. Private or sensitive inputs should not be shared. The local exchange is bounded to 50 records and 500 KB.

Example:
```js
window.dispatchEvent(new CustomEvent('masa:result-ready', { detail: {
  record_id: 'risk-case-001',
  source_site: 'risk',
  units: { aal: 'USD million/year' },
  method: 'Risk screening model v1',
  assumptions: ['User-entered scenario; not calibrated'],
  data: { aal: 1.25 },
  provenance: { sources: [{ id: 'risk-analysis-local' }] },
  validation_status: 'pending'
}}));
```

This is a browser-local exchange bus, not a shared database or remote API. For cross-user or cross-device collaboration, a separately governed backend would be required; that capability is outside the current static federation implementation.
