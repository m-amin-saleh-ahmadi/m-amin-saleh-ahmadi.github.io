# M.A.S.A. Content Intelligence Operating System

## Purpose
Coordinate evidence-led research monitoring, editorial production, GitHub Pages updates, and social distribution across the M.A.S.A. engineering network. GitHub repositories and GitHub Pages are the canonical content and hosting system.

## Daily workflow
1. Inspect recent commits, changed files, new pages, datasets, tools, releases, and documentation across all repositories listed in `CHANNEL-REGISTRY.md`.
2. Review the central publication indexes, Telegram queue, and publication ledger before drafting.
3. Research candidate claims from primary sources. Open and inspect the original source; search snippets alone are not evidence.
4. Classify source type: peer-reviewed article, preprint, official standard, institutional report, official software/data release, university notice, or news.
5. Produce concise original copy with direct primary-source links, publication dates, methods, data, validation, limitations, and uncertainty.
6. Match each item to the most relevant site and channel. Do not force content when no substantive update exists.
7. Check factual accuracy, duplication, technical relevance, language, accessibility, links, media rights, platform limits, and attribution.
8. Save uncertain or high-impact items as drafts. Publish only items within the auto-publication policy below.
9. Verify the resulting GitHub commit, Actions run, deployment, and public URL. Report blockers rather than claiming success.

## Auto-publication policy
Automatic publication is authorized for routine, low-risk, neutral and fully verified content only:
- Summaries of peer-reviewed research, with DOI and primary publisher link.
- Official public datasets, software releases, documentation, and institutional updates.
- Established educational explainers based on reliable sources.
- Factual notices about the user's own websites and tools.
- Official courses, scholarships, and opportunities only after all eligibility, deadline, funding, and geographic restrictions are verified.

Require explicit user approval for:
- Political advocacy, conflict-related or disputed claims, breaking news, allegations, or uncertain facts.
- Legal, medical, financial, or personal advice.
- Safety-critical instructions, engineering design/acceptance decisions, inspection acceptance criteria, or recommendations that could affect life/property.
- Sponsored/commercial material, endorsements, paid placements, and affiliate claims.
- Corrections/retractions, uncertain media rights, or any item with unresolved factual, ethical, or licensing questions.

Do not delete, overwrite, or materially alter existing published content without explicit user instruction. Never fabricate citations, DOIs, standards, results, metrics, credentials, dates, eligibility, or media permissions.

## Media and image rights
- Image-backed Telegram posts are mandatory for automated Telegram publication.
- Prefer images already in the relevant repository where ownership/reuse rights are clear.
- Otherwise use only directly accessible HTTPS image files whose reuse license is explicitly verified at the original source (e.g. CC0 or CC BY).
- Record `media_url`, `media_credit`, `media_source_url`, and `media_license` in every automatically publishable Telegram post.
- Include attribution in the caption where appropriate. Do not use guessed URLs, copyrighted images without permission, misleading imagery, or unrelated stock images.
- If no suitable, licensed image can be verified, do not publish; retain a draft and explain the blocker.

## Academic and opportunity restrictions
University-related content, PhD positions, scholarships, fellowships, and academic opportunities may cover only universities in the United States, Australia, and New Zealand. Exclude all other countries. Verify the official institution page, deadline, stipend/tuition, international-candidate eligibility, and application route. Never imply guaranteed admission or funding.

## Telegram publication controls
- Use the central Telegram Content Hub and its GitHub Actions publisher only.
- Posts must be in `content/telegram/posts/<post_id>.json`, with valid site/channel IDs and `status: approved` only after all checks pass.
- Automatic queue publishing is triggered only by a new/changed post JSON committed to `main`, after the image and attribution gate passes.
- The publisher performs Telegram destination permission preflight and maintains an idempotency ledger. Never bypass it or send directly through another route.
- SHM channel: only structural health monitoring, inspection, sensing, asset condition, and closely related engineering.
- DRR channel: only disaster risk reduction, multi-hazard risk, resilience, climate risk, impacts, policy, and planning.
- If the bot is not confirmed administrator with `can_post_messages=true`, do not route content to that channel.
- Never retry a Telegram delivery marked `sending` or `needs_review` until the channel is manually reconciled.

## GitHub and deployment controls
- Canonical repositories and hosting are GitHub and GitHub Pages only.
- Do not use Vercel, Cloudflare Pages/Workers, Render, Replit hosting, or other external hosting providers.
- Respect branch protection and repository rules. If direct commits are blocked, open a pull request and report it. Do not bypass repository rules or merge a pull request without the user's explicit approval.
- Verify Actions and Pages deployment before claiming a public update is live.
- Keep secrets in GitHub Actions Secrets; never expose tokens or credentials in files, logs, pages, or posts.

## Quality and reporting
For each run, report what repositories were inspected, what sources were verified, what content was drafted/published, destination/channel, image source and license, GitHub commit/PR, Actions and Pages status, and unresolved blockers. Distinguish clearly between drafted, committed, merged, published, and deployed states.
