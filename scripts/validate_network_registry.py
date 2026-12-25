#!/usr/bin/env python3
"""Validate the canonical M.A.S.A. network registry."""
import json
from pathlib import Path
from urllib.parse import urlparse

path = Path("data/network-registry.json")
data = json.loads(path.read_text(encoding="utf-8"))
assert data.get("schema_version"), "schema_version is required"
sites = data.get("sites")
assert isinstance(sites, list) and len(sites) >= 7, "At least seven network sites are required"
ids, urls, repos = set(), set(), set()
for item in sites:
    for key in ("id", "name", "short", "url", "repository", "scope", "tags"):
        assert item.get(key), f"Missing {key} in site record: {item}"
    assert item["id"] not in ids, f"Duplicate site id: {item['id']}"
    ids.add(item["id"])
    parsed = urlparse(item["url"])
    assert parsed.scheme == "https" and parsed.netloc == "m-amin-saleh-ahmadi.github.io", f"Unexpected site URL: {item['url']}"
    assert item["url"] not in urls, f"Duplicate canonical URL: {item['url']}"
    urls.add(item["url"])
    assert "/" in item["repository"], f"Invalid repository: {item['repository']}"
    repos.add(item["repository"])
    assert isinstance(item["tags"], list) and item["tags"], f"Tags must be a non-empty list: {item['id']}"
capabilities = data.get("capabilities", [])
cap_ids = set()
for item in capabilities:
    assert item.get("id") and item["id"] not in cap_ids, f"Missing or duplicate capability id: {item}"
    cap_ids.add(item["id"])
    parsed = urlparse(item.get("url", ""))
    assert parsed.scheme == "https" and parsed.netloc == "m-amin-saleh-ahmadi.github.io", f"Unexpected capability URL: {item}"
print(f"Network registry valid: {len(sites)} sites, {len(capabilities)} workspaces.")
