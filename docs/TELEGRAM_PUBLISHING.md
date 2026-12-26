# Telegram channel publishing (GitHub Actions)

This repository contains a **manual, approval-gated publisher** for:

- DRR Planning: https://t.me/disaster_engineering
- Structural Health Monitoring: https://t.me/rehabillation

## One-time setup

1. Open Telegram and start a chat with **@BotFather**.
2. Run `/newbot`, follow the prompts, and copy the bot token.
3. Add the new bot to **each channel** as an administrator. Grant the permission to post messages.
4. In GitHub, open **Settings → Secrets and variables → Actions → New repository secret**.
5. Create a secret named `TELEGRAM_BOT_TOKEN` and paste the token value. Never put the token in source code, issues, chat messages, or screenshots.
6. Confirm the bot is an administrator in both channels.

## Publish a message

1. Open the repository's **Actions** tab.
2. Select **Telegram channel publisher**.
3. Choose `drr`, `shm`, or `both`.
4. Enter the final message text.
5. Set **I approve publishing this exact message** to true, then run the workflow.

The workflow is manual only; it has no schedule and does not publish on every commit. The explicit confirmation input is required. Messages are sent as plain text, with Telegram's 4096-character limit enforced. The workflow reports the Telegram message ID in its run log.

## Security and limitations

- The bot token is read only from the GitHub Actions secret `TELEGRAM_BOT_TOKEN`.
- Channel destinations are fixed in the workflow; arbitrary chat IDs cannot be supplied as workflow input.
- GitHub Pages is static hosting and does not run a private bot process. This integration uses GitHub-hosted Actions only when manually triggered.
- This is a publishing integration, not full Telegram administration. It does not read channel analytics, manage subscribers, moderate comments, or inspect private messages.
- If the bot is not an administrator or a channel username changes, Telegram will reject the request.
