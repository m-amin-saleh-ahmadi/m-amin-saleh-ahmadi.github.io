# M.A.S.A. Content and Channel Registry

## Canonical repositories
| Site ID | Repository | Website | Editorial scope |
|---|---|---|---|
| `masa` | `m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io` | https://m-amin-saleh-ahmadi.github.io/ | Engineering intelligence, geospatial systems, resilience, cross-domain research |
| `rd` | `m-amin-saleh-ahmadi/R-D` | https://m-amin-saleh-ahmadi.github.io/R-D/ | Academic research, research methods, natural disasters engineering |
| `risk` | `m-amin-saleh-ahmadi/Risk` | https://m-amin-saleh-ahmadi.github.io/Risk/ | Quantitative and probabilistic risk, multi-hazard risk reduction, decision support |
| `qc` | `m-amin-saleh-ahmadi/QC` | https://m-amin-saleh-ahmadi.github.io/QC/ | Coatings, blasting, corrosion, inspection, NDT, quality control and asset integrity |
| `cee` | `m-amin-saleh-ahmadi/CEE` | https://m-amin-saleh-ahmadi.github.io/CEE/ | Iranian civil engineering examination preparation |
| `mhrp` | `m-amin-saleh-ahmadi/MHRP` | https://m-amin-saleh-ahmadi.github.io/MHRP/ | Multi-hazard risk planning, global knowledge, impacts and resilience |

## Telegram destinations
| Channel ID | Telegram | Allowed scope | Readiness condition |
|---|---|---|---|
| `shm` | https://t.me/rehabillation | Structural health monitoring, inspection, sensing, asset condition and closely related engineering | Bot must be creator or administrator with `can_post_messages=true` |
| `drr` | https://t.me/disaster_engineering | Disaster risk reduction, multi-hazard risk, resilience, climate risk, impacts, policy and planning | Bot must be creator or administrator with `can_post_messages=true` |

Do not publish to a channel unless the publisher's live permission preflight succeeds. The DRR destination has previously lacked confirmed posting permission; treat it as blocked until a fresh preflight succeeds. Do not infer permission from prior access to the channel.

## Content routing
- `masa`: cross-domain engineering intelligence, geospatial tools, platform announcements and major network updates.
- `rd`: methods, peer-reviewed research, hydrology/flood modelling, research design and eligible PhD opportunities.
- `risk`: probabilistic risk, multi-hazard assessment, decision support, uncertainty and risk analytics.
- `qc`: protective coatings, abrasive blasting, corrosion, NDT, inspection, standards and asset integrity.
- `cee`: Iranian civil engineering examination questions, explanations and study resources. Avoid Telegram distribution unless a clear broader engineering relevance exists.
- `mhrp`: multi-hazard risk planning, compound/cascading hazards, impacts, resilience and global frameworks.

## Geographic restriction for academic content
All university-related news, PhD/fellowship/scholarship opportunities, academic vacancies, and university course notices must be limited to universities in:
- United States
- Australia
- New Zealand

Exclude universities and opportunities in all other countries. Verify the institution and opportunity on an official university page before publication.

## Image-backed Telegram post schema
Every automatically publishable Telegram post must include:
- `post_id`: unique safe identifier.
- `site`: one of `masa`, `rd`, `risk`, `qc`, `cee`, `mhrp`.
- `status`: `approved` only after editorial and rights checks.
- `channels`: one or more valid channel IDs from this registry.
- `content_format`: `plain` or `html`.
- `message`: concise, accurate caption/message with primary-source links.
- `media_url`: directly accessible HTTPS image URL.
- `media_credit`: exact creator/rights-holder attribution.
- `media_source_url`: HTTPS source page establishing the image provenance.
- `media_license`: exact reuse license and any required conditions.

No image or incomplete rights metadata means no automatic publication. Prefer original/repository-owned visuals or explicitly reusable CC0/CC BY media. Do not infer a license from an image being publicly viewable.

## Publishing endpoint
Central dashboard: https://m-amin-saleh-ahmadi.github.io/telegram/

Queue: https://github.com/m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io/tree/main/content/telegram/posts

Publisher workflow: https://github.com/m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io/actions/workflows/telegram-queue-publish.yml

Publication ledger: `state/telegram-published.json`
