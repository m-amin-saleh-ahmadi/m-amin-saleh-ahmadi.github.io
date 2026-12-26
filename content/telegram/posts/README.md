# Telegram content queue

Create one UTF-8 JSON file per post: `<post_id>.json`.

Required fields:

```json
{
  "post_id": "risk-brief-001",
  "site": "risk",
  "status": "draft",
  "channels": ["drr"],
  "content_format": "plain",
  "message": "Final reviewed Telegram text goes here.",
  "media_url": ""
}
```

Workflow:
1. Add a post as `status: draft`.
2. Review factual accuracy, source links, image rights, language, formatting and destination.
3. Change status to `approved` only after editorial approval and merge the change to `main`.
4. Run **Telegram content hub publisher** with the exact `post_id` and `dry_run=true`.
5. Inspect the dry-run result. Then run again with `dry_run=false` and `confirm_publish=true` to publish that exact approved post.

A post is never sent merely because it exists in the repository. The workflow requires explicit confirmation. The bot token stays in GitHub Actions Secrets and is never placed in website JavaScript or content files.

Supported channels: `drr` and `shm`. Supported formats: `plain` and Telegram HTML. Optional images must use HTTPS. Text is limited to 4096 characters and photo captions to 1024 characters.

## Delivery safety

The workflow writes a per-post/per-channel delivery ledger before and after sending. A destination already marked `published` is skipped. An interrupted or uncertain send is marked `sending` / `needs_review` and is deliberately blocked from automatic retry. Check the Telegram channel first before manually reconciling such a record; this avoids accidental duplicate posts.

## Source websites

See [../sites.json](../sites.json) for the current site registry and editorial routing hints. Routing hints are not automatic permission to publish: each post must explicitly name its destination channel(s).
