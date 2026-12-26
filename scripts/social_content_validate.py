#!/usr/bin/env python3
"""Platform-neutral validation for M.A.S.A. social content records."""
from __future__ import annotations
import json, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
REGISTRY = ROOT / "content/social/platform-registry.json"
ID_RE = re.compile(r"^[a-z0-9][a-z0-9._-]{2,95}$")
PLATFORMS = {"linkedin","mastodon","substack","bluesky","instagram","tiktok","youtube","telegram","github-pages"}
STATES = {"discovered","researched","drafted","validated","approved","queued","scheduled","published","needs_review","blocked","failed","rejected"}

def validate(item: dict) -> list[str]:
    e=[]
    if not isinstance(item,dict): return ["root must be a JSON object"]
    cid=item.get("content_id","")
    if not isinstance(cid,str) or not ID_RE.fullmatch(cid): e.append("content_id must be 3-96 lowercase safe characters")
    if item.get("schema_version") != 1: e.append("schema_version must equal 1")
    if item.get("state") not in STATES: e.append("state must be a recognized lifecycle state")
    if not isinstance(item.get("title"),str) or not item["title"].strip(): e.append("title is required")
    if not isinstance(item.get("sources"),list) or not item["sources"]: e.append("at least one primary source is required")
    else:
        for i,s in enumerate(item["sources"]):
            if not isinstance(s,dict) or not str(s.get("url","")).startswith("https://"):
                e.append(f"sources[{i}].url must be HTTPS")
    variants=item.get("variants")
    if not isinstance(variants,dict) or not variants: e.append("variants must contain at least one platform derivative")
    else:
        for platform,v in variants.items():
            if platform not in PLATFORMS: e.append(f"unsupported platform: {platform}"); continue
            if not isinstance(v,dict): e.append(f"{platform} variant must be an object"); continue
            if v.get("state","drafted") not in STATES: e.append(f"{platform}.state is invalid")
            if not isinstance(v.get("text",""),str): e.append(f"{platform}.text must be a string")
            media=v.get("media",[])
            if not isinstance(media,list): e.append(f"{platform}.media must be a list"); continue
            for j,a in enumerate(media):
                if not isinstance(a,dict): e.append(f"{platform}.media[{j}] must be an object"); continue
                if not str(a.get("url","")).startswith("https://") and not str(a.get("path","")).startswith("content/social/assets/"):
                    e.append(f"{platform}.media[{j}] needs an HTTPS URL or repository asset path")
                for field in ("creator","source_url","license"):
                    if not str(a.get(field,"")).strip(): e.append(f"{platform}.media[{j}].{field} is required")
                if a.get("source_url") and not str(a["source_url"]).startswith("https://"): e.append(f"{platform}.media[{j}].source_url must be HTTPS")
            if platform in {"instagram","tiktok","youtube"} and not media and v.get("state") in {"approved","queued","scheduled","published"}:
                e.append(f"{platform} visual publication requires media")
            if v.get("state") in {"approved","queued","scheduled","published"} and not v.get("profile_id"):
                e.append(f"{platform} publishable variant requires exact profile_id")
    if item.get("academic_or_university_related") is True:
        allowed={"United States","Australia","New Zealand"}
        country=item.get("institution_country")
        if country not in allowed: e.append("academic content is restricted to United States, Australia, or New Zealand")
    if item.get("auto_publish") is True and item.get("risk_class") not in {"routine","low"}:
        e.append("auto_publish is allowed only for routine/low risk content")
    return e

def main():
    if len(sys.argv)!=2:
        print("Usage: python scripts/social_content_validate.py <content-item.json>",file=sys.stderr); return 2
    path=Path(sys.argv[1])
    try: item=json.loads(path.read_text(encoding="utf-8"))
    except Exception as ex: print(f"ERROR: cannot read JSON: {ex}",file=sys.stderr); return 2
    errors=validate(item)
    if errors:
        print("\n".join("ERROR: "+x for x in errors),file=sys.stderr); return 1
    print(f"VALID: {item['content_id']} | variants={','.join(item['variants'])}")
    return 0
if __name__=="__main__": raise SystemExit(main())
