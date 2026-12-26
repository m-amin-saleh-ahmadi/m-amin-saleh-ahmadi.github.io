#!/usr/bin/env python3
"""Approval-gated, idempotency-aware publisher for the M.A.S.A. Telegram content hub."""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from urllib.error import HTTPError, URLError

ROOT = Path(__file__).resolve().parents[1]
POST_DIR = ROOT / "content" / "telegram" / "posts"
LEDGER = ROOT / "state" / "telegram-published.json"
CHANNELS = {
    "drr": ("@disaster_engineering", "DRR Planning"),
    "shm": ("@rehabillation", "Structural Health Monitoring"),
}
POST_ID_RE = re.compile(r"^[a-zA-Z0-9][a-zA-Z0-9._-]{2,79}$")
SITE_IDS = {"masa", "rd", "risk", "qc", "cee", "mhrp"}


def validate_post(post: dict, expected_id: str) -> list[str]:
    errors: list[str] = []
    if not isinstance(post, dict):
        return ["Post JSON root must be an object."]
    if post.get("post_id") != expected_id:
        errors.append("post_id inside the JSON must match the requested post_id.")
    if post.get("status") != "approved":
        errors.append("Post is not approved. Set status to 'approved' only after editorial review.")
    if post.get("site") not in SITE_IDS:
        errors.append("site must be one of the registered site IDs: masa, rd, risk, qc, cee, mhrp.")
    message = post.get("message")
    if not isinstance(message, str) or not message.strip():
        errors.append("message must be a non-empty string.")
    fmt = post.get("content_format", "plain")
    if fmt not in ("plain", "html"):
        errors.append("content_format must be plain or html.")
    channels = post.get("channels")
    if not isinstance(channels, list) or not channels or any(c not in CHANNELS for c in channels):
        errors.append("channels must be a non-empty list containing only drr and/or shm.")
    elif len(set(channels)) != len(channels):
        errors.append("channels must not contain duplicates.")
    if isinstance(message, str):
        media = post.get("media_url", "")
        if not isinstance(media, str) or (media and not media.startswith("https://")):
            errors.append("media_url must be blank or an HTTPS URL.")
        limit = 1024 if media else 4096
        telegram_length = len(message.encode("utf-16-le")) // 2
        if telegram_length > limit:
            errors.append(f"Message/caption exceeds the {limit}-character limit.")
    return errors


def telegram_call(token: str, method: str, fields: dict[str, str]) -> dict:
    url = f"https://api.telegram.org/bot{token}/{method}"
    request = urllib.request.Request(
        url,
        data=urllib.parse.urlencode(fields).encode("utf-8"),
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=25) as response:
            payload = json.loads(response.read().decode("utf-8"))
    except HTTPError as exc:
        try:
            detail = json.loads(exc.read().decode("utf-8")).get("description", "HTTP error")
        except Exception:
            detail = f"HTTP {exc.code}"
        raise RuntimeError(f"Telegram API {method} rejected the request: {detail}") from None
    except (URLError, TimeoutError, json.JSONDecodeError):
        raise RuntimeError(f"Telegram API {method} failed or returned invalid JSON.") from None
    if not payload.get("ok"):
        raise RuntimeError(f"Telegram API {method}: {payload.get('description', 'unknown error')}")
    return payload["result"]


def has_post_permission(member: dict) -> bool:
    status = member.get("status")
    return status == "creator" or (
        status == "administrator" and member.get("can_post_messages") is True
    )


def verify_channel_ready(token: str, channel: str) -> None:
    chat_id, label = CHANNELS[channel]
    bot = telegram_call(token, "getMe", {})
    bot_id = str(bot.get("id"))
    member = telegram_call(
        token,
        "getChatMember",
        {"chat_id": chat_id, "user_id": bot_id},
    )
    if not has_post_permission(member):
        raise RuntimeError(
            f"{label} is not ready: bot status={member.get('status', 'unknown')}; "
            "can_post_messages permission is missing."
        )
    print(f"READY: {label}; bot status={member.get('status')}; can_post_messages=true")


def load_ledger() -> dict:
    if not LEDGER.exists():
        return {"version": 1, "posts": {}}
    return json.loads(LEDGER.read_text(encoding="utf-8"))


