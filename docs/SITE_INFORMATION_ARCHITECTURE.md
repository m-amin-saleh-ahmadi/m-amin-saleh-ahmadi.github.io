# M.A.S.A. Website — Information Architecture & Domain Operations

**Canonical Pages origin:** `https://m-amin-saleh-ahmadi.github.io`  
**Repository:** `m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io`  
**Publishing boundary:** GitHub Pages. This document does not authorize changes to external DNS, Cloudflare, Render, Vercel, servers or other hosting.

## 1. Top-level content taxonomy

| Domain | Canonical route | Content responsibility |
|---|---|---|
| Main research workspace | `/` | Main entry point, profile/research context, GIS, risk studio, study workflow |
| Integrated risk-to-action platform | `/platform/` | Systems engineering lifecycle, requirements, evidence gates, data-to-decision architecture |
| Methods and technical standards | `/platform/methodology.html`, `/platform/scientific-methods.html` | Equations, assumptions, workflow diagrams, references, data catalogues |
| Geospatial and AI | `/platform/geospatial-ai-hub.html` | GIS, remote sensing, geospatial AI and data workflows |
| Digital twin | `/platform/digital-twin.html` | 3D representation and digital-twin concepts |
| Structural engineering | `/platform/structural-design.html` | Performance-based multi-hazard structural design |
| Risk and resilience engine | `/riskchanges/engineering-risk-resilience.html` | Spatial exposure, probabilistic loss, AAL, uncertainty and resilience |
| Decision support | Main Risk Studio + platform decision sections | MCDA/MCDM, multi-objective trade-offs, CBA, portfolio selection |
| Collaboration and delivery | `/platform/sharepoint-workflow.html`, `/platform/learning-path.html` | SharePoint information architecture, workflow specification and training |
| Operations and API reference | `/platform/operations.html` | API operations UI; external service dependency must be disclosed |
| Legacy/reference implementation | `/platform/van-westen-integrated-risk-studio.html` | Reference/accordion modules; label as reference to avoid competing with the canonical workflow |
| Engineering documentation | `/docs/` | System boundaries, data contracts, calculation methods, validation and deployment notes |

## 2. Recommended navigation hierarchy

1. **Start / Study setup** — study charter, AOI, scope, time horizon and data provenance.
2. **Data & GIS** — data catalogue, CRS/units, QA, map layers, exposure and site investigations.
3. **Hazards & scenarios** — hazard taxonomy, intensity measures, event frequencies, compound and cascading scenarios.
4. **Risk analytics** — exposure, vulnerability/fragility, consequences, AAL, loss exceedance and uncertainty.
5. **Resilience & foresight** — capacity, service dependencies, recovery, climate and socioeconomic pathways.
6. **Engineering assessment** — structural performance, site suitability and infrastructure criticality.
7. **Decision & economics** — MCDA/MCDM, Pareto analysis, CBA, NPV/BCR and residual risk.
8. **Implementation & monitoring** — work packages, schedule, owners, KPIs and adaptive triggers.
9. **Methods, evidence & validation** — formulas, units, citations, tests, calibration and limitations.
10. **Platform / API / collaboration** — operational interfaces, data contracts and SharePoint specifications.

## 3. Canonical source-of-truth rules

- Main study navigation should point to one canonical module per task. Older or duplicate implementations should be labelled **Reference / Legacy** and should not compete with the active workflow.
- Keep calculation definitions in the method register and link the UI calculator to that register.
- Keep data contracts and model adapters separate from scientific-method descriptions.
- Every model result should carry study ID, source dataset IDs, CRS, units, time window, model/version, parameter set, random seed where relevant, uncertainty and validation status.
- Distinguish `SPECIFIED`, `IMPLEMENTED`, `CONNECTED`, `INTEGRATION_TESTED` and `VALIDATED_FOR_USE`; do not use one generic “live/ready” status.
- Distinguish locally executed browser calculations from remote API operations and from external scientific software that is only documented.

## 4. Domain, SEO and crawler checklist

- `robots.txt` points crawlers to the XML sitemap.
- `sitemap.xml` lists only verified public HTML routes on the GitHub Pages origin.
- Use a consistent canonical origin and absolute internal links where required by crawler-facing metadata.
- Each public HTML page should have a unique title, meta description, canonical URL, Open Graph title/description/URL and a meaningful language declaration.
- Add structured data only where it accurately describes the page owner and content; do not add ratings, reviews, publications or credentials that cannot be substantiated.
- Check mobile navigation, keyboard focus, heading order, descriptive link text, image alternative text and contrast.
- Review third-party script/style dependencies, pin versions (avoid `@latest`), and document the effect of CDN failure.
- Do not expose credentials, tokens, private personal data or database keys in public HTML, JavaScript, JSON or Git history.
- Do not claim a custom domain is configured until a repository `CNAME` file and the external DNS/HTTPS configuration are independently verified.

## 5. Important findings from the repository review

- The main page contains several analytical domains and a Risk Studio, while the platform has a separate full systems-engineering workspace. Navigation should distinguish the main research landing page from the detailed platform workspace.
- The repository includes an automated static site audit at `scripts/site-audit.js`; its configured HTML roots are `index.html`, `platform/`, `riskchanges/`, `QC/` and `sharepoint/templates/`. Keep this list aligned with any new public HTML area.
- The platform operations page explicitly calls an external Render API and describes a separate persistent registry. GitHub Pages itself is static hosting; do not represent those services as GitHub-hosted or guaranteed available.
- The workflow file includes syntax and contract checks for Cloudflare Worker and raster-service sources. This is repository CI validation, not proof that those services are deployed or connected.
- The main-page CSS contains broad `display:none!important` rules for a number of section IDs. Before changing those rules, map the active navigation and JavaScript-controlled visibility states; removing them blindly could expose duplicate or legacy sections.
- The shared study data bus is browser-local (IndexedDB + localStorage) and is scoped to the same browser profile and origin. It is not cross-device synchronization or a server-side database.

## 6. Scope and verification

This information architecture is a repository-grounded taxonomy, not a claim that every page has already been visually or manually tested. Before declaring a site-wide release complete, run `node scripts/site-audit.js`, all JS syntax checks and unit/contract tests, inspect every HTML route at desktop and mobile widths, verify all local links and anchors, and test key workflows with representative datasets.

External DNS, registrar, nameserver, certificate and hosting-provider settings are outside this GitHub-only change set.
