# M.A.S.A. Federated Apify Intelligence

## Topology
- **Collector:** the main GitHub Pages repository runs Apify Actors from GitHub Actions every 12 hours.
- **Secret boundary:** `APIFY_TOKEN` exists only as a GitHub Actions repository secret. Never put it in a static page, JavaScript, JSON, or Git history.
- **Review gate:** ingestion produces `apify/data/latest.json` on a dedicated automation branch and opens/updates a pull request. A human reviews provenance, licensing, relevance and privacy before publication.
- **Distribution:** the published JSON feed is served from the main GitHub Pages origin. Specialist sites consume it read-only; they do not call Apify directly.
- **Dashboard:** `/apify/` is the central monitoring surface.

## Federated consumers
| Site | Feed scope |
|---|---|
| Main portal | All approved public intelligence |
| QC | Coatings, corrosion, blasting, inspection, thickness, tanks and steel |
| CEE | Civil/structural engineering, construction, codes and exam material |
| R&D | Scientific research, hazards, geospatial intelligence and funded academic opportunities |
| Risk | Hazard, exposure, vulnerability, climate and resilience |
| MHRP | Multi-hazard risk, disaster, early warning and recovery |

## Publication contract
- Only explicitly allowlisted scalar metadata is published.
- Raw datasets, profile scraping and personal data are not published.
- Social/professional-profile Actors remain disabled pending privacy, platform-terms and legal review.
- Actor inputs must be copied from the exact Apify Store input schema; empty or guessed inputs are not run.
- Per-run charge and item limits are enforced by the collector.
- Academic opportunities must be filtered to the United States, Australia and New Zealand before publication.

## Activation checklist
1. Add repository secret `APIFY_TOKEN`.
2. Configure Actions workflow permissions to allow the workflow to create pull requests (and retain least-privilege `contents:write` and `pull-requests:write` in the workflow).
3. Review exact Actor input schemas and set only approved Actor entries to enabled.
4. Trigger **Apify Intelligence Harvester** manually.
5. Review the generated feed pull request, then merge.
6. Confirm the GitHub Pages feed URL and specialist widgets.

The consumer widget intentionally shows an empty-state message until approved records are published. It never invents or fabricates feed items.
