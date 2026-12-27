#!/usr/bin/env python3
"""Approval-gated Telegram publisher with fixed SHM destination and idempotency ledger."""
from __future__ import annotations

import hashlib
import json
import mimetypes
import os
import secrets
import re
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from urllib.error import HTTPError, URLError

DESTINATION = ("@rehabillation", "Structural Health Monitoring")
CONTENT_ID_RE = re.compile(r"^[a-z0-9][a-z0-9._-]{2,95}$")
ROOT = Path(__file__).resolve().parents[1]


def fail(message: str) -> None:
    print(f"::error::{message}", file=sys.stderr)


def ledger_path() -> Path:
    return Path(os.environ.get("PUBLICATION_LEDGER_PATH", str(ROOT / "state/social-publication-ledger.json")))


def ledger_key(content_id: str) -> str:
    return f"telegram:{DESTINATION[0]}:{content_id}"


def load_ledger() -> dict:
    path = ledger_path()
    if not path.exists():
        return {"schema_version": 1, "description": "Per-platform delivery ledger.", "records": {}}
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        raise RuntimeError("Publication ledger is invalid JSON; refusing to publish.") from None
    if not isinstance(data, dict) or not isinstance(data.get("records"), dict):
        raise RuntimeError("Publication ledger schema is invalid; refusing to publish.")
    return data


def telegram_call(token: str, method: str, fields: dict[str, str], file_path: Path | None = None) -> dict:
    url = f"https://api.telegram.org/bot{token}/{method}"
    headers = {}
    if file_path:
        boundary = "----MasaTelegram" + secrets.token_hex(16)
        chunks = []
        for name, value in fields.items():
            chunks.extend([
                f"--{boundary}\\r\\n".encode(),
                f'Content-Disposition: form-data; name="{name}"\\r\\n\\r\\n'.encode(),
                str(value).encode("utf-8"),
                b"\\r\\n",
            ])
        filename = file_path.name
        content_type = mimetypes.guess_type(filename)[0] or "application/octet-stream"
        chunks.extend([
            f"--{boundary}\\r\\n".encode(),
            f'Content-Disposition: form-data; name="photo"; filename="{filename}"\\r\\n'.encode(),
            f"Content-Type: {content_type}\\r\\n\\r\\n".encode(),
            file_path.read_bytes(),
            b"\\r\\n",
            f"--{boundary}--\\r\\n".encode(),
        ])
        body = b"".join(chunks)
        headers["Content-Type"] = f"multipart/form-data; boundary={boundary}"
    else:
        body = urllib.parse.urlencode(fields).encode("utf-8")
    request = urllib.request.Request(url, data=body, headers=headers, method="POST")
    try:
        with urllib.request.urlopen(request, timeout=25) as response:
            payload = json.loads(response.read().decode("utf-8"))
    except HTTPError as exc:
        # Never print request URLs: they contain the bot token.
        try:
            detail = json.loads(exc.read().decode("utf-8")).get("description", "HTTP error")
        except Exception:
            detail = f"HTTP {exc.code}"
        raise RuntimeError(f"Telegram API method {method} rejected the request ({detail}).") from None
    except (URLError, TimeoutError, json.JSONDecodeError):
        raise RuntimeError(f"Telegram API method {method} request failed or returned invalid JSON.") from None
    if not payload.get("ok"):
        raise RuntimeError(f"Telegram API method {method} error: {payload.get('description', 'unknown error')}")
    return payload["result"]


