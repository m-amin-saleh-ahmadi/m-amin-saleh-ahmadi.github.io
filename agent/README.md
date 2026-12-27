# M.A.S.A. Autonomous Engineering Agent

Entry point: https://m-amin-saleh-ahmadi.github.io/agent/

This GitHub Pages workspace provides natural-language task intake, keyword-based specialist routing, deterministic workflow decomposition, federated search over the existing network/navigation/source/research registries, hand-offs to specialist sites and GitHub.dev, prefilled GitHub Issues, JSON export and in-session task history.

## Runtime boundary
The dashboard combines a deterministic planner with an optional live model adapter through the existing M.A.S.A. Cloudflare Worker. When configured, the model can answer and call four allowlisted, read-only search tools for public site, source, research and architecture registries. It cannot execute arbitrary shell commands, make repository commits, change settings, or publish social content. A generated plan or model response is not evidence that an external task has been executed. All external side effects require user review.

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
