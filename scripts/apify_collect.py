#!/usr/bin/env python3
"""Run explicitly configured Apify Actors and publish allowlisted public feed metadata."""
from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
CONFIG = ROOT / "data/apify/actors.json"
PUBLIC_DIR = ROOT / "apify/data"
LATEST = PUBLIC_DIR / "latest.json"
STATUS = PUBLIC_DIR / "status.json"
API = "https://api.apify.com/v2"
MAX_ACTORS = 10
MAX_ITEMS_PER_ACTOR = 500
TIMEOUT_SECONDS = 300
ALLOWED_FIELDS = {"title", "url", "description", "publishedAt", "source", "category"}
DEFAULT_FIELD_MAP = {
    "title": "title",
    "url": "url",
    "description": "description",
    "publishedAt": "publishedAt",
    "source": "source",
    "category": "category",
}


def request_json(url: str, token: str, method: str = "GET", payload: dict | None = None):
    body = None if payload is None else json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=body,
        method=method,
        headers={
            "Authorization": f"Bearer {token}",
            "Accept": "application/json",
            "Content-Type": "application/json",
            "User-Agent": "MASA-Apify-GitHub-Actions/1.1",
        },
    )
    with urllib.request.urlopen(req, timeout=TIMEOUT_SECONDS) as response:
        raw = response.read()
        return json.loads(raw.decode("utf-8")) if raw else None


def write_json(path: Path, value: dict):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def nested_value(item: dict, path: str) -> Any:
    value: Any = item
    for part in str(path).split("."):
        if not isinstance(value, dict):
            return None
        value = value.get(part)
    return value


def safe_text(value: Any, limit: int) -> str | None:
    if value is None or isinstance(value, (dict, list)):
        return None
    text = str(value).strip()
    return text[:limit] if text else None


def normalize_public_records(actor_id: str, items: list, field_map: dict | None = None) -> list[dict]:
    """Project raw Actor output onto the website's public metadata allowlist."""
    mapping = field_map or DEFAULT_FIELD_MAP
    if not isinstance(mapping, dict) or set(mapping) - ALLOWED_FIELDS:
        raise ValueError(f"field_map keys must be selected from: {', '.join(sorted(ALLOWED_FIELDS))}")
    records = []
    for item in items:
        if not isinstance(item, dict):
            continue
        record = {"actor_id": actor_id}
        for target, source_path in mapping.items():
            value = nested_value(item, str(source_path))
            limit = 500 if target == "description" else (300 if target == "title" else 160)
            normalized = safe_text(value, limit)
            if normalized:
                record[target] = normalized
        if "title" not in record:
            record["title"] = safe_text(item.get("name"), 300) or safe_text(item.get("url"), 300)
        url = record.get("url")
        if url and not url.lower().startswith(("https://", "http://")):
            record.pop("url", None)
        if record.get("title") or record.get("url"):
            record.setdefault("source", actor_id)
            records.append(record)
    return records


def main() -> int:
    token = os.environ.get("APIFY_TOKEN", "").strip()
    if not token:
        print("ERROR: APIFY_TOKEN secret is not configured. Add it in GitHub repository Actions secrets.")
        return 2

    config = json.loads(CONFIG.read_text(encoding="utf-8"))
    actors = config.get("actors", [])
    if not isinstance(actors, list) or len(actors) > MAX_ACTORS:
        raise ValueError(f"actors must be a list containing at most {MAX_ACTORS} entries")

    observed_at = datetime.now(timezone.utc).isoformat()
    me = request_json(f"{API}/users/me", token)
    user = (me or {}).get("data", {})
    records: list[dict] = []
    errors = []

    for item in actors:
        if not isinstance(item, dict):
            errors.append("An actor entry must be an object")
            continue
        actor_id = str(item.get("actor_id", "")).strip()
        if not actor_id:
            errors.append("An actor entry is missing actor_id")
            continue
        max_items = int(item.get("max_items", 100))
        if not 1 <= max_items <= MAX_ITEMS_PER_ACTOR:
            errors.append(f"{actor_id}: max_items must be between 1 and {MAX_ITEMS_PER_ACTOR}")
            continue
        actor_input = item.get("input", {})
        if not isinstance(actor_input, dict):
            errors.append(f"{actor_id}: input must be a JSON object")
            continue
        try:
            encoded_id = urllib.parse.quote(actor_id, safe="~")
            url = f"{API}/acts/{encoded_id}/run-sync-get-dataset-items?clean=true&format=json&limit={max_items}"
            items_out = request_json(url, token, method="POST", payload=actor_input)
            if not isinstance(items_out, list):
                raise ValueError("Actor response was not a JSON array")
            records.extend(normalize_public_records(actor_id, items_out, item.get("field_map")))
        except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError, ValueError) as exc:
            errors.append(f"{actor_id}: {type(exc).__name__}: {exc}")

    snapshot = {
        "schema_version": "1.0.0",
        "status": "partial" if errors else ("awaiting_actor_configuration" if not actors else "success"),
        "generated_at": observed_at,
        "provider": "Apify",
        "publication_policy": "allowlisted_metadata_only",
        "raw_datasets_published": False,
        "actors": [{"actor_id": str(a.get("actor_id", ""))} for a in actors if isinstance(a, dict)],
        "records": records[:MAX_ACTORS * MAX_ITEMS_PER_ACTOR],
        "note": "Only allowlisted metadata fields are published. Verify each source and publication permission before relying on records.",
    }
    write_json(LATEST, snapshot)
    status = {
        "provider": "Apify",
        "connected": True,
        "observed_at": observed_at,
        "account_username": user.get("username"),
        "configured_actor_count": len(actors),
        "published_record_count": len(snapshot["records"]),
        "failed_actor_count": len(errors),
        "state": "connected_no_actors_configured" if not actors else ("partial" if errors else "success"),
        "errors": errors,
    }
    write_json(STATUS, status)
    print(f"Apify account authenticated: {bool(user)}")
    print(f"Configured actors: {len(actors)}; published metadata records: {len(snapshot['records'])}; failed: {len(errors)}")
    if errors:
        print("One or more actor runs failed; inspect the status JSON without exposing credentials.")
        return 1
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError, json.JSONDecodeError, ValueError) as exc:
        print(f"ERROR: {type(exc).__name__}: {exc}")
        raise SystemExit(1)
