# M.A.S.A. Fractal Cross-Reference Architecture

## Purpose
This registry defines curated, reciprocal discovery links among the M.A.S.A. GitHub Pages sites. It is a navigation and knowledge-integration graph; it does **not** make one site's statements authoritative for another, and it does not replace citations to peer-reviewed papers, official datasets, legislation, codes or standards.

## Specialist nodes
| Node | Website | Primary scope |
|---|---|---|
| Main | [M.A.S.A. Portal](https://m-amin-saleh-ahmadi.github.io/) | Central directory and engineering intelligence |
| R&D | [R&D](https://m-amin-saleh-ahmadi.github.io/R-D/) | Research methods, hazard science, GIS/EO and computational modelling |
| Risk | [Risk](https://m-amin-saleh-ahmadi.github.io/Risk/) | Probabilistic risk, uncertainty, cascading systems and decision support |
| MHRP | [MHRP](https://m-amin-saleh-ahmadi.github.io/MHRP/) | Multi-hazard risk planning and resilience |
| QC | [QC](https://m-amin-saleh-ahmadi.github.io/QC/) | Coatings, blasting, inspection and industrial asset integrity |
| CEE | [CEE](https://m-amin-saleh-ahmadi.github.io/CEE/) | Civil engineering examination learning |
| Fractal | [Fractal](https://m-amin-saleh-ahmadi.github.io/Fractal/) | Recursive systems engineering and interdisciplinary planning |

## Reciprocal relationship rules
- R&D ↔ Risk: methods, process models, uncertainty and risk analytics.
- R&D ↔ MHRP: hazard science, geospatial evidence and multi-hazard planning.
- Risk ↔ MHRP: probabilistic risk evidence and risk-informed resilience decisions.
- QC ↔ Risk/MHRP: condition, deterioration and inspection evidence inform asset-risk and resilience priorities.
- QC ↔ CEE: materials, construction, testing and quality assurance.
- CEE ↔ Risk/MHRP: civil infrastructure performance and resilience.
- Fractal ↔ all specialist sites: decomposition, integration and traceable work planning.
- Main ↔ all sites: central discovery and navigation.

## Implementation
- Static sites that load `assets/js/masa-global-footer.js` receive context-aware related-pathway links based on the current GitHub Pages path.
- MHRP has a matching React/Next layout footer implementation in `app/layout.js`.
- The machine-readable graph is `data/network-reference-graph.json`.
- All site-to-site links use canonical GitHub Pages URLs; repository links remain available in the global fractal directory.

## Citation and evidence policy
1. Cite the original paper, official dataset, code repository, standard or regulation next to the claim that depends on it.
2. Use cross-site links only to guide readers to complementary methods, tools or applied workflows.
3. Identify version, date, spatial/temporal coverage, licence and limitations for data and software where relevant.
4. Do not treat a calculator, screening index, conceptual workflow or unvalidated model as an operationally approved engineering decision.
5. Where two sites use the same method, cross-link to a canonical explanation and avoid duplicating inconsistent formulas.

## Verification boundary
This pull request adds the contextual navigation layer and its registry. It does not merge any existing pull request, alter technical calculation engines, or claim that every external link has passed a live HTTP check. After merge and GitHub Pages deployment, run the link-check workflow and review rendered pages on desktop and mobile.
