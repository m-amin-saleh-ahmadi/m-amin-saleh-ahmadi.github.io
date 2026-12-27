# M.A.S.A. Telegram publishing

This repository's publishing system is exclusively connected to:

- Structural Health Monitoring: https://t.me/rehabillation

The DRR channel and multi-channel route are not available in this system. GitHub Actions runs the publisher; GitHub Pages remains static. No external server or always-on process is required.

## One-time setup

1. Add the configured bot to **@rehabillation** as an administrator with permission to post.
2. In repository Settings → Secrets and variables → Actions, store the bot token as `TELEGRAM_BOT_TOKEN`.
3. Never put the token in source code, workflow inputs, issues, chat messages or screenshots.

## Canonical publisher

Open **Actions → Telegram channel publisher → Run workflow**.

- Supply a unique `content_id`.
- Supply the final text or caption.
- Keep `dry_run=true` for validation.
- For a live post, set `dry_run=false` and `confirm_publish=true`.
- The publisher checks the shared ledger and suppresses previously delivered content IDs.
- The ledger is written to the separate `automation/telegram-publication-ledger` branch, not directly to protected `main`.

## Legacy queue compatibility

The legacy queue workflow is retained only as a manual compatibility adapter. It accepts exactly `channels: ["shm"]`, requires `status: "approved"`, uses the same canonical publisher and shared ledger, and performs a live bot permission preflight. It has no push trigger and cannot publish to DRR or multiple channels.

## ChatGPT relay

The ChatGPT → GitHub issue relay accepts only an owner-authored issue titled with `[SHM-PUBLISH]` and containing a canonical `content_id` plus `APPROVE_PUBLISH_TO_REHABILLATION`. The issue contains no message text or credentials; the workflow loads the reviewed canonical content item from the repository. It verifies live posting permission, rasterizes original SVG diagrams to PNG, and sends only to @rehabillation.

## Safety

- Every live send requires explicit approval; no social post is automatically published on a repository push or schedule.
- The destination is fixed in the workflow and publisher script.
- The bot token is read only from GitHub Actions Secrets and is never logged.
- Text-only messages are limited to 4096 characters; photo captions are limited to 1024.
- Telegram photo uploads accept raster JPG/JPEG/PNG. SVG assets are converted to PNG on the Actions runner.
- A shared content ID is used for duplicate suppression across the canonical and legacy compatibility workflows.
- A successful dry run does not send a message. Live permission preflight uses Telegram getMe/getChatMember and sends no message.