def persist_ledger(ledger: dict) -> None:
    LEDGER.parent.mkdir(parents=True, exist_ok=True)
    LEDGER.write_text(json.dumps(ledger, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if os.environ.get("GITHUB_ACTIONS") == "true":
        subprocess.run(["git", "config", "user.name", "github-actions[bot]"], cwd=ROOT, check=True)
        subprocess.run(["git", "config", "user.email", "41898282+github-actions[bot]@users.noreply.github.com"], cwd=ROOT, check=True)
        subprocess.run(["git", "add", str(LEDGER.relative_to(ROOT))], cwd=ROOT, check=True)
        changed = subprocess.run(["git", "diff", "--cached", "--quiet"], cwd=ROOT, check=False)
        if changed.returncode == 1:
            subprocess.run(["git", "commit", "-m", "chore(telegram): update publication ledger"], cwd=ROOT, check=True)
            subprocess.run(["git", "push"], cwd=ROOT, check=True)


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def main() -> int:
    post_id = os.environ.get("POST_ID", "").strip()
    dry_run = os.environ.get("DRY_RUN", "true").lower() == "true"
    token = os.environ.get("BOT_TOKEN", "")
    if not POST_ID_RE.fullmatch(post_id):
        print("ERROR: post_id must be 3–80 safe characters (letters, digits, dot, underscore, hyphen).", file=sys.stderr)
        return 2

    post_path = POST_DIR / f"{post_id}.json"
    if not post_path.is_file():
        print(f"ERROR: content file not found: {post_path.relative_to(ROOT)}", file=sys.stderr)
        return 2
    try:
        post = json.loads(post_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: cannot read post JSON: {exc}", file=sys.stderr)
        return 2

    errors = validate_post(post, post_id)
    if errors:
        for error in errors:
            print(f"ERROR: {error}", file=sys.stderr)
        return 2

    ledger = load_ledger()
    post_state = ledger.setdefault("posts", {}).setdefault(post_id, {"channels": {}})
    media_url = post.get("media_url", "").strip()
    message = post["message"]
    content_format = post.get("content_format", "plain")

    if dry_run:
        print(f"DRY RUN OK: {post_id} | site={post['site']} | channels={','.join(post['channels'])} | type={'photo' if media_url else 'text'}")
        print("No Telegram API request was made and the publication ledger was not changed.")
        return 0

    if not token:
        print("ERROR: missing TELEGRAM_BOT_TOKEN secret.", file=sys.stderr)
        return 2

    # Verify every selected destination before writing a sending marker or posting.
    # This prevents a known permission problem from leaving a post stuck for review.
    try:
        for channel in post["channels"]:
            verify_channel_ready(token, channel)
    except Exception as exc:
        print(f"ERROR: destination preflight failed: {exc}", file=sys.stderr)
        return 1

    for channel in post["channels"]:
        existing = post_state["channels"].get(channel, {})
        status = existing.get("status")
        if status == "published":
            print(f"SKIP: {channel} already published; message_id={existing.get('message_id', 'unknown')}")
            continue
        if status in ("sending", "needs_review"):
            print(f"STOP: {channel} is marked {status}; reconcile the Telegram channel before retrying.", file=sys.stderr)
            return 3

        # Persist a sending marker before the external side effect. An interrupted run
        # must never silently resend a message whose delivery outcome is uncertain.
        post_state["channels"][channel] = {"status": "sending", "started_at": utc_now()}
        persist_ledger(ledger)

        chat_id, label = CHANNELS[channel]
        fields = {"chat_id": chat_id, "caption" if media_url else "text": message}
        if media_url:
            fields["photo"] = media_url
        if content_format == "html":
            fields["parse_mode"] = "HTML"
        try:
            result = telegram_call(token, "sendPhoto" if media_url else "sendMessage", fields)
        except Exception as exc:
            post_state["channels"][channel] = {
                "status": "needs_review",
                "started_at": post_state["channels"][channel]["started_at"],
                "error": str(exc)[:500],
            }
            persist_ledger(ledger)
            print(f"STOP: {label}; outcome requires review: {exc}", file=sys.stderr)
            return 1

        post_state["channels"][channel] = {
            "status": "published",
            "message_id": result.get("message_id"),
            "published_at": utc_now(),
        }
        persist_ledger(ledger)
        print(f"SUCCESS: {label}; message_id={result.get('message_id')}")

    print("Publication workflow completed. Already-published destinations were not sent again.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
