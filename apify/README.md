# Apify → M.A.S.A. GitHub Pages

This integration uses the Apify REST API from GitHub Actions. It does not require ChatGPT Custom MCP or a paid ChatGPT plan.

## Data flow

Apify Actors → GitHub Actions (every 12 hours) → allowlisted metadata JSON → review pull request → merge → GitHub Pages.

The integration is **off by default**. No Actor runs and no Apify credits are spent until a token is added and at least one Actor is explicitly enabled with a valid input.

## One-time setup

1. Create an Apify API token at https://console.apify.com/settings/integrations.
2. In this GitHub repository, open Settings → Secrets and variables → Actions → New repository secret.
3. Set the name to `APIFY_TOKEN` and paste the token into the secret value. Never commit the token or send it in chat.
4. Edit `apify/actors.json`: enable the required Actor, add its exact JSON input from the Apify Store Input schema, set conservative per-run limits, and review its `public_fields` allowlist.
5. In Actions, run **Apify Intelligence Harvester** manually. The workflow then runs every 12 hours.

## Actor registry

The registry includes the requested Google Search, web search/fetch, website crawler, YouTube, Google Places, TikTok, Instagram, X/Twitter, Facebook and LinkedIn Actors. All are disabled initially because Actor inputs and pricing differ.

Social-media, professional-profile and employee Actors require additional privacy, terms-of-service and data-protection review. Profile/employee Actors have no public fields configured by default. Do not publish personal contact details, private data, authentication data or scraped profile datasets.

## Cost and publication controls

- Default per-run cap: USD 0.25; default item guard: 25. These are configurable per Actor.
- Raw datasets are never committed. Only fields explicitly listed in `public_fields` can be published.
- The workflow creates or updates a dedicated automation branch and pull request. Review before merging.
- The feed is a discovery aid, not verification of scientific validity or engineering suitability.

## Output

After the first successful run: `apify/data/latest.json`. GitHub Pages path: `/apify/data/latest.json`.

## Troubleshooting

- Missing token: add repository secret exactly as `APIFY_TOKEN`.
- Actor input error: copy the correct JSON input from the Actor's Apify Store Input tab.
- Privacy skip: review legal basis, source-platform terms and publication suitability before setting `privacy_reviewed: true`.
- No pull request: inspect Actions permissions and workflow logs.
