# M.A.S.A. Network Integration Architecture

**Status:** canonical architecture specification  
**Updated:** 2026-12-26  
**Hosting constraint:** GitHub Pages only  
**Canonical control repository:** `m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io`

## 1. System objective

Operate the M.A.S.A. portfolio as one federated engineering-intelligence network, not as six unrelated websites. Every specialist site keeps its own technical scope and deployment, while a common navigation, registry, editorial model and governance layer provide reciprocal references and coordinated updates.

## 2. Network topology

```text
                         M.A.S.A. ROOT PORTAL
                  directory · governance · shared assets
                                |
             +------------------+-------------------+
             |                  |                   |
          RESEARCH           DECISION             APPLIED
             |                  |                   |
            R-D  <----------> Risk <-------------> QC
             |                  |                   |
             +---------------- MHRP ---------------+
                                |
                               CEE

  Fractal systems engineering = cross-domain integration layer
  Social Hub = canonical editorial intake + evidence + content records
  Control Center = operational view + draft preparation + readiness
  Network Map = public site directory + reciprocal reference graph
  Research Digest = dated research/software/hardware/opportunity stream
  GitHub Actions = validation, scheduled refresh and GitHub Pages deployment
```

The diagram expresses knowledge relationships, not a requirement to merge specialist codebases.

## 3. Canonical responsibilities

| Node | Canonical responsibility | Receives from | Refers to |
|---|---|---|---|
| M.A.S.A. root | Network entry, governance, shared assets, geospatial/data APIs | All specialist sites | All sites, hubs and public channels |
| R-D | Scientific methods, hydrology, EO/GIS, computational research | MHRP, Risk, QC, CEE research questions | Risk, MHRP, QC, main |
| Risk | Probabilistic risk, uncertainty, exposure, cascading dependencies, CBA | R-D models, MHRP hazard/impact data, QC/CEE asset evidence | R-D, MHRP, QC, CEE |
| MHRP | Multi-hazard knowledge, impacts, resilience, early warning, opportunities | R-D science, Risk analysis, authoritative feeds | R-D, Risk, QC, CEE |
| QC | Coatings, corrosion, blasting, NDT, inspection and asset integrity | R-D materials research, Risk asset priorities, CEE fundamentals | Risk, R-D, CEE, MHRP |
| CEE | Iranian civil engineering calculations, supervision and execution exams | R-D methods, QC materials/inspection, Risk structural context | QC, Risk, R-D, MHRP |
| Fractal | Systems decomposition, integration, WBS and cross-domain planning | All nodes | All nodes |

## 4. Reciprocal navigation contract

Every site must expose:
1. A link to the M.A.S.A. root portal.
2. A link to the Network Map.
3. A link to the Social Intelligence Hub and Unified Control Center.
4. A consistent directory of all six specialist sites plus Fractal.
5. Contextual links to technically related sites, with a short explanation of why the link matters.
6. A source/repository link where appropriate.

The main repository provides the shared shell at `assets/js/masa-global-footer.js` and `assets/css/masa-network-shell.css`. R-D, Risk, QC and CEE already include the shared shell. MHRP uses a native Next.js header/footer in `app/layout.js`; it must implement the same navigation contract there. The Fractal directory is a subdirectory of the root repository, not a separate repository.

## 5. Canonical content and publication flow

```text
Official source / paper / standard / opportunity / software release
                         |
                  Evidence validation
                         |
              Canonical content record
             content/social/items/<id>.json
                         |
              Topic + site routing rules
                         |
       +---------+-------+--------+---------+
       |         |       |        |         |
      M.A.S.A.   R-D    Risk     MHRP      QC / CEE
                         |
              Platform-native derivatives
                         |
             Human review + approval gate
                         |
          Live identity / permission / quota check
                         |
          Authorized Buffer / Metricool / Telegram
                         |
             Delivery ledger + audit snapshot
```

A single source record may route to several sites, but each site derivative must add domain-specific analysis rather than duplicate the same article. Every derivative retains a link to the canonical source and relevant related-site references.

## 6. Topic routing rules

