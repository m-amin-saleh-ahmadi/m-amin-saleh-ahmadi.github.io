# M.A.S.A. Fractal Content, Brand and Platform Registry

## Canonical repositories
| Site ID | Repository | Website | Editorial scope |
|---|---|---|---|
| `masa` | `m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io` | https://m-amin-saleh-ahmadi.github.io/ | Engineering intelligence, geospatial systems, resilience |
| `rd` | `m-amin-saleh-ahmadi/R-D` | https://m-amin-saleh-ahmadi.github.io/R-D/ | Academic research, research methods, natural disasters engineering |
| `risk` | `m-amin-saleh-ahmadi/Risk` | https://m-amin-saleh-ahmadi.github.io/Risk/ | Quantitative/probabilistic risk, multi-hazard decision support |
| `qc` | `m-amin-saleh-ahmadi/QC` | https://m-amin-saleh-ahmadi.github.io/QC/ | Coatings, blasting, corrosion, inspection, NDT and asset integrity |
| `cee` | `m-amin-saleh-ahmadi/CEE` | https://m-amin-saleh-ahmadi.github.io/CEE/ | Iranian civil engineering examination preparation |
| `mhrp` | `m-amin-saleh-ahmadi/MHRP` | https://m-amin-saleh-ahmadi.github.io/MHRP/ | Multi-hazard risk planning, global knowledge and impacts |

## Platform branches and account identities
The machine-readable registry is `content/social/platform-registry.json`. This table is an editorial routing summary, not proof of live connection or write access.

| Platform | User-supplied profile / destination | Primary scope | Activation rule |
|---|---|---|---|
| LinkedIn | User-owned LinkedIn profile/page | Professional engineering, research and career | Recheck exact connected identity and write access |
| Mastodon | User-owned Mastodon profile | Open-source, research and engineering community | Resolve exact server/profile and write access |
| Substack | User-owned publication | Long-form research and technical explainers | Recheck publication identity and write access |
| Bluesky | `disasters.bsky.social` | Research, open-source GIS and engineering | A previously observed connected handle differed; explicit identity reconciliation required |
| Instagram | `Disasters.engineering`; `M.a.s.a.QC` | Visual explainers, diagrams, maps and QC visuals | Connection and write access unverified; verify before use |
| TikTok | `Disasters_Engineering` | Short educational videos | Connection and write access unverified; verify before use |
| YouTube | `@mohammad.amin.saleh.ahmadi` | Technical videos and tutorials | Previously observed connected channel ID must be reconciled to this handle |
| Telegram | `@rehabillation` (SHM); `@disaster_engineering` (DRR) | Channel-specific engineering / DRR updates | Live bot permission preflight required |
| GitHub Pages | Main and specialist sites above | Canonical articles, tools and documentation | GitHub branch rules and Pages deployment checks |

## Content routing
- M.A.S.A.: cross-domain engineering intelligence, geospatial tools and platform announcements.
- R-D: methods, peer-reviewed research, hydrology/flood modelling and eligible research opportunities.
- Risk: probabilistic risk, multi-hazard assessment, uncertainty and decision support.
- QC: protective coatings, abrasive blasting, corrosion, NDT, inspection, standards and asset integrity.
- CEE: Iranian civil engineering exam material; social distribution only when broadly relevant.
- MHRP: multi-hazard planning, compound/cascading hazards, impacts and resilience.
- SHM Telegram leaf: structural monitoring, inspection, sensing and asset condition.
- DRR Telegram leaf: disaster risk reduction, multi-hazard risk, resilience, climate risk, impacts, policy and planning.

## Geographic restriction
All university-related news, PhD/fellowship/scholarship opportunities, academic vacancies and university course notices are limited to universities in the United States, Australia and New Zealand. Exclude all other countries.

## Canonical content and media rules
Use `content/social/items/<content_id>.json` as the platform-neutral content record and create platform-native derivatives. Every image asset needs HTTPS URL or repository path, creator, source URL, explicit license and alt text. Visual platforms require media before approval. Never infer a license from public availability; no personal photo unless requested.

## Compatibility
The previous `content/telegram/` queue, Telegram publisher workflow and ledger remain active as a legacy Telegram adapter during migration. The canonical dashboard is https://m-amin-saleh-ahmadi.github.io/social/ . The former /telegram/ dashboard remains as a compatibility redirect.
