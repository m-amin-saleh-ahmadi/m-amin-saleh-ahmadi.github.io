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
social = data.get("social_channels", [])
social_ids = set()
for item in social:
    for key in ("id", "name", "platform", "url", "scope", "write_readiness"):
        assert item.get(key), f"Missing {key} in social channel record: {item}"
    assert item["id"] not in social_ids, f"Duplicate social channel id: {item['id']}"
    social_ids.add(item["id"])
    parsed = urlparse(item["url"])
    assert parsed.scheme == "https", f"Social channel URL must use HTTPS: {item['id']}"
brands = data.get("brand_branches", [])
brand_ids = set()
for item in brands:
    assert item.get("id") and item["id"] not in brand_ids, f"Missing or duplicate brand id: {item}"
    brand_ids.add(item["id"])
    assert item.get("site_ids") and item.get("channel_ids"), f"Brand routing is incomplete: {item['id']}"
    assert set(item["site_ids"]).issubset(ids), f"Unknown site id in brand: {item['id']}"
    assert set(item["channel_ids"]).issubset(social_ids), f"Unknown channel id in brand: {item['id']}"
assert data.get("routing_rules", {}).get("hosting") == "GitHub Pages only.", "GitHub Pages-only hosting rule missing"
print(f"Network registry valid: {len(sites)} sites, {len(capabilities)} workspaces, {len(social)} channel leaves, {len(brands)} brand branches.")
