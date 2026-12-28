# M.A.S.A. Autonomous Engineering Agent — Architecture

## Purpose
One governed orchestration surface across the M.A.S.A. engineering network while preserving specialist ownership of calculations, datasets, code and publication workflows.

## Logical components
- UI: `/agent/` on the canonical GitHub Pages site.
- Orchestrator: deterministic intent classification, bounded recursive WBS decomposition with explicit verification branches and acyclic specialist dependencies, graph traversal and task-contract validation in the browser.
- Specialist roles: Research/RAG, GeoAI/GIS, Risk & Resilience, DRR Planning, Coatings QC, Civil Exam Tutor, Developer and Governance.
- Federated registries: `data/network-registry.json`, `data/domain-navigation.json`, `data/network-reference-graph.json`, `data/network-tree.json`, `data/agent-system.json`, `data/source-registry.json` and the research discovery feed.
- Intelligent search: `/hub/#search` is the canonical bilingual site-search interface; `/agent/` shares the same ranking core. The index combines route metadata, research records, source/API records and same-origin page title, metadata, headings and body text. Retrieval uses weighted fields, Persian/English normalization, curated synonyms and bounded edit-distance matching.
- Tool adapters: five server-side read-only search tools over fixed public network, source, research, architecture and skill registries; specialist navigation, GitHub.dev hand-off, prefilled GitHub Issue and JSON export.
- Governance: no secret collection, arbitrary command execution, silent writes or social publishing.

## Lifecycle
1. Intake request and operating mode.
2. Classify domain and select specialist nodes.
3. Decompose into observable steps and acceptance criteria.
4. Retrieve relevant registry, route, source and research records.
5. Present allowed tools and traceable hand-off.
6. Validate provenance, units, assumptions, standards edition and licensing.
7. Require human approval for code writes, deployments, account changes and external publication.
8. Export task record; retain history only for the current browser session.

## Design patterns
Conceptually adapts planning, explicit tool contracts, specialist delegation, retrieval with provenance, human-in-the-loop approvals, evaluation, auditability and MCP/A2A-ready adapter boundaries from Agent Engineer.

## Production requirements
GitHub Pages is static and cannot safely host private model credentials or trusted server-side tools. This implementation extends the existing authenticated `masa-api` Cloudflare Worker as the optional model/tool backend; it does not provision a new service. The Worker has bearer authorization, origin restrictions, bounded input validation, server-side provider secrets, an allowlist of read-only tools and an upstream timeout. Production hardening still requires durable audit events, rate limiting, key rotation, redaction, provider-specific evaluation and rollback. No model provider is configured and no paid plan or new resource is provisioned by this change.

## Specialist boundaries
R&D owns GIS/EO/hydrology/research; Risk owns probabilistic and cascading risk; MHRP owns DRR planning; QC owns coatings/blasting/inspection; CEE owns Iranian civil-engineering exam content; the root owns registries, routing and governance.

## Limitations
The deterministic browser planner provides bounded fractal decomposition and contract validation; model inference is optional until provider credentials are configured. Retrieval covers fixed public registries, versioned skill contracts, research feeds and a bounded same-origin page-content index. Ranking is weighted lexical retrieval with synonyms and typo tolerance, not vector-embedding search. Specialist A2A endpoints are not live. The agent does not certify engineering designs, execute arbitrary code, or perform repository writes or publishing.


## Live model adapter
- /api/agent/run is hosted by the existing masa-api Cloudflare Worker.
- The Worker validates origin, bearer authorization, message roles, payload size, HTTPS provider URL and upstream timeout.
- Provider credentials are server-side Worker secrets. The browser only holds the owner API bearer token in volatile page memory.
- The adapter is OpenAI chat-completions compatible and stateless in this release; the UI carries a bounded recent-message window. Durable project memory and write-capable integrations remain separate implementation phases.
- The model receives only five allowlisted read-only search tools over fixed public M.A.S.A. JSON registries. It cannot commit, deploy, publish, mutate D1, fetch arbitrary URLs, or invoke arbitrary code. It must not claim actions it has not performed.
- Provider URL/model/key must be configured by the account owner. The implementation does not select a paid model or trigger deployment automatically.


## Singular and fractal integration contract
- `data/agent-system.json` is the versioned source for the singular core, specialist node ownership, task contract, bounded recursion policy and governance invariants.
- `agent/fractal-core.mjs` generates a recursive task tree with parent/child IDs, levels, owners, phases, inputs, outputs, dependencies, acceptance criteria, evidence slots and approval flags.
- `agent/fractal-ui.js` renders the task tree and a graph projection from `data/network-reference-graph.json`; it exports the task contract as JSON.
- Every branch repeats the same lifecycle and contract shape, including a dedicated verification branch; specialist dependencies are a directed acyclic graph. Recursion is bounded by `maxDepth`, `maxNodes` and `maxChildren` to prevent unbounded task explosion.
- Specialist sites remain autonomous. The root integrates their identities and dependency edges; graph edges are curated discovery relationships, not claims of live runtime/API connectivity.
- CI tests specialist routing, recursion limits, graph traversal, parent-child invariants and static UI integration.


## Upstream reference

See [Agent Engineer concept alignment](./AGENT_ENGINEER_ALIGNMENT.md) for the source repository classification, concept-to-implementation mapping, and explicit boundaries around persistent memory, vector retrieval, MCP/A2A and write-capable tools.


## Declarative specialist skills

`data/agent-skills.json` is the versioned domain-skill registry. It defines nine metadata-only skill contracts for research intelligence, geospatial analysis, probabilistic risk, resilience planning, coatings/QC, civil-exam tutoring, systems engineering, repository engineering and governance. The Agent workspace renders these contracts, both search surfaces index them, and the Worker exposes them through the fifth fixed read-only tool `search_masa_skills`. These records are guidance and validation metadata, not executable code or proof of a live specialist API.
