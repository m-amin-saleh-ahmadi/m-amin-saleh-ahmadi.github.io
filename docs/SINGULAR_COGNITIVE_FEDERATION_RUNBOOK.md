# M.A.S.A. Singular Cognitive Federation Runbook

## Canonical ownership
The canonical cross-site control plane is the M.A.S.A. root repository. Its singular cognitive registry, knowledge graph, statistical/physics learning fabric, adaptive scheduler, provenance contracts and model-governance rules are the authoritative network definitions. Specialist sites retain ownership of their domain models, datasets, calculations, acceptance criteria and releases.

- Main control plane: `m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io`
- R&D: `m-amin-saleh-ahmadi/R-D`
- Risk: `m-amin-saleh-ahmadi/Risk`
- MHRP: `m-amin-saleh-ahmadi/MHRP`
- SDE: child module under MHRP, not a peer repository
- QC: `m-amin-saleh-ahmadi/QC`
- CEE: `m-amin-saleh-ahmadi/CEE`
- Fractal: recursive systems branch in the root repository

## Fractal / singular integration model
Every site is a specialist node. Each node contains its own submodules, data, statistical methods, physical plugins, validation rules and feedback. The central registry defines identity, parent-child relationships, dependencies and typed transfer permissions. The knowledge graph connects compatible domains without transferring ownership or granting blanket access.

The site bootstrap is loaded by the shared global footer. It loads, in order, the interoperability contract, federation bridge, learning fabric, cognitive registry client and federated-site status adapter. MHRP also loads these clients through its Next.js root layout; the loader is idempotent.

## Cross-site data exchange
All public specialist sites are path-based sites on the same GitHub Pages origin. Browser `localStorage` is origin-scoped, not path-scoped; therefore the federation bridge can exchange user-confirmed records among those paths in the same browser profile. It does not synchronize between browsers/devices and does not upload data to a server.

New result envelopes are pending by default and carry source site, method, units, assumptions, provenance and validation state. Browser submission must remain pending. A site cannot publish a record under another site's identity through the federated-site API. Review and trusted knowledge admission remain separate operations.

## Central learning sequence
1. Resolve the current site and its specialist profile.
2. Load the canonical learning registry, site/module registry and knowledge graph.
3. Validate input contracts, units, source references and provenance.
4. Schedule specialist modules according to dependencies; dependencies always dominate adaptive priority.
5. Execute statistical methods for the tasks declared by the module.
6. Invoke a physics plugin only when the module declares it and the governing equation, boundary/initial conditions, units and domain assumptions are defensible.
7. Evaluate statistical error, uncertainty, calibration, leakage and physics residuals.
8. Emit a pending result envelope for user review and same-origin exchange.
9. Only independently verified, task-compatible and unit-compatible feedback may update shared statistical or physics-learning weights.
10. Model promotion requires independent validation evidence and explicit human approval.

## Learning governance
- A listed algorithm or physics plugin is not proof of trained weights.
- A successful manufactured-solution/autograd test is not field validation.
- A local browser exchange is not a persistent server event bus.
- Unreviewed events and feedback are not trusted learning signals.
- No automatic model promotion or operational engineering decision is enabled.

## Persistent backend
The Cloudflare Worker and D1 schema/API for graph, events, models, feedback and audit records are implemented in source. Production D1 migration previously failed because the Cloudflare API token lacked Account → D1 → Edit permission. The guarded deployment workflow must only be run after the owner updates the token permissions and explicitly enters `DEPLOY`. Never put API tokens in browser code or Git. No plan upgrade or paid provider is authorized by this runbook.

## Validation
Run:
```bash
node --test tests/learning-fabric.test.cjs tests/cognitive-core-client.test.cjs tests/federated-site-bootstrap.test.cjs
node scripts/validate-learning-network.mjs
python -m unittest engine.test_learning_fabric engine.test_singular_cognitive_core -v
```
The specialist repositories keep their own numerical and browser regression suites. A root-control-plane test passing does not certify every specialist calculation or operational forecast.
