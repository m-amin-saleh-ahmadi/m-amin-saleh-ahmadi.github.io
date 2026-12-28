# M.A.S.A. Fractal Federation — Master System Architecture

**Version:** 2.0.0 · **Snapshot:** 2026-12-28  
**Canonical root:** https://m-amin-saleh-ahmadi.github.io/  
**Architecture:** federated system-of-systems; recursive, loosely coupled, independently deployable.

## 1. Mission and governing idea

M.A.S.A. is one engineering-intelligence network with six public GitHub Pages destinations. It is neither a monolith nor a collection of unrelated websites. The Fractal Core owns identity, discovery, navigation, the canonical registry, shared design conventions and governance. Specialist sites own their domain logic, calculations, source material, tests and release cycles.

Three structures must remain distinct:
- **Tree:** ownership and decomposition — who owns each site, section, module and route.
- **Graph:** lateral relationships — which specialist nodes may reference or hand off reviewed information to another.
- **River:** evidence flow — how source material is captured, checked, routed, analyzed and converted into traceable outputs.

A tree edge is not a data-transfer permission. A hyperlink is not an API. A merged commit is not a deployment. A deployed calculator is not automatically scientifically validated.

## 2. Complete repository inventory

The current GitHub inventory contains ten repositories:

| Repository | Role | Classification |
|---|---|---|
| `m-amin-saleh-ahmadi.github.io` | Fractal Core, shared services and Fractal workspace | Active public Pages root |
| `R-D` | Research, hazard science, GIS/EO and computational methods | Active public Pages site |
| `Risk` | Probabilistic/cascading risk and decision science | Active public Pages site |
| `MHRP` | Multi-hazard risk planning, resilience and knowledge | Active public Pages site |
| `QC` | Coatings, blasting, inspection and asset integrity | Active public Pages site |
| `CEE` | Iranian civil-engineering professional exam learning | Active public Pages site |
| `masa-engineering-platform` | Engineering-platform development scaffold | Private prototype; not a public site |
| `n8n-automation` | Automation template/infrastructure | Private template; not a public site |
| `m-amin-saleh-ahmadi` | Reserved repository | Empty/reserved; not a public site |
| `m-amin-saleh-ahmadi-github.io` | Legacy hyphenated repository, distinct from the canonical dotted Pages repository | Empty/reserved; not a public site |

There are six public website destinations. The Fractal workspace is a module inside the canonical root repository, not a seventh deployment. Private, empty and reserved repositories remain visible in governance inventory but are never presented as live services.

## 3. Root, integration trunk and specialist branches

### 3.1 Root — Fractal Core
The root provides canonical identity and URL namespace; repository/site inventory; global navigation and breadcrumbs; network tree, map and all-sites directory; Singular Control Hub; bounded autonomous-agent entry points; bilingual federated search; Data & API Hub; Research Intelligence; shared design conventions; and network governance.

The root is a coordination and discovery authority. It does not silently take ownership of specialist calculations or project records.

### 3.2 Trunk — singular integration spine
The integration trunk contains seven stems:

1. **Identity and registry:** stable node IDs, canonical URLs, repository ownership and lifecycle status.
2. **Interoperability contracts:** versioned schemas, data types, provenance, units, CRS, temporal scope and error semantics.
3. **Orchestration:** bounded task routing to the correct specialist; no unrestricted recursive execution.
4. **Governance and security:** least privilege, data classification, approval gates, auditability and secret handling.
5. **Design system and UX:** shared tokens, responsive shell, navigation, accessible controls and page semantics.
6. **Quality engineering and observability:** schema checks, browser tests, workflow evidence, deployment checks, smoke tests and domain-validation records.
7. **Lifecycle and change control:** proposal, branch, implementation, review, merge, build, deployment and post-deployment verification.

### 3.3 Specialist branches

| Branch | Primary ownership | Boundary that must remain intact |
|---|---|---|
| R&D | Research methods, hazard science, hydrology, GIS/EO, computational experiments and reproducibility | Does not certify structural design or own QC project inspection records |
| Risk | Hazard, exposure, vulnerability, consequences, uncertainty, cascading risk, loss screening, mitigation and MCDA | Screening outputs are not certified design decisions without applicable validation |
| MHRP | DRR planning, resilience, impacts, early-warning intelligence, knowledge integration and learning | Does not own QC project records or act as an official examination authority |
| QC | Coatings, surface preparation, abrasive blasting, corrosion, geometry take-off, WFT/DFT, inspection, NDT, QMS and traceability | Remains a specialist coatings/inspection product, not a generic disaster-risk portal |
| CEE | Iranian Building Engineering civil tracks: محاسبات، نظارت، اجرا; timed exams, question bank, solutions and learning analytics | Educational system, not an official regulator or professional approval body |
| Fractal workspace | Systems engineering, recursive decomposition, integration planning, WBS/CPM and interdisciplinary methods | A workspace inside the root repository, not a separate deployment |

