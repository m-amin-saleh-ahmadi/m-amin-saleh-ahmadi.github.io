# M.A.S.A. Fractal Social Media Intelligence & Publishing System

## 1. Architecture
The canonical system is a platform-neutral editorial hub. Telegram is one destination adapter, not the hub itself.

Fractal hierarchy:
1. **Network core** — source discovery, evidence, editorial policy, asset provenance, canonical content IDs, deduplication, approvals, audit ledger.
2. **Brand/site branches** — M.A.S.A., R-D, Risk, QC, CEE, MHRP, plus the user's social brands.
3. **Platform branches** — LinkedIn, Mastodon, Substack, Bluesky, Instagram, TikTok, YouTube and Telegram.
4. **Account/channel leaves** — exact connected profile/page/channel, permissions, limits, formats, timezone and platform-specific settings.
5. **Content-pillar leaves** — disaster risk, multi-hazard resilience, hydrology/flood, geospatial/open-source, structural health monitoring, coatings/QC, civil engineering education and academic opportunities.

Every canonical content item has one master record and may generate platform-native derivatives. A derivative inherits verified claims and provenance but has its own copy, media crop/format, accessibility text, length limits, CTA and publication state. A change to one branch must not silently overwrite another.

## 2. Canonical repository layout
- `content/social/platform-registry.json` — destination registry and live-readiness rules.
- `content/social/items/<content_id>.json` — canonical content and platform derivatives.
- `content/social/assets/` — owned or licensed visual assets and provenance sidecars.
- `state/social-publication-ledger.json` — per-destination idempotency and delivery status.
- `social/` — public operations dashboard.
- `scripts/social_content_validate.py` — schema, provenance and policy validation.
- `content/telegram/` and the Telegram workflow remain as a compatibility adapter until the general adapters are verified; do not delete or break legacy posts or ledger records.

## 3. Content lifecycle
`discovered → researched → drafted → validated → approved → queued → scheduled → published`.
Alternative terminal/holding states: `rejected`, `needs_review`, `blocked`, `failed`. Never equate a Git commit, queue entry or successful API request with a confirmed live publication. Confirm destination response and reconcile the ledger.

Each item needs a stable `content_id`, canonical site/brand, topic pillars, language, source list, claim summary, risk class, created/updated dates, and duplicate fingerprint. Each platform derivative needs destination ID, format, copy, asset references, accessibility text, planned schedule/timezone, approval status and result metadata.

## 4. Editorial and publication policy
Auto-publish only neutral, low-risk, fully verified research summaries, official public data/software releases, established educational explainers, factual site notices and official course/opportunity notices. Hold political/conflict-related, disputed/breaking, legal, medical, financial, personal, safety-critical, engineering acceptance/design decisions, sponsored/commercial, corrections/retractions and uncertain-rights content for explicit approval.

University-related news, PhD/fellowship/scholarship opportunities, academic vacancies and university course notices are restricted to universities in the United States, Australia and New Zealand. Exclude all other countries.

Do not fabricate facts, DOIs, standards, results, metrics, credentials, dates, eligibility, sources, image rights or permissions. Open primary sources; snippets alone are insufficient.

## 5. Media and intellectual property
Visuals are mandatory for image-first platforms and for any post designated image-backed. Prefer original diagrams, maps, charts and assets owned by the user. Otherwise require a verifiable license and exact attribution. Store asset URL/path, creator, source URL, license, attribution text, alt text, dimensions, format and usage restrictions. Never infer reuse rights from public availability. Use no personal photo unless the user specifically asks.

## 6. Platform-native rendering
- LinkedIn: professional context, concise insight, source link, document/carousel where suitable.
- Mastodon/Bluesky: concise conversational posts, community norms, link and alt text; respect server/network limits.
- Substack: long-form essay/newsletter, title, deck, sections, citations and suitable hero image.
- Instagram: image/carousel/reel-first, concise caption, readable on-image text and alt text.
- TikTok: short-form vertical video/storyboard, hook, captions/subtitles and safe audio rights.
- YouTube: title, description, thumbnail, chapters/tags where relevant; distinguish Shorts from long-form video.
- Telegram: concise channel-specific message/photo caption with destination-specific scope.
- GitHub Pages: canonical article, technical detail, references, structured metadata and links to derivatives.

Do not mechanically cross-post identical copy. Respect platform media requirements, character limits, aspect ratios, disclosure labels and AI-content declarations where required.

## 7. Connector and account safety
A platform is publishable only after a live read confirms exact account identity, connection, writable permission, channel state, media support, limits, quota/credits and timezone. A remembered connection is not proof of current permission. If an identity mismatch exists, do not publish. If no writable connector is available, retain a draft or export-ready package; do not claim automation is live.

Current integration design:
- GitHub Pages is the canonical content and hosting layer.
- Telegram uses the existing GitHub Actions adapter and permission preflight/idempotency ledger.
- Buffer and Metricool are candidate social schedulers; use only channels whose exact identity and write permission have been confirmed in the current run.
- Do not purchase credits, upgrade plans or bypass platform policies without explicit approval.

## 8. Automation and audit
Daily review scans the six registered GitHub sites and public primary sources, checks the central ledger, creates at most three high-value canonical items, then fans out only to relevant destination leaves. Each destination is independently gated. If one platform is blocked, other verified branches may proceed; do not let a blocked leaf stop unrelated destinations.

For every attempt, log content ID, platform/profile, derivative hash, media provenance, approval, connector, request/result IDs, timestamp, status and failure reason. Idempotency key = canonical content ID + destination profile + derivative version. Never retry ambiguous sends without reconciliation.

## 9. GitHub governance
Use GitHub repositories and GitHub Pages only for hosting. Respect branch protection. Queue-only social content PRs may be auto-merged only after required checks pass and only when their diff contains no code, workflow, configuration, policy or website changes. All other changes require the user's explicit approval. Keep the legacy Telegram route intact during migration.

## 10. Daily reporting
Report what was researched, canonical items created, platform variants prepared, assets and licenses checked, exact destinations confirmed, scheduled/published outcomes, GitHub commits/PRs/Actions/Pages status and blockers. Clearly distinguish drafted, queued, scheduled, published and deployed.
