# Fractal Social Platform Adapters and Operations

## Adapter contract
Each adapter implements the same lifecycle while preserving platform-specific behavior:
1. Read exact destination identity and live connection state.
2. Confirm write scope, queue state, limits, media requirements, timezone and quota.
3. Render a platform-native derivative from the canonical content item.
4. Validate facts, links, rights, attribution, alt text and duplicate fingerprint.
5. Require approval when editorial policy or platform workflow requires it.
6. Write only through the authorized connector or existing GitHub Actions adapter.
7. Reconcile destination response and publication ledger; uncertain delivery becomes `needs_review`, never blind retry.

## Platform behavior
| Platform | Adapter | Native format | Key gate |
|---|---|---|---|
| LinkedIn | Buffer when writable | Professional insight, article/document/carousel | Exact profile, queue active, credits/quota |
| Mastodon | Buffer when writable | Concise conversational post, source link, alt text | Exact server/profile, credits and server limits |
| Substack | Buffer or approved native workflow | Long-form essay/newsletter, title, deck, citations | Publication identity and writable scope |
| Bluesky | Metricool or approved connector | Short thread, source links, alt text | Exact handle must match user-approved identity |
| Instagram | Approved connector | Image/carousel/Reel with caption and alt text | Account connection, media type and rights |
| TikTok | Approved connector | Vertical video/storyboard, captions/subtitles | Account connection, media/audio rights |
| YouTube | Metricool or approved connector | Tutorial/video, title, description, thumbnail | Channel ID must match user-approved handle |
| Telegram | GitHub Actions adapter | Channel-specific image-backed post | Live bot administrator and `can_post_messages` preflight |
| GitHub Pages | GitHub Actions / repository workflow | Canonical article, tools, structured data and references | Branch protection, CI and successful Pages deployment |

## Current connector constraints
- Buffer live read (26 Dec 2026): three channels connected: Mastodon and Substack queues active; LinkedIn queue paused. API credits balance zero. Do not schedule/publish through Buffer until balance and channel readiness are sufficient. Do not buy credits or upgrade.
- Metricool brand 9045327: observed Bluesky identity `disasters-engineer.bsky.social` does not match supplied `disasters.bsky.social`. Observed YouTube channel ID `UC85GmR4VpCWGTaQWWNFn9BQ` is not yet reconciled with supplied `@mohammad.amin.saleh.ahmadi`. Do not write to either until confirmed.
- Instagram and TikTok connections are not verified.
- Telegram requires live permission preflight. Existing SHM/DRR publisher workflows and ledgers remain compatibility adapters; do not bypass them.
- GitHub Pages is the only website hosting destination.

## Brand routing
- Disasters Engineering: Main, R-D, Risk and MHRP. Route DRR, research, geospatial, hydrology, resilience and SHM to relevant channels.
- M.A.S.A. QC: QC. Route coatings, blasting, corrosion, inspection, NDT and asset integrity to the QC brand profile and appropriate professional channels.
- CEE Engineering Education: CEE. Route Iranian civil engineering exam learning and worked explanations to suitable educational channels.
- Never cross-post unrelated content simply to fill a schedule.

## Media and provenance
For each asset store the source URL/path, creator, license, attribution, alt text, format and intended platform. Prefer original owned maps, diagrams, plots and technical visuals. Do not use a paper figure or photograph unless the exact license permits redistribution. No personal photo unless specifically requested. Telegram posts must include an image and full media provenance under the existing Telegram policy.

## Editorial approval
Auto-publish only low-risk, fully verified research summaries, official public data/software releases, established educational explainers, factual site notices and official course/opportunity notices. Hold safety-critical engineering decisions, political/conflict-related, legal, medical, financial, personal, sponsored, disputed, corrections/retractions and uncertain-rights content for explicit user approval.

## Status and audit
Track researched, drafted, validated, approved, queued, scheduled, published, blocked, failed and needs_review independently. A connected account is not necessarily writable. A scheduled post is not a published post. Never claim publication without destination evidence and ledger reconciliation.
