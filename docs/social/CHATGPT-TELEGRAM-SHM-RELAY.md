# M.A.S.A. ChatGPT → GitHub → Telegram SHM relay

## Purpose
Provide a no-new-hosting bridge from the connected GitHub app in ChatGPT to the existing GitHub Actions publisher. GitHub Pages remains static; no bot token or GitHub credential is placed in browser code.

## Fixed destination
The only Telegram destination is **@rehabillation** (Structural Health Monitoring). The workflow and publisher independently enforce this destination. There is no DRR or multi-channel route.

## Approval procedure
1. A canonical content item must exist at `content/social/items/<content_id>.json`.
2. Its Telegram variant must have `profile_id: "shm"`, a non-blocked review state and non-empty text.
3. `auto_publish` must remain `false`.
4. The owner creates a GitHub issue with title beginning `[SHM-PUBLISH]`.
5. The issue body contains only these two lines (no message text and no credentials):
   ```text
   content_id: flood-forecasting-da-ml-2026-12-27
   APPROVE_PUBLISH_TO_REHABILLATION
   ```
6. The issue relay verifies the issue author and actor are the repository owner, loads the canonical Telegram variant from the repository, converts only basic bold Markdown to Telegram HTML, and submits it to the publisher.
7. The publisher checks the persistent ledger, requires explicit approval, sends only to `@rehabillation`, then records the Telegram message ID and content hash.

## Duplicate suppression
The publisher uses a stable key `telegram:@rehabillation:<content_id>`. A previously successful content ID is suppressed. The ledger is persisted on the separate branch `automation/telegram-publication-ledger`; protected `main` is not modified by a Telegram send.

## Security
- `TELEGRAM_BOT_TOKEN` is read only from GitHub Actions Secrets.
- The issue contains a content ID and approval marker only; no credentials or private text.
- The issue relay only accepts owner-authored issues with the exact title prefix and approval marker.
- The default manual publisher is dry-run and requires `confirm_publish=true` plus `dry_run=false` for a live send.
- SVG diagrams are website assets. Telegram photo delivery requires a JPG/JPEG/PNG URL; the workflow rejects SVG.
- Connection verification uses `getMe` and `getChatMember` and sends no message.

## Operational limitation
This relay does not make ChatGPT a custom MCP server. It uses the connected GitHub integration to create an owner-authored approval issue, then GitHub Actions executes the workflow. The relay is active only after this PR is merged and its checks pass. No issue should be created for publication until the user explicitly approves the exact content item.
