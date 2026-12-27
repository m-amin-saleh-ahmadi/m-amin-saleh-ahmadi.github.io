#!/usr/bin/env python3
"""Legacy queue adapter locked to SHM and delegated to the canonical publisher."""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
POST_DIR = ROOT / "content" / "telegram" / "posts"
CHANNELS = {"shm": ("@rehabillation", "Structural Health Monitoring")}
POST_ID_RE = re.compile(r"^[a-z0-9][a-z0-9._-]{2,95}$")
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
    if post.get("content_format", "plain") not in {"plain", "html"}:
        errors.append("content_format must be plain or html.")
    channels = post.get("channels")
    if channels != ["shm"]:
        errors.append("channels must be exactly ['shm']; this publisher is locked to @rehabillation.")
    media = post.get("media_url", "")
    if not isinstance(media, str) or (media and not media.startswith("https://")):
        errors.append("media_url must be blank or an HTTPS URL.")
    if media:
        from urllib.parse import urlparse
        if Path(urlparse(media).path).suffix.lower() not in {".jpg", ".jpeg", ".png"}:
            errors.append("media_url must point to a JPG/JPEG/PNG image; SVG must be rasterized first.")
    if isinstance(message, str):
        limit = 1024 if media else 4096
        telegram_length = len(message.encode("utf-16-le")) // 2
        if telegram_length > limit:
            errors.append(f"Message/caption exceeds the {limit}-character limit.")
    return errors


def has_post_permission(member: dict) -> bool:
    status = member.get("status")
    return status == "creator" or (
        status == "administrator" and member.get("can_post_messages") is True
    )


def main() -> int:
    post_id = os.environ.get("POST_ID", "").strip()
    dry_run = os.environ.get("DRY_RUN", "true").lower() == "true"
    confirm_publish = os.environ.get("CONFIRM_PUBLISH", "false").lower() == "true"
    token = os.environ.get("BOT_TOKEN", "")
    if not POST_ID_RE.fullmatch(post_id):
        print("ERROR: post_id must be 3-96 lowercase safe characters.", file=sys.stderr)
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

    message = post["message"]
    content_format = post.get("content_format", "plain")
    media_url = post.get("media_url", "").strip()
    if dry_run:
        print(f"DRY RUN OK: {post_id} | site={post['site']} | destination=@rehabillation | type={'photo' if media_url else 'text'}")
        print("No Telegram API request was made and the publication ledger was not changed.")
        return 0
    if not confirm_publish:
        print("ERROR: live publication requires CONFIRM_PUBLISH=true.", file=sys.stderr)
        return 2
    if not token:
        print("ERROR: missing TELEGRAM_BOT_TOKEN secret.", file=sys.stderr)
        return 2

    env = os.environ.copy()
    env.update({
        "CHANNEL": "shm",
        "CONTENT_ID": post_id,
        "MESSAGE": message,
        "CONTENT_FORMAT": content_format,
        "MEDIA_URL": media_url,
        "MEDIA_PATH": "",
        "DRY_RUN": "false",
        "CONFIRM_PUBLISH": "true",
        "VERIFY_CONNECTION": "false",
        "BOT_TOKEN": token,
    })
    verify_env = env.copy()
    verify_env.update({
        "DRY_RUN": "true",
        "CONFIRM_PUBLISH": "false",
        "VERIFY_CONNECTION": "true",
    })
    verification = subprocess.run(
        [sys.executable, str(ROOT / "scripts" / "telegram_publish.py")],
        cwd=ROOT,
        env=verify_env,
        check=False,
    )
    if verification.returncode != 0:
        return verification.returncode

    result = subprocess.run(
        [sys.executable, str(ROOT / "scripts" / "telegram_publish.py")],
        cwd=ROOT,
        env=env,
        check=False,
    )
    return result.returncode


if __name__ == "__main__":
    raise SystemExit(main())
