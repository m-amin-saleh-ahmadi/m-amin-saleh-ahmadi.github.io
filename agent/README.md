# M.A.S.A. Autonomous Engineering Agent

Entry point: https://m-amin-saleh-ahmadi.github.io/agent/

This GitHub Pages workspace provides natural-language task intake, keyword-based specialist routing, deterministic workflow decomposition, ranked bilingual federated search over indexed same-origin pages, navigation/source/research registries, hand-offs to specialist sites and GitHub.dev, prefilled GitHub Issues, JSON export and in-session task history.

## Runtime boundary
The dashboard combines a deterministic planner with an optional live model adapter through the existing M.A.S.A. Cloudflare Worker. When configured, the model can answer and call five allowlisted, read-only search tools for public site, source, research, architecture and versioned skill registries. It cannot execute arbitrary shell commands, make repository commits, change settings, or publish social content. A generated plan or model response is not evidence that an external task has been executed. All external side effects require user review.

Never place API keys, GitHub tokens, passwords or other secrets in this page, query strings, local storage or committed files. The live adapter requires server-side MODEL_API_URL, MODEL_NAME and MODEL_API_KEY configuration plus the existing API_TOKEN. The singular/fractal task contract is defined in `../data/agent-system.json`. The bounded recursive WBS engine is `fractal-core.mjs`; graph projection and validation UI are in `fractal-ui.js`. The module tests run in the `M.A.S.A. Fractal Agent tests` workflow. Durable project memory, audit persistence and human-approved write adapters remain future phases.

## Reference
Concepts are adapted from [addyosmani/agent-engineer](https://github.com/addyosmani/agent-engineer), an educational course covering agent fundamentals, planning, tools, memory, multi-agent systems, RAG, evaluation, guardrails, MCP/A2A and operations. It is not a drop-in agent runtime; this is an original M.A.S.A.-specific implementation.


## Singular / fractal architecture

- One canonical core owns shared identity, policy, task contract and registries.
- R&D, Risk, MHRP, QC and CEE remain autonomous specialist nodes.
- Each request is decomposed into a bounded recursive work breakdown structure (WBS) with parent/child IDs, owner, level, phase, inputs, outputs, dependencies, acceptance criteria and approval flags.
- The same lifecycle repeats at each level: define → discover → execute → verify → handoff.
- `maxDepth`, `maxNodes` and `maxChildren` prevent unbounded recursion. `validateFractalPlan` checks tree invariants before export.
- `network-reference-graph.json` is a curated discovery graph, not proof that every site exposes a live API.

## Intelligent internal search

The central Hub and Agent share `assets/js/masa-search-core.mjs`. It normalizes Persian/Arabic glyph variants, expands curated Persian/English engineering synonyms, scores title/label/tag/section/site/body fields, supports bounded one-character fuzzy matching, and ranks up to 80 results. `assets/js/masa-fractal-search.js` builds the Hub index from canonical registries and crawls at most 180 same-origin pages with five concurrent requests and a 4.5-second timeout. The Agent's `agent-search.js` uses the same ranking engine against the canonical registries. No query is sent to an external search service, and no search API key is required.

## Upstream engineering reference

The upstream [Agent Engineer](https://github.com/addyosmani/agent-engineer) repository is an educational course, not an installable runtime package. M.A.S.A. adapts its planning, tool-calling, RAG, multi-agent, evaluation and guardrail concepts. The exact concept-to-implementation mapping and remaining integration boundaries are documented in [AGENT_ENGINEER_ALIGNMENT.md](../docs/AGENT_ENGINEER_ALIGNMENT.md).


The workspace renders the versioned declarative skill contracts in `data/agent-skills.json`. Skills specify intent triggers, required inputs, deliverables, verification and constraints; they are metadata-only and do not execute arbitrary code.
