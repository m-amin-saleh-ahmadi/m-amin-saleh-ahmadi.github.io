# M.A.S.A. Fractal Route Coverage & Federation Map

**Snapshot:** 2026-12-29  
**Canonical root:** https://m-amin-saleh-ahmadi.github.io/  
**Canonical route source:** `data/domain-navigation.json`  
**Ownership tree:** `data/network-tree.json`  
**Flow mirror:** `data/fractal-flow-model.json`

## Coverage result

The canonical navigation registry contains **159 page/application routes** across seven navigation scopes: the main portal, R&D, Risk, QC, CEE, MHRP and SDE. Every route is represented exactly once as a page/route leaf under its owning recursive branch. The ownership tree contains **378 nodes** and its branching edges are mirrored exactly by the flow model. The flow model contains **407 typed nodes**.

Five SDE entries that point to shared root-level services are classified as references, not duplicate SDE pages. The SDE scientific learning profile is classified as a data artifact, not a browser route. Fractal workspace pages remain owned by their corresponding main-portal domain sections while the workspace retains its own systems-method scope node.

## Fractal decomposition

- **Root:** canonical identity, registry, discovery, governance and orchestration.
- **Trunk:** identity, interoperability contracts, bounded orchestration, governance/security, shared UX, quality/observability and lifecycle control.
- **Branches:** research and systems science; applied engineering and professional learning; shared knowledge/data; automation/repository infrastructure; identity/social channels; verified outputs; core portal services.
- **Sub-branches:** domain sections and capability groupings.
- **Leaves:** every registered static page and application route, including the SDE and Fractal workspaces hosted within the root repository.
- **Lateral mesh:** typed discovery and reviewed hand-offs remain separate from the ownership tree.

## Canonical route identity

Each route is identified by `(site_id, path)`, and carries:
- canonical public URL assembled from the owning site's base path;
- exact owning GitHub repository;
- repository-relative source path;
- stable tree node ID;
- parent section ID.

The SDE workspace is hosted under `/SDE/` in the root repository. It is not a separate GitHub repository or deployment. The Fractal workspace is hosted under `/Fractal/` in the same root repository. The public specialist destinations remain independently deployed: R&D, Risk, MHRP, QC and CEE.

## Automated acceptance gates

`scripts/validate_fractal_federation.py` checks:
1. every navigation route appears exactly once in the ownership tree;
2. no unregistered route leaf is present;
3. canonical URL, repository ownership and source path match the route registry;
4. every tree node exists in the flow model;
5. the flow-model branching edges exactly equal the ownership-tree edges;
6. stable IDs, single-parent topology and acyclic reachability remain valid.

These checks validate registry integrity and software structure. They do not establish that a remote page is reachable, that a calculator is numerically validated, or that a professional engineering result is approved.

## Operating boundary

All public sites remain independently deployable and usable. The root tree is a discovery and governance model, not a shared database or authenticated cross-site write channel. Cross-site data transfer requires an explicit, versioned, permissioned adapter with provenance and tests. No secrets, private project records, paid infrastructure or social publishing are introduced by this federation map.
