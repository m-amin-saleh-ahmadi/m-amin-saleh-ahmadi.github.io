# Research Intelligence Harvester

GitHub Actions refreshes this static intelligence feed every 12 hours (UTC).

## Sources
- OpenAlex Works API and Crossref REST API for scholarly metadata.
- arXiv Atom API for preprints.
- Google News RSS as a discovery index for news, funded doctoral opportunities and professional roles.
- Direct search links in the browser UI to scholarly indexes and job portals.

## Verification and limits
- News, opportunity and career records are discovery leads, not verified claims.
- Verify the original publisher, university or employer page before citing or applying.
- Confirm international eligibility, stipend, tuition, deadline and vacancy status.
- Academic opportunities are scoped to the United States, Australia and New Zealand.
- Uses public endpoints and no paid API key. Source outages or rate limits are logged.
- When the JSON feed changes, the workflow explicitly dispatches the repository's GitHub Pages deployment workflow; it does not publish to social accounts.
- The scheduled workflow runs from the default branch after PR merge. It never merges a PR.
