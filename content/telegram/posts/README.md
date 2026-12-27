# Telegram SHM content queue

Create one UTF-8 JSON file per post: `<post_id>.json`.

Required fields:

```json
{
  "post_id": "shm-inspection-001",
  "site": "qc",
  "status": "draft",
  "channels": ["shm"],
  "content_format": "plain",
  "message": "Final reviewed Telegram text goes here.",
  "media_url": ""
}
```

Workflow:
1. Add a post as `status: draft`.
2. Review factual accuracy, source links, image rights, language, formatting and destination.
3. Change status to `approved` only after editorial approval.
4. Run **Legacy Telegram queue publisher (SHM only)** with the exact `post_id` and `dry_run=true`.
5. Inspect the dry-run result. Then run again with `dry_run=false` and `confirm_publish=true` to publish that exact approved post.

The only accepted channel list is exactly `["shm"]`, mapped to **@rehabillation**. DRR and multi-channel values are rejected. The workflow is manual-only; commits to the queue never publish automatically.

The publisher delegates to the canonical SHM publisher and shared delivery ledger. A previously published content ID is suppressed; uncertain outcomes require manual reconciliation. The bot token stays in GitHub Actions Secrets and is never placed in website JavaScript or content files.

Supported formats: `plain` or Telegram HTML. Optional images must use HTTPS JPG/JPEG/PNG URLs. SVGs must be rasterized before Telegram photo delivery. Text is limited to 4096 characters and photo captions to 1024 characters.
