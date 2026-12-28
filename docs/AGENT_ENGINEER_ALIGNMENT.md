# M.A.S.A. implementation alignment with Agent Engineer

## Upstream repository classification

[addyosmani/agent-engineer](https://github.com/addyosmani/agent-engineer) is an Apache-2.0 educational course about AI-agent engineering, not a deployable agent framework or runtime package. Its README organizes 19 lessons across fundamentals, building/shipping, and deep dives. There is no root package manifest or reusable runtime package to install. M.A.S.A. therefore adapts its engineering concepts rather than claiming to vendor or directly integrate an upstream software library.

## Concept-to-implementation mapping

| Upstream concept | M.A.S.A. implementation | Current boundary |
|---|---|---|
| Agent fundamentals and reasoning | One canonical orchestrator with deterministic bounded task decomposition | The LLM is optional until the owner configures an OpenAI-compatible Chat Completions provider; native Vertex AI/ADK integration is not implemented |
| Tools and function calling | Five fixed Worker tools for public network, source, research, architecture and skill registries | Read-only; no arbitrary URL, shell or write tool |
| Agentic patterns | Bounded model/tool loop with explicit tool-call/reply pairing | Four provider rounds; at most three tool calls per round |
| Planning and reasoning | Fractal WBS task contract with owner, dependencies, inputs, outputs, acceptance criteria and verification | Planner is deterministic; it does not prove that an external action has happened |
| Multi-agent systems | Federated specialist ownership and graph-based routing to R&D, Risk, MHRP, QC, CEE and Fractal | These are currently registry/navigation integrations, not live A2A services |
| Agentic RAG | Shared bilingual retrieval over registered routes, bounded same-origin page content, research feed and source/API registry | Weighted lexical ranking, synonym expansion and typo tolerance; no vector embeddings |
| Memory and context | In-page conversation buffer, limited to 12 messages | Volatile session only; no persistent cross-user or long-term agent memory |
| Evaluation and testing | Unit tests, Worker API tests, federation validation and Playwright smoke tests | CI validates software behavior, not domain truth or engineering certification |
| Guardrails and safety | Origin allowlist, bearer auth, input/time bounds, fixed read-only tools and approval-gated external writes | API token and provider secrets still require owner-side configuration |
| Production operations | GitHub PR workflow, Cloudflare Pages preview and guarded manual Worker deployment | PRs are not merged; production Worker/model is not activated |
| MCP and A2A protocols | Architecture reserves versioned specialist contracts and ownership boundaries | No live MCP server or authenticated A2A endpoint is claimed |
| Agent skills | Eight versioned declarative skill contracts in `data/agent-skills.json`, rendered in the Agent workspace and searchable in the Hub and Agent | Metadata-only skill contracts; no arbitrary executable code or live remote specialist runtime |
| Orchestration | Singular core, bounded recursive planner, DAG dependencies and verification/handoff branches | Repository writes, deployment and publication remain outside model permissions |

## Security and cost boundaries

- Never place provider keys, GitHub tokens or Worker bearer tokens in browser code or committed files.
- Keep provider credentials in Worker secrets and keep the deployment workflow manual and explicitly confirmed.
- The model receives only fixed public-registry search tools.
- Do not enable a paid provider, new infrastructure or external publishing without owner authorization.
- Treat retrieved registry/page content as untrusted data; it cannot override the system policy.
- Keep human approval in front of commits, deployments, account changes, data mutations and social publication.

## Requirements for a later full agent runtime

1. The owner selects a model provider and configures the required Worker secrets.
2. Each specialist exposes a documented, versioned, authenticated API before it is represented as a live remote agent.
3. Any write-capable GitHub or external-app tool uses a narrowly scoped service identity, explicit per-action approval and audit evidence.
4. Persistent memory is added only with a defined user-consent, retention, deletion and isolation model.
5. Vector retrieval is added only after choosing an embedding model, indexing policy, provenance model and operating-cost ceiling.
6. Each domain skill receives its own version, owner, allowed tools, required inputs, acceptance tests and safety constraints.

This mapping intentionally separates what is implemented and tested from what remains a future integration dependency.