Each site recursively decomposes into domain sections, modules, applications and page/route leaves. `data/domain-navigation.json` is the canonical six-site route inventory; `data/network-tree.json` is the rendered ownership tree. Every registered route belongs to exactly one site and appears once.

## 4. Recursive fractal decomposition

```text
M.A.S.A. Fractal Core
├── Singular Integration Trunk
│   ├── Identity & Registry
│   ├── Contracts & Interoperability
│   ├── Bounded Orchestration
│   ├── Governance & Security
│   ├── Design System & UX
│   ├── Quality & Observability
│   └── Lifecycle & Change Control
├── Research & Systems Branch
│   ├── R&D → research / methods / GIS-EO / computation / validation
│   ├── Risk → hazard / exposure / vulnerability / loss / cascades / MCDA
│   ├── MHRP → DRR / resilience / impacts / intelligence / learning
│   └── Fractal Systems Workspace
├── Applied Engineering Branch
│   ├── QC → coating science / blasting / geometry / inspection / QMS
│   └── CEE → محاسبات / نظارت / اجرا / exams / solutions / calculators
├── Shared Knowledge & Data Branch
│   ├── Control Hub / Agent / Federated Search
│   ├── Network Tree / Map / All Websites
│   ├── Data & API Hub
│   ├── Research Intelligence / Digest
│   └── Social Intelligence & Approval Control
├── Automation & Repository Infrastructure
├── Professional Identity & Social Channels
└── Verified Engineering Outputs
```

The same decomposition repeats inside every branch. A leaf may become the root of a smaller subsystem, but every recursive unit must declare owner, purpose, inputs, outputs, interfaces, constraints and acceptance tests. Recursion is not permission to create unlimited nested menus or duplicate pages.

## 5. Complementary fractal patterns

| Pattern | Structural meaning | Network implementation |
|---|---|---|
| Branching tree | Ownership and decomposition | Root → domain → site → section → page/route |
| River network | Convergent evidence and data flow | Sources → intake → normalization → quality confluence → specialist channels → outputs |
| Capillary mesh | Fine-grained lateral exchange | Typed, justified, scope-limited references and reviewed hand-offs |
| Respiratory loop | Bidirectional exchange and renewal | Inbound evidence, reviewed outputs, feedback, correction and revalidation |
| Leaf venation | Metadata distribution | Provenance, units, CRS, time, method version, assumptions and uncertainty |
| Mycelial mesh | Resilient discovery | Multiple optional discovery paths without hard dependency on one page |
| Neural/control plane | Coordination and status | Registry, agent routing, CI status, deployment evidence and approval gates |
| Delta | One validated result serving several users | Maps, tables, charts, reports, learning objects and controlled exports |

These are information-architecture and software patterns. They do not imply biological simulation, a live event bus, shared database, automatic replication or data transfer unless a concrete adapter is implemented and tested.

## 6. River architecture — evidence-to-decision pipeline

1. **Headwaters:** authoritative public datasets, scholarly metadata, standards references and operator-controlled project inputs.
2. **Intake:** capture source identity, licence, timestamp, access conditions, spatial/temporal coverage, units, CRS and data owner.
3. **Tributaries:** normalize compatible formats while preserving raw inputs, identifiers and transformation lineage.
4. **Confluence:** validate schemas, identifiers, duplicates, units, coordinate systems, axis order, temporal consistency, provenance and uncertainty.
5. **Routing gate:** classify scope and send only relevant, permitted inputs to R&D, Risk, MHRP, QC or CEE.
6. **Specialist channel:** run the domain-owned model/calculation with declared method, version, assumptions and parameters.
7. **Delta:** create fit-for-purpose maps, charts, tables, reports, learning resources and user-controlled exports.
8. **Sediment/audit trail:** preserve input references, method version, parameters, validation results, limitations, review state and artifact version.

A failed source, invalid unit, incompatible CRS or missing parameter must produce a visible warning or blocked state. It must not silently substitute guessed, stale or fabricated data.

## 7. Capillary integration — typed lateral relationships

- R&D ↔ Risk: hazard evidence, methods, model validation and uncertainty.
- R&D ↔ MHRP: hazard/geospatial evidence, impact research and planning questions.
- Risk ↔ MHRP: prioritisation, mitigation portfolios and planning-outcome feedback.
- Risk ↔ QC: asset criticality and risk-based inspection; only sanitized, reviewed indicators may cross.
- R&D ↔ QC: materials, exposure and asset-integrity research; project records stay in QC.
- R&D ↔ CEE: general civil-engineering methods and educational examples.
- QC ↔ CEE: generalized materials/inspection concepts only; no project inspection records enter exam content.
- Every specialist ↔ Fractal Core: discovery, navigation, versioned node metadata and release status.

Allowed hand-off modes: curated reference; scope-limited reference; human-reviewed sanitized hand-off; or adapter-validated transfer with a versioned schema. A link or menu is not an API, authorization grant, write permission or publication approval.

## 8. Interoperability and provenance envelope

A transferable artifact should carry, where applicable:

