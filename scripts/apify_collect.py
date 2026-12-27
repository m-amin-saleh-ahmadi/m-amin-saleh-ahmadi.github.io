#!/usr/bin/env python3
"""Run explicitly configured Apify actors and publish bounded public JSON snapshots."""
from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONFIG = ROOT / "data/apify/actors.json"
LATEST = ROOT / "data/apify/latest.json"
STATUS = ROOT / "data/apify/status.json"
API = "https://api.apify.com/v2"
MAX_ACTORS = 10
MAX_ITEMS_PER_ACTOR = 500
TIMEOUT_SECONDS = 300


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
            "User-Agent": "MASA-Apify-GitHub-Actions/1.0",
        },
    )
    with urllib.request.urlopen(req, timeout=TIMEOUT_SECONDS) as response:
        raw = response.read()
        return json.loads(raw.decode("utf-8")) if raw else None


def write_json(path: Path, value: dict):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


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
    results = []
    errors = []

    for item in actors:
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
            results.append({
                "actor_id": actor_id,
                "item_count": len(items_out),
                "items": items_out,
            })
        except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError, ValueError) as exc:
            errors.append(f"{actor_id}: {type(exc).__name__}: {exc}")

    snapshot = {
        "schema_version": 1,
        "provider": "Apify",
        "observed_at": observed_at,
        "account": {
            "username": user.get("username"),
            "id": user.get("id"),
        },
        "actor_count": len(actors),
        "successful_actor_count": len(results),
        "failed_actor_count": len(errors),
        "results": results,
        "errors": errors,
        "publication_notice": "This file is public. Configure only non-sensitive, publication-approved actor outputs.",
    }
    write_json(LATEST, snapshot)
    status = {
        "provider": "Apify",
        "connected": True,
        "observed_at": observed_at,
        "configured_actor_count": len(actors),
        "successful_actor_count": len(results),
        "failed_actor_count": len(errors),
        "state": "connected_no_actors_configured" if not actors else ("partial" if errors else "success"),
    }
    write_json(STATUS, status)
    print(f"Apify account authenticated: {bool(user)}")
    print(f"Configured actors: {len(actors)}; successful: {len(results)}; failed: {len(errors)}")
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
