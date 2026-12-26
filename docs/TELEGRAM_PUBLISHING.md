# Telegram publishing for M.A.S.A.

This repository provides a manual, approval-gated publisher for:

- DRR Planning: https://t.me/disaster_engineering
- Structural Health Monitoring: https://t.me/rehabillation

The integration runs on GitHub Actions. GitHub Pages remains static; no server or always-on process is required.

## One-time setup

1. In Telegram, open [@BotFather](https://t.me/BotFather), run `/newbot`, and follow its instructions.
2. Add the bot to **both** channels as an administrator with permission to post.
3. In the repository, open **Settings → Secrets and variables → Actions → New repository secret**.
4. Set the name to `TELEGRAM_BOT_TOKEN` and paste the BotFather token as the value.
5. Never put the token in source code, workflow inputs, issues, chat messages, or screenshots.

## Run a validation (no publication)

1. Open **Actions → Telegram channel publisher → Run workflow**.
2. Select `drr`, `shm`, or `both`.
3. Enter the final message/caption.
4. Keep **Dry run** enabled and **Verify connection** disabled for a local validation-only run.
5. Set the exact-content approval checkbox to true and start the run.

A successful dry run validates the inputs only. It does not contact Telegram and does not prove that the token or channel permissions work.

## Verify the bot token without publishing

Run the workflow with **Verify connection** enabled. This calls Telegram's `getMe` endpoint using the Actions secret and reports the bot username/ID and checks that it is an administrator with posting permission in both configured channels. It does not send a channel message. If it fails with HTTP 404, replace the secret with a fresh token copied from BotFather; do not paste the token into chat or workflow inputs.

## Publish

Repeat the steps above, keep **Verify connection** disabled, turn **Dry run** off, and keep the explicit approval checkbox enabled. The workflow sends only to the selected fixed channel destinations.

### Supported content

- Text-only messages: up to 4096 characters.
- Optional image by public HTTPS URL, with a caption up to 1024 characters.
- Plain text or Telegram-supported HTML. In HTML mode, use only Telegram's supported HTML tags and correctly escape literal ampersands and angle brackets.
- When `both` is selected, each channel is attempted independently. The log reports success/failure and the Telegram message ID for each successful destination.

## Safety and operational notes

- The workflow is manual only. It has no cron schedule and does not publish on repository commits.
- `confirm_publish` must be true. `dry_run` defaults to true, so a separate deliberate change is needed before a live send.
- Channel IDs are fixed in the script; arbitrary destinations cannot be supplied by workflow input.
- The token is read from the Actions secret and is never printed by the publisher.
- The publisher validates message/caption length and HTTPS media URLs before sending.
- Telegram Bot API does not provide a general idempotency key for sendMessage/sendPhoto. Do not blindly rerun a partially successful `both` attempt: inspect the per-channel log first to avoid duplicate posts.
- This is a publishing tool, not full Telegram administration. It does not provide complete channel history, subscriber management, comment moderation, private-message access, or full channel analytics.
- A successful dry run is not an end-to-end connection test. A live test requires the secret and bot administrator permissions in the destination channel.
