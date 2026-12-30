#!/usr/bin/env python3
"""Build the public Atom feed from explicitly published M.A.S.A. articles only.

Drafts, discovery records and unpublished research are intentionally excluded.
Run: python scripts/build_atom_feed.py
Check: python scripts/build_atom_feed.py --check
"""
from __future__ import annotations

import argparse
import json
import sys
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "data" / "published-research-items.json"
OUTPUT = ROOT / "daily-research-feed.xml"
FEED_URL = "https://m-amin-saleh-ahmadi.github.io/daily-research-feed.xml"
NEWS_URL = "https://m-amin-saleh-ahmadi.github.io/daily-research-news.html"
NS = "http://www.w3.org/2005/Atom"
ET.register_namespace("", NS)


def tag(name: str) -> str:
    return f"{{{NS}}}{name}"


def parse_date(value: str) -> datetime:
    parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if parsed.tzinfo is None:
        raise ValueError(f"Date must include timezone: {value}")
    return parsed.astimezone(timezone.utc)


def valid_https(value: str) -> bool:
    parsed = urlparse(value)
    return parsed.scheme == "https" and bool(parsed.netloc)


def build() -> bytes:
    data = json.loads(MANIFEST.read_text(encoding="utf-8"))
    if data.get("schema_version") != "1.0.0":
        raise ValueError("Unsupported published-items manifest schema")
    items = data.get("items")
    if not isinstance(items, list):
        raise ValueError("Manifest items must be a list")

    seen = set()
    prepared = []
    now = datetime.now(timezone.utc)
    for item in items:
        for field in ("id", "title", "url", "published", "summary"):
            if not isinstance(item.get(field), str) or not item[field].strip():
                raise ValueError(f"Missing required field: {field}")
        if not valid_https(item["id"]) or not valid_https(item["url"]):
            raise ValueError("Entry ID and URL must be absolute HTTPS URLs")
        if item["id"] in seen:
            raise ValueError(f"Duplicate Atom entry ID: {item['id']}")
        seen.add(item["id"])
        published = parse_date(item["published"])
        if published > now:
            raise ValueError(f"Future-dated published item: {item['id']}")
        prepared.append((published, item))

    prepared.sort(key=lambda pair: pair[0], reverse=True)
    latest = prepared[0][0] if prepared else datetime(1970, 1, 1, tzinfo=timezone.utc)
    feed = ET.Element(tag("feed"))
    ET.SubElement(feed, tag("title")).text = "M.A.S.A. Daily Research & Engineering Brief"
    ET.SubElement(feed, tag("id")).text = FEED_URL
    ET.SubElement(feed, tag("updated")).text = latest.isoformat(timespec="seconds").replace("+00:00", "Z")
    ET.SubElement(feed, tag("link"), {"href": NEWS_URL, "rel": "alternate", "type": "text/html"})
    ET.SubElement(feed, tag("link"), {"href": FEED_URL, "rel": "self", "type": "application/atom+xml"})
    author = ET.SubElement(feed, tag("author"))
    ET.SubElement(author, tag("name")).text = "M.A.S.A. Engineering Intelligence"

    for published, item in prepared:
        entry = ET.SubElement(feed, tag("entry"))
        ET.SubElement(entry, tag("title")).text = item["title"]
        ET.SubElement(entry, tag("id")).text = item["id"]
        ET.SubElement(entry, tag("updated")).text = published.isoformat(timespec="seconds").replace("+00:00", "Z")
        ET.SubElement(entry, tag("published")).text = published.isoformat(timespec="seconds").replace("+00:00", "Z")
        ET.SubElement(entry, tag("link"), {"href": item["url"], "rel": "alternate"})
        ET.SubElement(entry, tag("summary"), {"type": "text"}).text = item["summary"]
        for category in item.get("categories", []):
            ET.SubElement(entry, tag("category"), {"term": str(category)})

    ET.indent(feed, space="  ")
    return ET.tostring(feed, encoding="utf-8", xml_declaration=True) + b"\n"


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="fail if the committed XML differs from the manifest")
    args = parser.parse_args()
    expected = build()
    if args.check:
        if not OUTPUT.exists() or OUTPUT.read_bytes() != expected:
            print("Atom feed is stale: regenerate daily-research-feed.xml from the published-items manifest.", file=sys.stderr)
            return 1
        ET.fromstring(expected)
        print("Atom feed is valid and synchronized with the published-items manifest.")
        return 0
    OUTPUT.write_bytes(expected)
    ET.fromstring(expected)
    print(f"Generated {OUTPUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
