# M.A.S.A. Telegram Content Hub

This is the central editorial queue for the Telegram channels connected to the M.A.S.A. website portfolio.

- Site registry: `sites.json`
- Draft and approved posts: `posts/<post_id>.json`
- Delivery ledger: `../../state/telegram-published.json`
- Publisher workflow: `.github/workflows/telegram-queue-publish.yml`
- Public dashboard: `/telegram/`

The existing single-message Telegram publisher remains available. The content hub adds structured multi-site content, editorial approval, dry-run validation, explicit publication confirmation and per-channel duplicate protection.

Do not put bot tokens in JSON, HTML, JavaScript, commits, issues or pull requests. The publisher reads only the `TELEGRAM_BOT_TOKEN` GitHub Actions secret.
