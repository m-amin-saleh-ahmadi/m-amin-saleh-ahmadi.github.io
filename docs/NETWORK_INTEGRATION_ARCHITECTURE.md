# M.A.S.A. Fractal Website and Social Network Architecture

## 1. Network topology

The network is a federated system with a canonical root and autonomous specialist nodes:

- **M.A.S.A. Main** — orchestration, engineering intelligence, data/API access, cross-site discovery and governance.
- **R-D** — research methods, hydrology, flood science, geospatial/EO and scientific computing.
- **Risk** — probabilistic risk, uncertainty, cascading dependencies and decision support.
- **MHRP** — multi-hazard risk reduction, resilience planning, early warning and impact pathways.
- **QC** — coatings, corrosion, blasting, inspection, NDT and industrial asset integrity.
- **CEE** — Iranian civil engineering examination learning: design, supervision and execution.
- **Fractal** — systems decomposition, WBS, dependencies, CPM scheduling and interdisciplinary integration. Fractal is a root-repository subdirectory, not a separate repository.

## 2. Social and brand branches

Social channels are leaves, not the network core. Brand branches route subject matter to the appropriate destinations:

- **Disasters Engineering** — research, DRR, geospatial, hydrology, resilience and SHM.
- **M.A.S.A. QC** — coatings, corrosion, blasting, inspection, NDT and asset integrity.
- **CEE Engineering Education** — civil engineering exam education and worked learning resources.

Platform leaves: LinkedIn, Mastodon, Substack, Bluesky, Instagram (two brand profiles), TikTok, YouTube, Telegram (DRR and SHM channels), and GitHub Pages.

## 3. Canonical data contracts

- `data/network-registry.json` is the canonical site, capability, brand and social-channel inventory.
- `data/network-reference-graph.json` stores directed references and their rationale.
- `content/social/platform-registry.json` stores platform adapters, exact profile identities and write-readiness rules.
- `content/social/items/` stores canonical content items and independent platform derivatives.
- `state/social-publication-ledger.json` stores per-destination idempotency and delivery status.
- `scripts/validate_network_registry.py` and `tests/network-validation.test.cjs` enforce data integrity and navigation.

A registry edge means a curated discovery/routing relationship; it does not mean the target account is connected, writable or authorized to publish.

## 4. Shared navigation and discovery

The shared `assets/js/masa-global-footer.js` injects the common site directory, network map, social hub, control center, research digest and recursive footer on the specialist static sites. The shared `assets/js/masa-dynamic-network.js` provides search over websites, workspaces and social-channel leaves. MHRP uses its native Next.js header/footer and loads the shared network search as a client script.

## 5. Content routing

One evidence-backed canonical content item may branch into platform-native derivatives. Each derivative has its own format, copy, asset, alt text, schedule, destination, approval state and delivery result. A blocked platform must not block other branches. QC-only and CEE-only content must not be sent to unrelated branches.

Academic and university news, funded postgraduate opportunities, fellowships and academic vacancies are restricted exclusively to the United States, Australia and New Zealand.

## 6. Account safety and publication

Before any social write, recheck exact identity, connection, writable permission, channel state, platform limits, media requirements, rights, quota/credits and timezone. Buffer's live-read state on 26 Dec 2026: Mastodon and Substack connected with active queues; LinkedIn connected but queue paused; API credits were zero. Metricool reported Bluesky handle `disasters-engineer.bsky.social` and a YouTube channel ID that still require reconciliation against the user's supplied profiles. Instagram and TikTok connections are unverified. Telegram requires live bot permission preflight.

Do not purchase credits, upgrade plans, store tokens in public code, or publish from a stale registry snapshot. No personal photo is used unless specifically requested. Prefer original owned diagrams/maps/charts or explicitly licensed media.

## 7. Hosting and deployment

GitHub Pages on the existing repositories is the sole website hosting target. No Vercel, Cloudflare Pages/Workers, Render, Replit hosting or other external hosting is part of this architecture. The root repository is protected and changes are submitted through pull requests; the MHRP Next.js site is independently built and deployed by its own GitHub Actions workflow.

## 8. Research intelligence refresh

The root `intelligence/` portal provides searchable scholarly metadata, specialist news discovery, funded postgraduate leads and career discovery. GitHub Actions refreshes the static feed every 12 hours from public OpenAlex, Crossref, arXiv and Google News RSS sources. News, opportunity and career records are discovery leads; verify official publisher, university or employer pages, funding, international eligibility, tuition and deadlines before acting. Academic opportunities are limited to the USA, Australia and New Zealand. The workflow updates the repository feed and explicitly dispatches the root GitHub Pages deployment workflow when data changes; it never publishes to social accounts.

## 9. Operational states

Always distinguish: discovered, researched, drafted, validated, approved, queued, scheduled, published, blocked and failed. A commit is not a deployment; a queued post is not a publication; a connected account is not proof of write permission. Reconcile results with GitHub Actions, GitHub Pages and the per-platform publication ledger.


## Fractal tree deep-link contract

The central tree (`data/network-tree.json`) is the single ownership hierarchy. The explorer assigns a stable fragment identifier to every node and exposes a direct node link; canonical public routes and repository/source-file links are shown whenever the registry provides them. Cross-domain relationships remain in the reference graph and do not create multiple parents. SDE is owned by MHRP and is deployed at `/MHRP/sde/`.