def main() -> int:
    channel = os.environ.get("CHANNEL", "shm")
    content_id = os.environ.get("CONTENT_ID", "").strip()
    message = os.environ.get("MESSAGE", "")
    content_format = os.environ.get("CONTENT_FORMAT", "plain")
    media_url = os.environ.get("MEDIA_URL", "").strip()
    media_path_value = os.environ.get("MEDIA_PATH", "").strip()
    media_path = Path(media_path_value) if media_path_value else None
    dry_run = os.environ.get("DRY_RUN", "true").lower() == "true"
    confirm_publish = os.environ.get("CONFIRM_PUBLISH", "false").lower() == "true"
    token = os.environ.get("BOT_TOKEN", "")
    verify_connection = os.environ.get("VERIFY_CONNECTION", "false").lower() == "true"

    if channel != "shm":
        fail("Destination is locked to @rehabillation; all other channel selections are rejected.")
        return 2
    if not CONTENT_ID_RE.fullmatch(content_id):
        fail("CONTENT_ID must be 3-96 lowercase letters, digits, dots, underscores or hyphens.")
        return 2
    if not message.strip():
        fail("Message/caption cannot be empty.")
        return 2
    if content_format not in {"plain", "html"}:
        fail("Content format must be plain or html.")
        return 2
    if media_url and media_path:
        fail("Use either a remote media URL or a local raster media file, not both.")
        return 2
    if media_url and not media_url.startswith("https://"):
        fail("Media URL must use HTTPS.")
        return 2
    if media_url:
        suffix = Path(urllib.parse.urlparse(media_url).path).suffix.lower()
        if suffix not in {".jpg", ".jpeg", ".png"}:
            fail("Telegram photo delivery accepts only raster JPG/JPEG/PNG URLs; convert SVG to PNG first.")
            return 2
    if media_path:
        if not media_path.is_file():
            fail("Local Telegram media file does not exist.")
            return 2
        if media_path.suffix.lower() not in {".jpg", ".jpeg", ".png"}:
            fail("Local Telegram photo must be JPG/JPEG/PNG; SVG must be rasterized first.")
            return 2

    is_photo = bool(media_url or media_path)
    limit = 1024 if is_photo else 4096
    if len(message) > limit:
        fail(f"Telegram {'photo captions' if is_photo else 'messages'} must be {limit} characters or fewer.")
        return 2
    if not dry_run and not verify_connection and not confirm_publish:
        fail("Live publishing requires confirm_publish=true as well as dry_run=false.")
        return 2

    try:
        ledger = load_ledger()
    except Exception as exc:
        fail(str(exc))
        return 1
    key = ledger_key(content_id)
    prior = ledger["records"].get(key)
    if prior and prior.get("status") == "published" and not verify_connection:
        print(f"DUPLICATE SUPPRESSED: {content_id} was already published to @rehabillation; message_id={prior.get('message_id')}.")
        if dry_run:
            print("No Telegram API request was made.")
        return 0

    if verify_connection:
        if not token:
            fail("Missing TELEGRAM_BOT_TOKEN secret; cannot verify the bot connection.")
            return 2
        try:
            bot = telegram_call(token, "getMe", {})
            bot_id = str(bot.get("id"))
            print(f"CONNECTION OK: Telegram bot @{bot.get('username', '(no username)')}; bot_id={bot_id}")
            chat_id, label = DESTINATION
            member = telegram_call(token, "getChatMember", {"chat_id": chat_id, "user_id": bot_id})
            status = member.get("status", "unknown")
            can_post = status == "creator" or (status == "administrator" and member.get("can_post_messages") is True)
            if not can_post:
                fail(f"NOT READY: {label}; bot status={status}; posting permission is missing.")
                return 1
            print(f"READY: {label}; bot status={status}; can_post_messages=true")
            print("No channel message was sent.")
            return 0
        except Exception as exc:
            fail(str(exc))
            return 1

    if dry_run:
        print("DRY RUN: validation passed; no Telegram API request was made.")
        print(f"Validated fixed destination: @rehabillation; content_id={content_id}; content type={'photo' if is_photo else 'text'}.")
        if not confirm_publish:
            print("Publish approval not supplied; no channel message can be sent.")
        return 0

    if not token:
        fail("Missing TELEGRAM_BOT_TOKEN secret.")
        return 2

    chat_id, label = DESTINATION
    fields = {"chat_id": chat_id, "caption" if is_photo else "text": message}
    if is_photo:
        fields["photo"] = media_url
    if content_format == "html":
        fields["parse_mode"] = "HTML"
    try:
        result = telegram_call(token, "sendPhoto" if is_photo else "sendMessage", fields, file_path=media_path)
    except Exception as exc:
        fail(f"{label}; {exc}")
        return 1

    message_id = result.get("message_id")
    record = {
        "status": "published",
        "destination": "@rehabillation",
        "content_id": content_id,
        "message_id": message_id,
        "published_at": datetime.now(timezone.utc).isoformat(),
        "content_sha256": hashlib.sha256(message.encode("utf-8")).hexdigest(),
        "content_format": content_format,
        "media_url": media_url or None,
        "media_asset": media_path_value or None,
        "workflow_run_id": os.environ.get("GITHUB_RUN_ID"),
    }
    ledger["records"][key] = record
    path = ledger_path()
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(ledger, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"SUCCESS: {label}; message_id={message_id}; content_id={content_id}")
    print("LEDGER_UPDATED: publication outcome recorded for duplicate suppression.")
    print("Publishing completed successfully to @rehabillation only.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
