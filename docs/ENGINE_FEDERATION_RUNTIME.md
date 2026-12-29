# M.A.S.A. Engine Federation Runtime

## Purpose
This runtime connects specialist calculation engines through a common discovery registry, explicit adapters and the existing v2 result-envelope / visible-confirmation bridge. It does not merge specialist code or silently execute another site's calculations.

## Existing operational chain
The root repository already contains a browser-local shared study bus connecting GIS layers and AOI data, RiskChanges spatial exposure and probabilistic outputs, and Risk Studio AAL/CBA hand-off. The browser-local bus uses IndexedDB for GeoJSON and localStorage for study metadata; it is restricted to the same browser profile and origin. It is not a remote multi-user database.

## Runtime API
The shared footer loads `assets/js/masa-engine-federation.js` after the v2 interoperability contract and federation bridge. It exposes `window.MASA.Engines`:

- `getCatalog({refresh?})`, `list({site_id?,status?})`, `find(id)`, `related(id)`
- `registerAdapter(id,{run(input,context)})`: explicit local adapter registration
- `run(id,input,context)`: invokes only a registered local adapter; no dynamic code loading
- `publishResult(id,envelopeInput)`: creates a v2 envelope using the engine's owning site and dispatches `masa:result-ready`; the existing bridge requires a visible user confirmation before local sharing
- `subscribe(event,callback)`, `status()`

The shared-study-bus adapter is registered automatically when `window.MASA_SYSTEM` is available. It exposes snapshot, lineage, layer retrieval and metadata publication. It does not write raw geometry to localStorage. The runtime also scans the current specialist page after its synchronous scripts have loaded and registers an adapter only when the corresponding native API is present.

## Engine registration protocol
Specialist page discovery is site-scoped by the GitHub Pages path and checks for exact exported APIs. Current native bindings are:
1. Declare stable engine ID and owner site already present in `data/engine-federation-registry.json`.
2. Validate input schema, units, bounds, CRS and temporal scope before computation.
3. Call only its domain-owned calculation functions.
4. Return structured output with method/version, assumptions, provenance, uncertainty and limitations.
5. Keep numerical validation and professional approval separate from structural schema validity.
6. Publish only through `publishResult` after a user action; the user must confirm the visible sharing prompt.

Example:
```js
window.MASA.Engines.registerAdapter('riskchanges-probabilistic', {
  async run(input) {
    // Call the locally loaded, domain-owned RiskChanges API here.
    // Reject missing event frequencies, units or vulnerability definitions.
    return await domainEngine.calculate(input);
  }
});
```

The example is an adapter pattern, not a claim that `domainEngine.calculate` exists in the current repository. Each real adapter must use the exact exported API of its owner module.

## Registered engine inventory
The machine-readable registry distinguishes implemented browser-local modules, registered-but-not-yet-adapted modules, specialist adapter pending, and proposed research engines. In particular:
- GIS → Shared Study Bus → RiskChanges → Risk Studio is the existing browser-local data path.
- Learning Fabric is discoverable, but its model-specific adapters must be registered and validated.
- QC, CEE, MHRP, Risk and R&D advanced-lab APIs are registered as runtime-discovered contracts. A specific adapter becomes executable only on a page where its native API is loaded.\n- The full MHRP resilience-planning workflow remains adapter-pending; its advanced-lab screening calculations are registered separately.
- The 2-D shallow-water PINN is marked proposed because its implementation was found in an open pull request; it is not treated as merged, trained or operational.

## Data and execution boundaries
- A registry edge is a declared relationship, not an execution grant.
- Discovery never triggers model execution.
- No arbitrary remote JavaScript is fetched or evaluated.
- No implicit unit conversion, CRS inference, parameter imputation or uncertainty removal.
- A v2 envelope marked pending remains pending. The federation cannot promote it to validated.
- The browser-local store is same-origin and same-profile only; it is not cross-device or cross-user synchronization.
- Secrets, private inspection records and unpublished project data must not be put into public registries or browser-shared records.

## Validation
`tests/engine-federation.test.cjs` checks registry integrity, adapter gating and the user-confirmed result hand-off API. GitHub Actions also checks JavaScript syntax and existing shared-study regression tests. Runtime health and scientific validation remain separate release gates.
