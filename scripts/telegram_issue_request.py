#!/usr/bin/env python3
"""Validate a ChatGPT/GitHub issue relay request and load an approved canonical SHM draft."""
from __future__ import annotations

import html
import hashlib
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OWNER = "m-amin-saleh-ahmadi"
TITLE_PREFIX = "[SHM-PUBLISH]"
APPROVAL_MARKER = "APPROVE_PUBLISH_TO_REHABILLATION"
CONTENT_ID_RE = re.compile(r"^[a-z0-9][a-z0-9._-]{2,95}$")


def fail(message: str) -> int:
    print(f"::error::{message}", file=sys.stderr)
    return 1


def main() -> int:
    event_path = os.environ.get("GITHUB_EVENT_PATH", "")
    output_path = os.environ.get("GITHUB_OUTPUT", "")
    if not event_path or not output_path:
        return fail("GitHub issue event context is unavailable.")
    try:
        event = json.loads(Path(event_path).read_text(encoding="utf-8"))
        issue = event["issue"]
    except Exception:
        return fail("GitHub issue event payload is invalid.")

    actor = os.environ.get("GITHUB_ACTOR", "")
    author = (issue.get("user") or {}).get("login", "")
    title = issue.get("title", "")
    body = issue.get("body") or ""
    if actor != OWNER or author != OWNER:
        return fail("Only the repository owner may authorize SHM publication through this relay.")
    if not title.startswith(TITLE_PREFIX):
        return fail("Issue title must start with [SHM-PUBLISH].")
    if APPROVAL_MARKER not in body.splitlines():
        return fail("Explicit approval marker is missing.")
    match = re.search(r"(?m)^content_id:\s*([a-z0-9][a-z0-9._-]{2,95})\s*$", body)
    if not match:
        return fail("A valid content_id line is required.")
    content_id = match.group(1)
    if not CONTENT_ID_RE.fullmatch(content_id):
        return fail("Invalid content_id.")

    item_path = ROOT / "content" / "social" / "items" / f"{content_id}.json"
    try:
        item = json.loads(item_path.read_text(encoding="utf-8"))
    except Exception:
        return fail("Canonical content item was not found or is invalid JSON.")
    if item.get("content_id") != content_id:
        return fail("Canonical content ID does not match the request.")
    if item.get("auto_publish") is not False:
        return fail("Canonical item must remain manual-only (auto_publish=false).")
    if item.get("state") not in {"drafted", "validated", "approved"}:
        return fail("Canonical item is not in a publishable review state.")
    variant = (item.get("variants") or {}).get("telegram") or {}
    if variant.get("profile_id") != "shm":
        return fail("Telegram profile must be the exclusive SHM profile ID 'shm'.")
    if variant.get("state") not in {"drafted", "validated", "approved"}:
        return fail("Telegram variant is blocked or not ready for review.")
    text = variant.get("text", "")
    if not isinstance(text, str) or not text.strip():
        return fail("Telegram text variant is empty.")
    if "@disaster_engineering" in text:
        return fail("Content references a prohibited Telegram destination.")
    # Convert only simple Markdown bold markers; all other content is HTML-escaped.
    safe = html.escape(text.strip(), quote=False)
    safe = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", safe, flags=re.DOTALL)
    if len(re.sub(r"<[^>]+>", "", safe)) > 4096:
        return fail("Telegram text exceeds the 4096-character limit.")

    media_path = ""
    media = variant.get("media") or []
    if media:
        candidate = media[0].get("path", "")
        if not isinstance(candidate, str) or not candidate.startswith("content/social/assets/"):
            return fail("Telegram media must reference a canonical repository asset.")
        asset = (ROOT / candidate).resolve()
        if ROOT not in asset.parents or not asset.is_file():
            return fail("Canonical Telegram media asset is missing or outside the repository.")
        if asset.suffix.lower() not in {".svg", ".png", ".jpg", ".jpeg"}:
            return fail("Telegram media must be SVG, PNG, JPG or JPEG before rasterization.")
        media_path = candidate

    values = {
        "content_id": content_id,
        "message": safe,
        "content_format": "html",
        "media_url": "",
        "media_path": media_path,
    }
    delimiter = "MASA_" + hashlib.sha256(safe.encode("utf-8")).hexdigest()[:24]
    with Path(output_path).open("a", encoding="utf-8") as out:
        for key in ("content_id", "content_format", "media_url", "media_path"):
            out.write(f"{key}={values[key]}\n")
        out.write(f"message<<{delimiter}\n{safe}\n{delimiter}\n")
    print(f"REQUEST_VALIDATED: {content_id}; destination=@rehabillation; manual approval confirmed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
