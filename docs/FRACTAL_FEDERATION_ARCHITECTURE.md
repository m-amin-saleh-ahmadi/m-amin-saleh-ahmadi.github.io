# M.A.S.A. Fractal Federation Architecture

**Status:** architecture contract for the existing GitHub Pages network  
**Principle:** one federated system, autonomous specialist nodes, explicit interfaces.

## 1. Topology: several fractal forms, one governed network

The network uses complementary patterns rather than forcing every relationship into a single tree.

| Pattern | Engineering meaning | Network implementation |
|---|---|---|
| Branching tree | Parent–child decomposition and ownership | Root portal → domains → specialist sites → local modules |
| Capillary network | Fine-grained lateral exchange | Typed cross-site references and domain hand-offs |
| River system | Convergent data and evidence flow | Sources → intake → quality gates → specialist analysis → deliverables |
| Respiratory system | Inbound/outbound exchange and renewal | Ingestion, publication, feedback, correction and re-validation |
| Leaf venation | Distribution of shared context to local functions | Provenance, units, identifiers and method metadata travel with each result |
| Mycelial mesh | Resilient peer-to-peer discovery | Multiple valid routes to related methods; no single page is a hard dependency |
| Neural/control plane | Coordination and health monitoring | Singular Control Hub, registry, workflow status and validation gates |
| Delta | One validated result branches into fit-for-purpose outputs | Maps, tables, reports, research briefs, learning resources and exports |

These are software and information-architecture analogies. They do not imply biological simulation or automatic data exchange where no connector exists.

## 2. Root, domains and specialist branches

- **Fractal core / root portal** — identity, directory, canonical registry, navigation, governance and orchestration.
- **Research and systems science** — R&D, Risk and MHRP.
- **Applied engineering and professional practice** — QC and CEE.
- **Shared knowledge infrastructure** — Data Hub, Research Intelligence, Network Map/Tree, Social Hub and Control Center.
- **Engineering platform research** — `masa-engineering-platform` is a development scaffold, not a separately deployed public website.
- **Automation template** — `n8n-automation` is not a M.A.S.A. website node and is not included in the public site topology.

Each specialist branch retains its own purpose, calculations, source files, tests, release workflow and technical limitations. Shared identity and navigation must not merge their scientific or professional scopes.

## 3. Capillary cross-links

Cross-links are typed, purposeful relationships—not a mesh of arbitrary hyperlinks.

- R&D ↔ Risk: methods, hazard evidence, uncertainty and model-validation pathways.
- R&D ↔ MHRP: hazard science, geospatial evidence, impact and resilience planning.
- Risk ↔ MHRP: risk prioritisation, mitigation portfolios and knowledge-to-action.
- Risk ↔ QC: risk-based inspection, asset criticality and industrial integrity; QC remains the coatings/inspection authority.
- R&D ↔ QC: materials, exposure and asset-integrity research; project QC records remain within QC.
- R&D ↔ CEE: civil-engineering methods and worked educational examples; CEE remains an exam-learning system.
- CEE ↔ QC: shared civil/materials concepts only where technically relevant; no transfer of project inspection records into exam content.
- Every specialist node ↔ Fractal core: discovery, navigation, release status and governed metadata.

A link does not grant data-write access, publication authority, account access or engineering approval.

## 4. River model: evidence-to-decision pipeline

1. **Headwaters / sources:** authoritative public datasets, scholarly metadata, standards references and operator-supplied project inputs.
2. **Intake:** identify source, licence, timestamp, geometry/CRS, units, temporal coverage and access conditions.
3. **Tributaries:** normalize only compatible data; preserve original records and source identifiers.
4. **Confluence / quality gates:** schema validation, duplicate detection, unit checks, provenance checks, uncertainty and applicability review.
5. **Specialist channels:** route each validated input to the correct R&D, Risk, MHRP, QC or CEE function.
6. **Main channel:** deterministic calculations and documented methods produce traceable results.
7. **Delta:** distribute fit-for-purpose outputs—maps, charts, tables, calculation manifests, technical reports, learning content or public research briefs.
8. **Sediment / audit trail:** retain method version, input references, assumptions, tests, review state and known limitations.

Only explicitly implemented adapters move data automatically. Otherwise the route is a documented hand-off or human-reviewed link.

## 5. Respiratory model: bidirectional exchange

**Inhalation:** external source → intake adapter → validation → local specialist workspace.

**Exhalation:** validated local result → output contract → approved public artifact or user-controlled export.

**Renewal loop:** result → review/measurement feedback → issue or correction record → revalidation → versioned result.

Each node must expose its supported inputs and outputs, identify unsupported pathways, and fail visibly when a source is unavailable. A failed upstream source must not silently produce a fabricated or stale result.

## 6. Node contract

Every specialist node should document:

