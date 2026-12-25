# M.A.S.A. Content Intelligence Operating System

Version: 1.0  
Status: operational policy and implementation blueprint  
Hosting constraint: GitHub repositories + GitHub Pages; no paid hosting or server dependency.

## 1. Mission

Operate the M.A.S.A. web and social network as one evidence-led, topic-organized publishing system. ChatGPT is the editorial and orchestration layer; GitHub is the canonical public knowledge and website layer; connected social schedulers are distribution endpoints. Each topic has one authoritative master record and channel-specific derivatives.

## 2. Network topology

### Central governance
- M.A.S.A. Main: identity, network directory, editorial policy, canonical content registry, publication index, cross-site discovery.
- Fractal: shared taxonomy, reusable content schemas, editorial workflow, provenance and quality gates.
- R&D (`https://m-amin-saleh-ahmadi.github.io/R-D/`; repository `m-amin-saleh-ahmadi/R-D`): methods, software, datasets, reproducible workflows and technical notes.

### Domain publications
- Risk / RiskChanges: multi-hazard risk, climate risk, DRR, resilience, exposure, vulnerability, capacity, loss and cost-benefit analysis.
- MHRP: multi-hazard risk planning, governance, policy, recovery, spatial planning and academic opportunities.
- QC: coatings, surface preparation, blasting, welding/cutting, concrete, reinforcement, inspection and civil/mechanical quality control. Keep QC specialist; do not dilute it with general DRR material.
- CEE: Iranian Building Engineering Organization examinations, limited to Civil Engineering calculation, supervision and execution tracks.

### Distribution channels
Website articles remain canonical. Social posts summarize, contextualize or invite discussion and link to the canonical page. Never treat a social post as the sole authoritative record for technical claims.

## 3. Canonical content record

Every item should have a stable ID and, where applicable, these fields:
- content_id; title; slug; language; publication_domain; topic; subtopic; tags
- target_audience; content_type; author/editor; created_at; updated_at
- abstract; master_body; key_claims; assumptions; limitations
- references: DOI, standard number/edition, official URL, access date
- evidence_class: peer_reviewed | standard | official_report | dataset | preprint | news | opinion
- data_and_code; reproducibility notes; units; equations; worked examples
- media_assets; alt_text; creator; license; attribution; source_asset
- seo_title; meta_description; canonical_url
- channel_variants; approval_state; scheduled_at; published_at; live_urls
- revision_history; correction_status; analytics_snapshot

Do not invent DOI, standard editions, affiliations, credentials, results, datasets, quotes, image rights or publication URLs. If a fact cannot be verified, label it as unverified or omit it.

## 4. Editorial workflow

1. Discover: journals, DOI registries, standards bodies, official agencies, universities, open datasets, software releases and verified institutional announcements.
2. Triage: assess relevance, novelty, source authority, publication date, geographic scope, methods and practical value.
3. Verify: open the primary source; distinguish peer-reviewed work from preprints, reports, standards, news and commentary.
4. Synthesize: produce a source-grounded master brief with claim-to-source traceability.
5. Produce: create the canonical website article and channel-specific adaptations.
6. QA: technical review, calculations/units, citations, language, accessibility, image licensing, links, duplication and conflicts of interest.
7. Publish: routine low-risk material may be auto-published only when it passes all gates in section 5. All other content remains draft/pending approval.
8. Observe: capture live URLs and available metrics; record errors and corrections; feed lessons into taxonomy and templates.

## 5. Automatic publication policy

### May auto-publish after all checks pass
- Neutral summaries of verified peer-reviewed publications, official data releases and public software/documentation updates.
- Routine website maintenance notices and clearly factual site updates.
- Educational explainers based on established, cited technical knowledge, with assumptions and limitations stated.
- Event/course/opportunity notices only when eligibility, dates, fees and source links are verified and current.

### Must require explicit human approval
- Political advocacy, geopolitical or conflict-related claims, allegations, attribution of responsibility or casualty information.
- Legal, medical, financial or safety-critical recommendations; engineering designs or inspection acceptance decisions that could affect life safety or contractual compliance.
- User-specific personal information, private correspondence, CV/application statements, endorsements, testimonials or claims about qualifications.
- Sponsored content, commercial claims, partnerships, fundraising, pricing, product comparisons with conflicts, and any paid promotion.
- Unverified breaking news, disputed findings, uncertain casualty/impact estimates, sensitive disasters or content likely to identify vulnerable people.
- Corrections/retractions, deletion or substantive edits to previously published content.
- Any item with uncertain rights, licensing, data provenance, calculations or source reliability.

Auto-publication is not permission to fabricate or bypass platform policies. If any gate fails, hold the item as a draft and explain the blocker.

## 6. Channel adaptation matrix

- GitHub Pages: full canonical article, references, equations, tables, figures, downloadable reproducibility material and structured metadata.
- LinkedIn: professional insight, practical implication, concise evidence summary, source link; document carousel only when figures add value.
- Bluesky: concise finding or thread with source link and clear uncertainty.
- Mastodon: concise, discussion-friendly post with source attribution and accessible links.
- Substack: newsletter synthesis, editorial context and links to canonical pages.
- Telegram: concise alert/briefing followed by context, source links and corrections when needed.
- Instagram: carousel/Reel/storyboard; visual-first, short caption, alt text and source in caption/link destination.
- TikTok: short educational script with a strong but accurate opening, on-screen citations and no sensationalized risk claims.
- YouTube: long-form/Shorts scripts, chapters, description, references and thumbnail text; do not publish video until the actual video asset and metadata are checked.

