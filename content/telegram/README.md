# M.A.S.A. Telegram Content Hub

This is the legacy-compatible editorial queue for the M.A.S.A. Structural Health Monitoring Telegram destination only.

- Site registry: `sites.json`
- Draft and approved posts: `posts/<post_id>.json`
- Shared delivery ledger: `../../state/social-publication-ledger.json`
- Compatibility workflow: `.github/workflows/telegram-queue-publish.yml`
- Canonical publisher: `../../scripts/telegram_publish.py`
- Public dashboard: `/social/`

The only permitted destination is **@rehabillation**. The old DRR and multi-channel routes have been removed from this publishing system. The compatibility adapter delegates to the canonical publisher and shared idempotency ledger.

A post is never sent merely because it exists in the repository. The workflow is manual-only, requires an approved post and explicit confirmation, performs a live bot permission preflight, and defaults to dry-run.

Do not put bot tokens in JSON, HTML, JavaScript, commits, issues or pull requests. The publisher reads only the `TELEGRAM_BOT_TOKEN` GitHub Actions secret.
