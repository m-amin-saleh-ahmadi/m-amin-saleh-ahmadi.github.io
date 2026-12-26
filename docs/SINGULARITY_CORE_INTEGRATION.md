# M.A.S.A. Singularity Core — Integration Contract

## Purpose
The Singularity Core is a lightweight, read-only federation layer for the M.A.S.A. GitHub Pages ecosystem. It connects autonomous specialist sites through canonical network metadata and shared browser-side discovery without collapsing their domain-specific applications into one monolith.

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

The registry is authoritative for discovery metadata, not proof of account access, engineering validity, or permission to publish.

## Browser API
The shared footer loads `assets/js/masa-singularity-core.js` on pages that consume the M.A.S.A. global shell. The script exposes a stable namespace:

```js
await window.MASA.Singularity.getRegistry();
await window.MASA.Singularity.getGraph();
await window.MASA.Singularity.find('qc');
await window.MASA.Singularity.search('coatings', {
  types: ['sites', 'capabilities']
});
await window.MASA.Singularity.related('risk');
const unsubscribe = window.MASA.Singularity.subscribe(
  'registry:loaded',
  detail => console.info(detail)
);
unsubscribe();
```

Supported methods:
- `getRegistry({refresh?})` — retrieve and validate the canonical registry.
- `getGraph({refresh?})` — retrieve the canonical relationship graph.
- `find(id)` — find one registry record by stable ID.
- `search(query, {types?})` — search across stable IDs, names, scopes, tags and brands.
- `related(id)` — retrieve graph nodes connected to a given node.
- `subscribe(event, callback)` — subscribe to local integration events; returns an unsubscribe function.
- `notify(event, detail)` — emit a namespaced browser event for client-side modules.

Events are namespaced as `masa:registry:loaded`, `masa:registry:error`, `masa:graph:loaded`, and `masa:graph:error`. They carry metadata only. The client does not transmit user data or credentials.

## Interoperability contract
Specialist tools remain authoritative for their own calculations. Cross-site exchange should use versioned JSON envelopes with:
- `schema_version`
- `record_id`
- `source_site`
- `created_at`
- `units` where numeric measurements occur
- `method` and `assumptions`
- `data` and `provenance`
- `validation_status`

Do not silently convert units, discard uncertainty, or present a discovery relationship as a validated engineering dependency. Use explicit adapters for GeoJSON, CSV, WMS/XYZ, measurement tables and domain-specific calculator results.

## Governance and safety
- GitHub Pages is the only website hosting target; no permanent server, paid API, Vercel, Cloudflare, Render or Replit hosting.
- The core is read-only. It does not publish, schedule, queue, approve, or write to third-party platforms.
- Social publication requires current explicit approval for the exact content item and exact destination.
- Telegram remains connection-test-only with `DRY_RUN=true` and `VERIFY_CONNECTION=true` until the live bot identity and channel permissions pass preflight.
- Academic and university opportunities are restricted to the USA, Australia and New Zealand.
- Preserve the specialist scope of QC and CEE; cross-linking does not merge their domain logic.
- Do not store secrets in static assets, registries, browser storage or public repository files.

## Integration phases
1. **Core federation:** shared registry, graph, browser client and navigation.
2. **Data interoperability:** versioned result envelopes and explicit adapters between GIS, risk, MHRP, QC and CEE.
3. **Operational observability:** CI, Pages deployment status, registry freshness and validation dashboards.
4. **Knowledge distribution:** canonical research records and platform-native drafts with destination-specific approval.
5. **Evidence and quality:** provenance, source verification, unit tests, schema checks and engineering-domain review gates.

A phase is complete only when its CI checks and deployed behavior are verified. A pull request or commit is not itself a deployment.