- stable node ID, repository, canonical Pages URL and parent domain;
- scope and explicit non-scope;
- local child modules and capabilities;
- accepted input types, units, CRS and provenance requirements;
- output types and machine-readable metadata;
- lateral routes to other nodes and the rationale for each route;
- validation tests, known limitations and deployment workflow;
- data classification, write permissions and approval boundaries.

The machine-readable descriptors live at `data/masa-node.json` in the specialist repositories. The root `data/fractal-flow-model.json` describes the network-wide topology and typed flows.

## 7. Interoperability and provenance contract

A transferable result should carry, where applicable:

```json
{
  "schema_version": "1.0.0",
  "node_id": "risk",
  "artifact_id": "stable-id",
  "created_at": "ISO-8601",
  "source_refs": [],
  "method": {"name": "method-name", "version": "version"},
  "units": {},
  "crs": null,
  "assumptions": [],
  "uncertainty": {},
  "validation": {"status": "not-run", "tests": []},
  "limitations": [],
  "approval": {"status": "not-approved"}
}
```

The example is a contract template, not a claim that every existing page currently emits this object. Never infer units, CRS, calibration, peer review or approval from a missing field.

## 8. Runtime and deployment boundaries

- GitHub Pages remains the website hosting target.
- Each repository deploys independently through its own GitHub Actions workflow.
- Shared navigation and static registries provide discovery. A D1-backed knowledge graph and authenticated Worker write API are defined in `cloudflare/worker/migrations/0002_singular_cognitive_fabric.sql` and `cloudflare/worker/src/index.js`; they are not considered live until guarded deployment and health checks succeed.
- Browser clients never receive the Worker bearer token. Public browser access is read-only metadata; ingestion, feedback verification and model lifecycle changes are protected server-side operations.
- Static pages must remain useful if the root network scripts or an external data source fail.
- No secrets, private records, access tokens or unpublished sensitive project data belong in public repositories.
- Social publication remains approval-gated and destination-specific.
- No paid infrastructure or service upgrade is implied by this architecture.

## 9. Validation gates

A federation change is acceptable only when:
1. node IDs and repository references are unique and resolve;
2. tree edges have valid parents and no parent-cycle;
3. capillary edges have a declared relation and rationale;
4. river paths are ordered and connect declared nodes;
5. respiratory intake and output paths are explicit;
6. specialist boundaries are preserved;
7. all JSON parses and automated structural tests pass;
8. the repository's own build/test workflow passes;
9. deployment is checked independently from merge status.

A successful merge is not proof of a successful Pages deployment. A green structural test is not scientific validation or design certification.

## 8. Singular source of truth and complete repository tree

`data/network-tree.json` is the canonical, versioned inventory for the public website tree and all repositories in the connected GitHub account. The dedicated tree explorer and the shared footer on the root portal and specialist websites render from this same registry. The MHRP Next.js footer fetches the same JSON after hydration; it does not maintain a separate authoritative tree.

The inventory currently classifies:
- Six public GitHub Pages website destinations: the Fractal root portal and five independent specialist sites R&D, Risk, QC, CEE and MHRP. SDE is a child module deployed at `/MHRP/sde/` and owned by the MHRP repository; it is not counted as a peer site.
- The recursive explorer exposes a stable direct anchor for every tree node. Nodes with registered destinations also expose the canonical website route; nodes with source provenance expose the owning repository or exact source file.
- The Fractal Systems Engineering workspace as a module inside the root repository, not a separate repository.
- Two private infrastructure repositories: `masa-engineering-platform` and `n8n-automation`; neither is represented as a public website.
- Two empty reserved repositories; neither is represented as a live website.

Every actual repository identifier appears once in the canonical tree. Website and infrastructure branches remain separate, while each specialist site keeps its own scope and deployment workflow. The footer tree is expandable to preserve page usability on mobile.

The federation validator checks the complete repository inventory, unique tree-node IDs, unique repository references, private/empty classifications, tree connectivity, typed lateral edges and data-flow endpoints. The architecture is singular at the identity, registry and navigation layer—not a monolithic codebase or shared database. Actual cross-site data exchange remains limited to explicit, tested adapters with provenance and access controls.


## SDE ownership and direct tree navigation

SDE is the structural design and engineering child branch of MHRP. Its canonical route is [MHRP/SDE](https://m-amin-saleh-ahmadi.github.io/MHRP/sde/) and its source is [MHRP/public/sde](https://github.com/m-amin-saleh-ahmadi/MHRP/tree/main/public/sde). The legacy root-level `/SDE/` entry is a compatibility redirect only. The canonical recursive tree is [the interactive Fractal tree](https://m-amin-saleh-ahmadi.github.io/network/tree.html); each node has a stable anchor, and each registered route/source is linked directly from its node.
