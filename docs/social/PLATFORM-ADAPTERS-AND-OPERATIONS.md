# Fractal Social Network — Platform Adapters & Operations

## Purpose
This document defines the operational contract for the M.A.S.A. network-wide publishing system. The system is platform-neutral: no social network is the master. The canonical dashboard is `/social/`, the canonical records live under `content/social/`, and each external platform is an independently gated adapter.

## Architecture layers
1. **Evidence layer** — primary-source discovery, claim-level citations, publication dates, methods, data, validation and uncertainty.
2. **Canonical content layer** — one stable `content_id`, topic taxonomy, audience, language, risk class, source provenance and duplicate fingerprint.
3. **Brand/site router** — M.A.S.A., R-D, Risk, QC, CEE, MHRP, Disasters Engineering and M.A.S.A. QC. Routing is topical, not merely promotional.
4. **Platform renderer** — creates native derivatives with per-platform text, format, media, alt text, CTA, disclosures and limits.
5. **Policy/approval gate** — source, factual, rights, privacy, safety, audience, identity, permission, quota and idempotency checks.
6. **Delivery adapters** — GitHub Pages, Buffer, Metricool where currently authorized, and the legacy Telegram GitHub Actions adapter.
7. **Observability layer** — immutable-intent event records, per-destination status, request/result IDs, timestamps, failures and reconciliation.

## Fractal data model
Each canonical item is stored as `content/social/items/<content_id>.json`. A platform derivative is a child record under `variants[platform]`. A derivative must never silently mutate its siblings. Use a derivative version/hash so edits create a new idempotency key rather than overwriting evidence of an earlier delivery.

Required canonical fields:
- `schema_version`, `content_id`, `state`, `title`
- `brand`, `site`, `topic_pillars[]`, `language`
- `sources[]` with direct HTTPS URLs and source type
- `claim_summary`, `risk_class`, `created_at`, `updated_at`
- `duplicate_fingerprint`, `academic_or_university_related`
- `variants{}` with platform-specific state and exact profile ID where publishable

Each media asset must carry `creator`, `source_url`, `license`, `attribution`, `alt_text`, `media_type`, and either a repository-relative path or a stable HTTPS URL. Public availability is not a reuse license. Prefer original owned maps, diagrams, plots and technical illustrations. No personal photo unless explicitly requested.

## Content lifecycle
`discovered → researched → drafted → validated → approved → queued → scheduled → published`.
Hold states: `needs_review`, `blocked`, `failed`, `rejected`. A Git commit is not a publication; a connector's accepted request is not necessarily a live post. Confirm platform response and reconcile the destination before setting `published`.

## Routing taxonomy
- **DRR / multi-hazard / resilience / climate risk / impacts / policy:** M.A.S.A., Risk, MHRP and DRR-oriented destinations.
- **Flood / hydrology / hydraulic modelling / data assimilation:** R-D, Risk, MHRP and relevant professional channels.
- **SHM / sensing / structural performance / NDT / asset integrity:** relevant engineering channels; do not misroute into general DRR feeds without a clear connection.
- **Coatings / blasting / corrosion / inspection / AMPP / QC:** QC and M.A.S.A. QC brand only, except genuinely general engineering insights.
- **Iranian civil engineering examination learning:** CEE only unless the material has broader transferable educational value.
- **Open-source GIS / geospatial / scientific computing:** M.A.S.A. and R-D; select community channels by fit.
- **Academic opportunities:** only verified universities/institutions in the United States, Australia and New Zealand. Exclude every other country.

## Platform-native rendering requirements
| Destination | Native form | Mandatory checks |
|---|---|---|
| LinkedIn | Professional post, document/carousel, article | exact profile, queue state, character limit, source link, image/document rights |
| Mastodon | concise post/thread | exact server/profile, server limits, CW policy, alt text |
| Substack | essay/newsletter | publication identity, title/deck, citations, hero-image rights |
| Bluesky | concise post/thread | exact handle match, thread ordering, link/alt text |
| Instagram | image/carousel/reel | connected brand identity, image/video, aspect ratio, caption, alt text |
| TikTok | vertical video | connected identity, video, subtitles, audio rights and disclosures |
| YouTube | Shorts/long-form video | exact channel ID/handle match, title, description, thumbnail, video rights |
| Telegram | channel-specific message/photo | live bot admin/write preflight, caption limits, image rights, idempotency |
| GitHub Pages | canonical technical article | source citations, technical review, accessible figures, internal links, Pages deployment |

Identical cross-posting is prohibited as a default. Rewrite for platform audience, affordances and format. Keep claims and source provenance invariant.

## Safety and editorial governance
Auto-publish only neutral, routine/low-risk, fully verified research summaries, official public data/software releases, established educational explainers, factual site notices and official course/opportunity notices. Require explicit review for political/conflict-related, disputed/breaking, legal, medical, financial, personal, safety-critical, engineering acceptance/design decisions, sponsored/commercial, corrections/retractions or uncertain-rights content.

Never fabricate DOI, standards, results, metrics, credentials, dates, eligibility, sources, citations, image rights or account permissions. Use primary sources, not search snippets alone. Minimize personal data. Never place tokens, API keys or secrets in public content, browser code or logs.

## Current connector readiness snapshot
The authoritative live status is in `content/social/platform-registry.json`. At the latest verified read:
- Buffer connected LinkedIn, Mastodon and Substack, but API credits are zero; LinkedIn queue is paused. These are **not publish-ready**.
- Metricool's connected Bluesky handle differs from the user-supplied Bluesky handle; YouTube channel ID has not been reconciled with the user-supplied handle. Do not write to either until exact identity is confirmed.
- Instagram and TikTok are not verified as connected.
- Telegram destinations require live per-channel bot permission checks; DRR is blocked until administrator posting permission is confirmed.
- GitHub Pages is the canonical owned publishing surface.

Never purchase credits, upgrade plans, infer write permission from connection presence, or claim a post was published without destination evidence. If a destination is blocked, retain a draft/export package and continue with other independent branches.

## Idempotency and audit
Idempotency key: `content_id + profile_id + derivative_version`. Record intended status before delivery; after delivery, record connector, timestamp, request/result ID, response status and destination URL. For ambiguous timeouts, mark `needs_review` and reconcile manually before retrying. Do not blindly retry.

## GitHub and migration governance
GitHub repositories and GitHub Pages remain the only website hosting target. Keep the legacy `content/telegram/` queue, workflow and ledger intact until replacement adapters are verified. Queue-only content PRs may be auto-merged only after required checks pass and the diff contains no code, workflow, configuration, policy or website changes. All other changes require explicit approval. Never bypass branch protection.

## Daily run output
Report: research items; canonical IDs; site/brand routes; per-platform derivatives; image provenance and accessibility; exact profiles verified; draft/queued/scheduled/published/blocked states separately; GitHub branch/PR/checks/Pages deployment; duplicate and rights checks; failures and unresolved delivery. Do not collapse these statuses into a generic “posted” claim.
