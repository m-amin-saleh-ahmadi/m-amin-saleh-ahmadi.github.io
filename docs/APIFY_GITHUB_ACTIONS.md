# Apify → GitHub Actions → M.A.S.A.

This integration uses the official Apify REST API from GitHub Actions. It does not require an Apify MCP Connector or a self-hosted MCP bridge.

## 1. Add the credential

In the repository `m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io`, open **Settings → Secrets and variables → Actions → New repository secret**.

- Name: `APIFY_TOKEN`
- Value: the full Apify API token created by you in Apify Console.

Never commit the token, paste it into source files, or print it in workflow logs. If a token was not created by you, revoke it and create a replacement before proceeding.

## 2. Configure publication-approved Actors

Edit `data/apify/actors.json`. The list is intentionally empty until you select Actor IDs and confirm their output may be public.

Example:

```json
{
  "schema_version": 1,
  "publication_policy": "Only configure actors whose output is intended for public publication on the M.A.S.A. website.",
  "actors": [
    {
      "actor_id": "username~actor-name",
      "max_items": 100,
      "input": {},
      "field_map": {
        "title": "title",
        "url": "url",
        "description": "description",
        "publishedAt": "publishedAt",
        "source": "source",
        "category": "category"
      }
    }
  ]
}
```

The Actor input and `field_map` must match the selected Actor's actual output schema. Dot-separated paths are supported for nested source fields. Only these canonical fields are published: `title`, `url`, `description`, `publishedAt`, `source`, and `category`. Raw Actor dataset items are never copied to the public feed. URLs are retained only when they use HTTP or HTTPS.

Limits: maximum 10 Actors and 500 returned items per Actor per run.

## 3. Run and schedule

Use **Actions → Apify scheduled collection → Run workflow**. The workflow also runs every 12 hours and on relevant configuration/code changes.

It authenticates against `/v2/users/me`, runs configured Actors synchronously, projects their results onto the public metadata allowlist, and writes:

- `apify/data/latest.json` — public feed consumed by `assets/js/masa-apify-feed.js`.
- `apify/data/status.json` — connection and run status.

The feed is read by the existing M.A.S.A. website widget at `https://m-amin-saleh-ahmadi.github.io/apify/data/latest.json`. Workflow commits are made to the branch on which the workflow runs; review and merge the pull request before production Pages can serve the updated feed.

## Security and operating limits

- The public feed is metadata-only. Do not configure Actors that collect credentials, personal data, private records, or any material lacking publication permission.
- The API token remains in GitHub Secrets and is sent only in the HTTPS Authorization header.
- No Actor is preselected or executed until an Actor ID and valid input are explicitly configured.
- The synchronous Actor request has a 300-second timeout. For longer-running Actors, use an asynchronous run-and-poll workflow.
- GitHub Actions execution and Apify Actor usage are subject to their respective free-tier quotas and account limits.
- A successful authentication with an empty Actor list proves API connectivity only; it does not prove that a scraper ran or that the website feed contains records.