- Geospatial software, GIS/EO, data engineering and common APIs → M.A.S.A.; scientific method details → R-D.
- Flood, hydrology, remote sensing, machine learning and model validation → R-D; multi-hazard policy and impact framing → MHRP; probabilistic loss/uncertainty → Risk.
- Hazard, exposure, vulnerability, resilience, early warning and compound events → MHRP, with technical methods in R-D and quantitative risk in Risk.
- Coatings, surface preparation, corrosion, lining, NDT, inspection and QC calculations → QC; infrastructure prioritisation may cross-link Risk.
- Iranian civil engineering exam topics, regulations, design, supervision and execution → CEE; materials/testing may cross-link QC; structural risk may cross-link Risk.
- Systems thinking, architecture, planning and cross-domain workflows → Fractal and root portal.
- Research opportunities → MHRP / Social Hub; publish only opportunities at universities in the USA, Australia and New Zealand, and clearly state international eligibility/funding uncertainty.

## 7. Data contracts and governance

- Registry: `network/registry.json` is the canonical public directory of sites, destinations, scopes and routing rules.
- Social content: `content/social/items/<content_id>.json` is the canonical content record.
- Platform registry: `content/social/platform-registry.json` is a readiness snapshot, not proof of permission and never a credential store.
- Publication ledger: `state/social-publication-ledger.json` records authorized delivery outcomes and idempotency.
- Dated intelligence: `content/social/intelligence/YYYY-MM-DD.json` stores dated research and opportunity data.
- Every record carries provenance, dates, content class, limitations, destinations and cross-references.
- Never store access tokens, passwords, private messages or personal account data in public files.
- Browser-local drafts are convenience copies only; canonical records belong in the reviewed GitHub content workflow.
- Do not automatically publish just because content passed structural validation.

## 8. Hosting and deployment

All public site builds and hosting remain on GitHub Pages. Do not switch to Cloudflare Pages, Vercel, Render or external servers. Cross-site shared assets are served from the root GitHub Pages domain. Changes to the root shared shell are coordinated through the existing PR workflow and only become public after merge and successful Pages deployment.

## 9. Operational sequence

1. Discover and verify primary-source material.
2. Create or update one canonical content record.
3. Run schema, provenance, duplication, rights and destination validation.
4. Route to one or more specialist sites using the registry.
5. Add contextual reciprocal links and canonical source references.
6. Prepare platform-native variants and media/alt text.
7. Recheck account identity, permissions, queue state, quotas and destination constraints.
8. Obtain approval before any live social delivery.
9. Record the resulting URL/status in the publication ledger.
10. Refresh the Network Map, Control Center and dated intelligence index from verified repository data.
11. Run GitHub Actions tests and GitHub Pages deployment checks.

## 10. Current implementation baseline

- The six public site repositories exist: main, R-D, Risk, MHRP, QC and CEE.
- Shared network navigation/footer assets already exist in the root repository; R-D, Risk, QC and CEE load the shared footer script. MHRP uses its own React/Next.js footer.
- Social Hub, control center and intelligence digest are being maintained on branch `feat/fractal-social-network-v2` under PR #35.
- PR #35 is open and unmerged at the time of this specification. Root-repository updates on that branch are not yet public.
- Social platform states are subject to live preflight; connected does not mean write-ready.


## Automated research intelligence harvesting

The root portal hosts the searchable research intelligence interface at `intelligence/`. The `research-intelligence-harvester.yml` GitHub Actions workflow runs every 12 hours (UTC) and refreshes `intelligence/data/latest.json` using public OpenAlex, Crossref, arXiv and Google News RSS discovery endpoints. The browser interface provides local search/filtering and direct links to OpenAlex, Crossref, arXiv, Google Scholar and selected job portals. Scholarly metadata is labelled separately from unverified news, opportunity and career leads. Funding, international eligibility, tuition, deadlines and vacancy status must be verified on the original official page. Academic opportunity leads are limited to USA, Australia and New Zealand. The harvester updates the GitHub Pages data feed only; it does not publish to social accounts. Scheduled execution becomes active on the default branch after PR #35 is merged; it does not merge that PR itself.
