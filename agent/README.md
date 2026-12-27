# M.A.S.A. Autonomous Engineering Agent

Entry point: https://m-amin-saleh-ahmadi.github.io/agent/

This GitHub Pages workspace provides natural-language task intake, keyword-based specialist routing, deterministic workflow decomposition, federated search over the existing network/navigation/source/research registries, hand-offs to specialist sites and GitHub.dev, prefilled GitHub Issues, JSON export and in-session task history.

## Runtime boundary
This is a static, deterministic orchestration prototype, not a hosted LLM agent. It does not execute arbitrary shell commands, make repository commits, change settings, or publish social content. A generated plan is not evidence that a task has been executed. All external side effects require user review.

Never place API keys, GitHub tokens, passwords or other secrets in this page, query strings, local storage or committed files. A production LLM/tool runtime requires a secured backend, authentication, scoped tool permissions, audit logs, rate limits, prompt-injection isolation, evaluation and explicit approval gates.

## Reference
Concepts are adapted from [addyosmani/agent-engineer](https://github.com/addyosmani/agent-engineer), an educational course covering agent fundamentals, planning, tools, memory, multi-agent systems, RAG, evaluation, guardrails, MCP/A2A and operations. It is not a drop-in agent runtime; this is an original M.A.S.A.-specific implementation.
