# M.A.S.A. Autonomous Engineering Agent — Architecture

## Purpose
One governed orchestration surface across the M.A.S.A. engineering network while preserving specialist ownership of calculations, datasets, code and publication workflows.

## Logical components
- UI: `/agent/` on the canonical GitHub Pages site.
- Orchestrator: deterministic intent classification, scope selection and task decomposition in the browser.
- Specialist roles: Research/RAG, GeoAI/GIS, Risk & Resilience, DRR Planning, Coatings QC, Civil Exam Tutor, Developer and Governance.
- Federated registries: `data/network-registry.json`, `data/domain-navigation.json`, `data/source-registry.json` and the research discovery feed.
- Tool adapters: three server-side read-only search tools over fixed public network, source and research registries; specialist navigation, GitHub.dev hand-off, prefilled GitHub Issue and JSON export.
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
GitHub Pages is static and cannot safely host private model credentials or trusted server-side tools. A production runtime requires an authenticated backend with server-side secrets, role-based authorization, per-tool allowlists and schema validation, read/write separation, approval tokens, rate limits, immutable audit events, redaction, prompt-injection isolation, evaluation suites and rollback. No provider, paid service or external hosting dependency is enabled by this implementation.

## Specialist boundaries
R&D owns GIS/EO/hydrology/research; Risk owns probabilistic and cascading risk; MHRP owns DRR planning; QC owns coatings/blasting/inspection; CEE owns Iranian civil-engineering exam content; the root owns registries, routing and governance.

## Limitations
Intent routing is keyword-based. Search covers only public static registries and feeds. This is not an LLM, does not execute arbitrary code, does not validate engineering designs, and does not commit or publish content.


## Live model adapter
- /api/agent/run is hosted by the existing masa-api Cloudflare Worker.
- The Worker validates origin, bearer authorization, message roles, payload size, HTTPS provider URL and upstream timeout.
- Provider credentials are server-side Worker secrets. The browser only holds the owner API bearer token in volatile page memory.
- The adapter is OpenAI chat-completions compatible and stateless in this release; the UI carries a bounded recent-message window. Durable project memory and retrieval/tool adapters remain separate implementation phases.
- The model receives only three allowlisted read-only search tools over fixed public M.A.S.A. JSON registries. It cannot commit, deploy, publish, mutate D1, fetch arbitrary URLs, or invoke arbitrary code. It must not claim actions it has not performed.
- Provider URL/model/key must be configured by the account owner. The implementation does not select a paid model or trigger deployment automatically.
