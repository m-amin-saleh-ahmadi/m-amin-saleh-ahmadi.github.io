#!/usr/bin/env python3
"""Run configured Apify Actors; publish only explicitly allowlisted metadata."""
import json, os, sys, time
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import quote
import requests

ROOT = Path(__file__).resolve().parent
CFG = json.loads((ROOT / "actors.json").read_text(encoding="utf-8"))
OUT = ROOT / "data" / "latest.json"
TOKEN = os.environ.get("APIFY_TOKEN", "").strip()
S = requests.Session()
S.headers.update({"Authorization": f"Bearer {TOKEN}", "Accept": "application/json", "Content-Type": "application/json"})
API = "https://api.apify.com/v2"
END = {"SUCCEEDED", "FAILED", "ABORTED", "TIMED-OUT"}

def call(method, path, **kw):
    r = S.request(method, API + path, timeout=60, **kw)
    if r.status_code >= 400:
        raise RuntimeError(f"Apify API {r.status_code}: {r.text[:1000]}")
    return r.json() if r.content else {}

def clean_item(item, fields, actor_id):
    row = {"actor_id": actor_id}
    for key in fields:
        val = item.get(key)
        if isinstance(val, (str, int, float, bool)) and val not in ("", None):
            row[key] = val[:1000] if isinstance(val, str) else val
    for key in ("url", "displayedUrl"):
        if key in row and not str(row[key]).startswith(("https://", "http://")):
            row.pop(key, None)
    if not any(k in row for k in ("title", "url", "name")):
        return None
    return row

def main():
    if not TOKEN:
        raise RuntimeError("Missing APIFY_TOKEN GitHub Actions secret.")
    me = call("GET", "/users/me")
    defaults = CFG.get("defaults", {})
    result = {
        "schema_version": "1.0.0",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "provider": "Apify",
        "account": {"username": me.get("username"), "id": me.get("id")},
        "publication_policy": "allowlisted_metadata_only",
        "raw_datasets_published": False,
        "actors": [], "records": []
    }
    for actor in CFG.get("actors", []):
        if actor.get("enabled") is not True:
            continue
        aid = actor["actor_id"]
        if actor.get("review_required") and actor.get("privacy_reviewed") is not True:
            result["actors"].append({"actor_id": aid, "status": "skipped", "reason": "Privacy/compliance review required"})
            continue
        inp = actor.get("input")
        if not isinstance(inp, dict) or not inp:
            result["actors"].append({"actor_id": aid, "status": "skipped", "reason": "Actor input is empty; add the exact Store input schema"})
            continue
        cap = float(actor.get("max_total_charge_usd", defaults.get("max_total_charge_usd", 0.25)))
        max_items = int(actor.get("max_items", defaults.get("max_items", 25)))
        slug = quote(aid.replace("/", "~"), safe="~")
        run = call("POST", f"/acts/{slug}/runs", params={"maxTotalChargeUsd": cap, "maxItems": max_items}, json=inp)
        run_id = run["id"]
        deadline = time.time() + int(defaults.get("run_timeout_seconds", 300))
        status = run.get("status", "READY")
        while status not in END and time.time() < deadline:
            time.sleep(5)
            run = call("GET", f"/actor-runs/{quote(run_id, safe='')}")
            status = run.get("status", "UNKNOWN")
        entry = {"actor_id": aid, "run_id": run_id, "status": status, "max_total_charge_usd": cap, "max_items_guard": max_items, "dataset_item_count": 0}
        if status == "SUCCEEDED" and run.get("defaultDatasetId"):
            items = call("GET", f"/datasets/{quote(run['defaultDatasetId'], safe='')}/items",
                         params={"format":"json","limit":int(defaults.get("dataset_limit",100)),"clean":"true"})
            if isinstance(items, list):
                entry["dataset_item_count"] = len(items)
                for item in items:
                    if isinstance(item, dict):
                        row = clean_item(item, actor.get("public_fields", []), aid)
                        if row:
                            result["records"].append(row)
        result["actors"].append(entry)
    seen, unique = set(), []
    for row in result["records"]:
        key = row.get("url") or (row.get("actor_id"), row.get("title") or row.get("name"))
        if key not in seen:
            seen.add(key); unique.append(row)
    result["records"] = unique
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Completed {len(result['actors'])} actor entries; {len(unique)} allowlisted records.")
if __name__ == "__main__":
    try: main()
    except Exception as e:
        print(f"Apify ingestion error: {e}", file=sys.stderr); raise