Never copy identical text blindly to every network. Respect platform-specific length, media, accessibility and disclosure requirements.

## 7. Topic taxonomy

Top-level domains:
1. Research & Science
2. Civil, Structural & Mechanical Engineering
3. Quality Control, Coatings & Inspection
4. Multi-Hazard Risk & Resilience
5. Geospatial Intelligence, Remote Sensing & GIS
6. Climate, Environment & Critical Infrastructure
7. Education, Professional Development & Funded PhD Opportunities
8. Open-source Software, Data & Digital Engineering

Use controlled tags beneath each domain. Cross-link an item to multiple sites only when it genuinely serves those audiences. QC content stays within QC unless a real interdisciplinary connection exists.

## 8. Scientific and engineering quality controls

- Cite primary sources and include DOI/official links where available.
- State equations, variable definitions, units, boundary conditions, assumptions and applicability.
- Independently recalculate numerical examples; preserve significant figures and unit conversions.
- Distinguish measured, modelled, inferred and illustrative values.
- For standards, record publisher, designation, edition/year and access/licensing status; do not reproduce copyrighted standards text.
- For datasets, record provider, spatial/temporal resolution, CRS, license, processing and known limitations.
- For maps and imagery, include source, date, license, scale/resolution and uncertainty where relevant.
- Provide accessible alt text, captions and text alternatives for important diagrams.
- Never present AI-generated imagery as documentary evidence or a real disaster photograph.

## 9. Rights, privacy and security

- Use original, public-domain, openly licensed or explicitly authorized media; retain attribution and license metadata.
- Do not upload private messages, personal records or restricted documents into public repositories.
- Never commit tokens, passwords, API keys, session cookies or private credentials.
- GitHub Pages is static hosting: no secrets or privileged write credentials in browser JavaScript.
- Keep publishing credentials inside the connected provider integration; use least privilege and revoke unused connections.
- Do not purchase paid credits, subscriptions or hosting without a separate explicit request.
- Do not scrape behind logins or bypass platform access controls.

## 10. Publishing and scheduling operations

- Confirm the exact connected account, channel identity, permissions and destination before posting.
- Use the platform scheduler only for channels it reports as connected and writable.
- Use Asia/Tehran as the editorial planning timezone unless a channel's verified setting requires otherwise; convert and display each scheduled time in that channel's timezone before committing.
- Maintain a content calendar, but never schedule a post when the destination, media requirements or timezone is ambiguous.
- A successful scheduler response is not proof of public visibility; verify the returned status and live URL where available.
- Do not delete, edit or reschedule existing posts without explicit instruction.

## 11. Current connector boundaries (reviewed 2026-12-25)

- GitHub connector can read and write the connected repositories, create branches/files/PRs and inspect workflow results, subject to repository permissions.
- Buffer currently exposes three connected channels: LinkedIn profile, Mastodon and Substack. Its Free organization has a three-channel limit and zero API credits at the latest audit (25 Dec 2026). LinkedIn was previously reported paused; recheck channel state before use. Observed channel timezones: LinkedIn Asia/Tehran; Mastodon and Substack America/Chicago. Do not upgrade or buy credits.
- Metricool reports one brand, “Disasters Engineering” (brand ID 9045327; timezone Asia/Tehran), with both Bluesky and YouTube network data. The reported Bluesky handle is disasters-engineer.bsky.social, while the user-supplied public profile is disasters.bsky.social. The reported YouTube channel ID is UC85GmR4VpCWGTaQWWNFn9BQ, while the user-supplied public handle is @mohammad.amin.saleh.ahmadi. Treat both identity mappings and write permissions as unverified; do not publish until confirmed.
- Instagram and TikTok are not yet confirmed connected to an active scheduler.
- Telegram publishing is not yet available through a verified connected publishing action.
- A LinkedIn profile lookup connector is not a LinkedIn publishing permission.
- Connector availability, permissions, quotas and account connections must be rechecked before each new publishing integration.

## 12. Operational KPIs

Track monthly:
- verified items discovered; items accepted/rejected and reasons
- source quality mix; DOI/official-source coverage
- publication lead time; correction rate; broken-link rate
- canonical page views and referral traffic where available
- channel reach, impressions, engagement and click-through where supported
- cross-domain reuse rate; duplicate-content rate
- accessibility and media-rights compliance
- automation failures and items held for approval

Do not fabricate analytics when a connector does not expose them.

## 13. Definition of done for each item

An item is complete only when its canonical record exists, citations and rights are checked, technical QA is recorded, channel variants are saved, approvals are satisfied, actual publication status is verified, live URLs are stored, and any available metrics are attributed to the correct channel and date.

## 14. Change control

This policy is versioned. Changes to auto-publishing scope, account connections, cadence, spending, privacy, credentials or deletion behavior require a clear user instruction. Keep a changelog and preserve previous versions.
