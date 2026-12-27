#!/usr/bin/env python3
"""Approval-gated Telegram publisher locked to the M.A.S.A. SHM channel."""
from __future__ import annotations

import json
import os
import sys
import urllib.parse
import urllib.request
from urllib.error import HTTPError, URLError

# Deliberately no DRR destination or multi-channel mode in this publisher.
DESTINATION = ("@rehabillation", "Structural Health Monitoring")


def fail(message: str) -> None:
    print(f"::error::{message}", file=sys.stderr)


def telegram_call(token: str, method: str, fields: dict[str, str]) -> dict:
    url = f"https://api.telegram.org/bot{token}/{method}"
    body = urllib.parse.urlencode(fields).encode("utf-8")
    request = urllib.request.Request(url, data=body, method="POST")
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
    # Destination is fixed in the workflow and independently enforced here.
    channel = os.environ.get("CHANNEL", "shm")
    message = os.environ.get("MESSAGE", "")
    content_format = os.environ.get("CONTENT_FORMAT", "plain")
    media_url = os.environ.get("MEDIA_URL", "").strip()
    dry_run = os.environ.get("DRY_RUN", "true").lower() == "true"
    token = os.environ.get("BOT_TOKEN", "")
    verify_connection = os.environ.get("VERIFY_CONNECTION", "false").lower() == "true"

    if channel != "shm":
        fail("Destination is locked to @rehabillation; all other channel selections are rejected.")
        return 2
    if not message.strip():
        fail("Message/caption cannot be empty.")
        return 2
    if content_format not in {"plain", "html"}:
        fail("Content format must be plain or html.")
        return 2
    if media_url and not media_url.startswith("https://"):
        fail("Media URL must use HTTPS.")
        return 2

    is_photo = bool(media_url)
    limit = 1024 if is_photo else 4096
    if len(message) > limit:
        fail(f"Telegram {'photo captions' if is_photo else 'messages'} must be {limit} characters or fewer.")
        return 2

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
        print("Validated fixed destination: @rehabillation; content type: " + ("photo" if is_photo else "text") + ".")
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
        result = telegram_call(token, "sendPhoto" if is_photo else "sendMessage", fields)
        print(f"SUCCESS: {label}; message_id={result.get('message_id')}")
    except Exception as exc:
        fail(f"{label}; {exc}")
        return 1

    print("Publishing completed successfully to @rehabillation only.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
