# Apify → GitHub Actions → M.A.S.A.

This integration uses the official Apify API from GitHub Actions. It does not require a paid MCP bridge or a self-hosted server.

## 1. Add the credential

In the repository `m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io`, open **Settings → Secrets and variables → Actions → New repository secret**.

- Name: `APIFY_TOKEN`
- Value: the full Apify API token created by you in Apify Console.

Never commit the token, paste it into source files, or print it in workflow logs. If the token in the notification was not created by you, revoke it and create a replacement before proceeding.

## 2. Configure public data sources

Edit `data/apify/actors.json` and add only Actor IDs and inputs whose output is approved for publication. Example structure:

```json
{
  "schema_version": 1,
  "actors": [
    {
      "actor_id": "your-actor-id",
      "max_items": 100,
      "input": {
        "startUrls": [{ "url": "https://example.org/public-page" }]
      }
    }
  ]
}
```

The example is illustrative; the input schema must match the selected Actor. Maximum 10 actors and 500 returned items per actor per run.

## 3. Run and schedule

Use **Actions → Apify scheduled collection → Run workflow**. The workflow also runs every 12 hours and on relevant configuration/code changes.

It authenticates against `/v2/users/me`, runs configured Actors synchronously, and stores the bounded public output in:

- `data/apify/status.json` — connection and run status.
- `data/apify/latest.json` — latest dataset snapshot.

The workflow commits changed snapshots to the branch on which it runs. GitHub Pages can consume the JSON as static data after the change reaches the Pages deployment branch.

## Security and operating limits

- The output files are committed to the repository and may be publicly readable. Do not configure Actors that collect credentials, personal data, private records, or other non-public material.
- The API token remains in GitHub Secrets and is sent only in the HTTPS Authorization header.
- No actor is preselected or executed until an Actor ID and valid input are explicitly configured.
- The synchronous Actor request has a 300-second timeout. For long-running Actors, use an asynchronous run-and-poll workflow instead.
- GitHub Actions execution and Apify Actor usage are subject to their respective free-tier quotas and account limits.
- A successful authentication with an empty actor list proves API connectivity only; it does not prove that a scraper has run or that website ingestion is populated.