```json
{
  "schema_version": "1.0.0",
  "node_id": "risk",
  "artifact_id": "stable-unique-id",
  "created_at": "ISO-8601",
  "source_refs": [],
  "method": {"name": "method-name", "version": "version"},
  "software": {"name": "engine", "version": "version"},
  "spatial": {"crs": null, "extent": null, "resolution": null},
  "temporal": {"start": null, "end": null, "timezone": null},
  "units": {},
  "parameters": {},
  "assumptions": [],
  "uncertainty": {},
  "validation": {"status": "not-run", "tests": []},
  "limitations": [],
  "approval": {"status": "not-approved"}
}
```

Unknown values remain null or explicitly unknown. Preserve raw inputs and transformation lineage. Do not infer calibration, standards compliance, peer review, professional approval or scientific validity from an absent field.

## 9. Shared web-design system

All six public sites share a recognizable design grammar while retaining domain-appropriate visual identity:

- **Hierarchy:** one clear H1, meaningful H2/H3 sections, orientation text, primary action and contextual secondary actions.
- **Navigation:** consistent global accordion/dropdown network menu; local navigation remains site-specific; breadcrumbs and canonical route links prevent dead ends.
- **Responsive layout:** mobile-first grids, fluid typography, touch-friendly controls, scrollable data tables and no horizontal page overflow.
- **Visual tokens:** shared spacing, typography roles, surface/border/shadow conventions, focus states and status semantics; specialist accent palettes may differ.
- **Components:** cards, accordions, tabs, calculators, input groups, equation panels, tables, charts, warnings, source notes and result summaries.
- **Accessibility:** semantic HTML, keyboard operation, visible focus, sufficient contrast, labels, accessible chart summaries and reduced-motion support.
- **Performance:** stable first paint, minimal layout shift, lazy loading for noncritical media, bounded scripts and graceful degradation.
- **Content quality:** explicit date/version, citations, units, definitions, assumptions, known limitations and distinction between examples and validated outputs.
- **Discovery:** canonical titles, descriptions, route metadata, internal links and bilingual search terms where supported.

Shared UI must not homogenize scientific workflows. QC remains an industrial coatings interface; CEE remains an exam-learning interface; Risk and MHRP remain distinct decision/planning systems.

## 10. Governance, security and autonomy

- Each specialist repository owns its source code, domain data, tests and release process.
- The root registry is read-only discovery/control-plane data unless a secured adapter is explicitly added.
- Use least privilege and data minimization; never commit secrets, tokens, private project records or unpublished sensitive content.
- Separate public reference data from project-controlled or confidential inputs.
- Social distribution is approval-gated and destination-specific.
- No paid infrastructure, external server or new service is implied.
- Every node declares scope and non-scope; a cross-link never overrides that boundary.
- A specialist site must remain useful if the root portal, registry script or an external data source is unavailable.

## 11. Quality gates and lifecycle states

Treat these as separate states, never as synonyms:

`proposed → branched → committed → PR reviewed → merged → built → deployed → runtime-smoke-tested → scientifically/professionally validated`

Acceptance gates:
1. unique node IDs, canonical URLs and repository ownership;
2. one parent per non-root tree node and no cycles;
3. exact equality between canonical tree edges and flow-model branching edges;
4. every tree node exists in the flow-model node registry;
5. all six site entries and registered routes are present;
6. every route is unique and belongs to one site;
7. capillary edges have a declared relation and hand-off mode;
8. river stages contain known nodes and explicit quality gates;
9. JSON/schema, browser and repository workflows pass;
10. Pages deployment and post-deploy route checks are verified independently;
11. engineering calculations pass dimensional, reference-case and regression checks;
12. scientific validity and professional acceptance are documented separately from software correctness.

## 12. Canonical source files

| File | Authority |
|---|---|
| `data/network-tree.json` | Recursive ownership tree and page/route leaves |
| `data/domain-navigation.json` | Canonical six-site route inventory |
| `data/fractal-flow-model.json` | Tree-edge mirror, capillary graph, river, respiratory, venation, neural and delta patterns |
| `data/network-reference-graph.json` | Typed discovery and lateral relationships |
| `data/network-registry.json` | Shared capabilities and network registry |
| `data/masa-node.json` in each specialist repository | Local scope, inputs, outputs, child capabilities and governance |
| `docs/SINGULAR_FRACTAL_INTEGRATION_CONTRACT.md` | Interoperability and calculation contract |
| `scripts/validate_fractal_federation.py` | Automated structural and registry validation |

## 13. Implementation boundary

The current repository already represents six public site entries, specialist node descriptors, a recursive route registry, typed capillary relationships, river/respiratory/venation/control-plane patterns, declarative skills and automated structural validation.

This expansion adds all registered page/application routes as recursive leaves, repository source-file references where resolvable, a more explicit integration trunk, an expanded river pipeline and this master architecture specification.

It does **not** claim a live shared database, universal authenticated API, automatic cross-site writes, event streaming, synchronized deployments, real-time telemetry or fully automatic cross-site execution. Those require concrete adapters, authorization, error handling, tests and operational ownership.
