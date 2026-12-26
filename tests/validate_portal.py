#!/usr/bin/env python3
"""Fast structural gate for the public M.A.S.A. root website."""
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REQUIRED_FILES = (
    "index.html",
    "sites.html",
    "data-hub.html",
    "open-data-api-lab.html",
    "github-platform.html",
)
EXPECTED_NAV = (
    "./", "./R-D/", "./Risk/", "./QC/", "./CEE/",
    "./MHRP/", "./Fractal/", "./data-hub.html",
    "./github-platform.html",
)

class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.hrefs = set()
        self.html_lang = None
    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == "a" and values.get("href"):
            self.hrefs.add(values["href"])
        if tag == "html":
            self.html_lang = values.get("lang")

for rel in REQUIRED_FILES:
    path = ROOT / rel
    if not path.is_file() or path.stat().st_size == 0:
        raise SystemExit(f"Missing or empty required portal file: {rel}")

parser = Links()
parser.feed((ROOT / "sites.html").read_text(encoding="utf-8"))
if parser.html_lang != "en":
    raise SystemExit("sites.html must declare lang=en")
missing = sorted(set(EXPECTED_NAV) - parser.hrefs)
if missing:
    raise SystemExit("Missing website-directory navigation links: " + ", ".join(missing))

dashboard = (ROOT / "github-platform.html").read_text(encoding="utf-8")
for required in ("R-D/actions", "Risk/actions", "QC/actions", "CEE/actions", "MHRP/actions", "GITHUB_PLATFORM_OPERATING_MODEL.md"):
    if required not in dashboard:
        raise SystemExit(f"Missing platform dashboard reference: {required}")

print(f"Portal structural validation passed: {len(REQUIRED_FILES)} required pages, {len(EXPECTED_NAV)} navigation targets.")
