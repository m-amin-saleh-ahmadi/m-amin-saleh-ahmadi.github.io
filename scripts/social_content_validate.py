#!/usr/bin/env python3
"""Policy-aware validation for M.A.S.A. fractal social content records."""
from __future__ import annotations
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REGISTRY = ROOT / "content/social/platform-registry.json"
ID_RE = re.compile(r"^[a-z0-9][a-z0-9._-]{2,95}$")
PLATFORMS = {"linkedin", "mastodon", "substack", "bluesky", "instagram", "tiktok", "youtube", "telegram", "github-pages"}
STATES = {"discovered", "researched", "drafted", "validated", "approved", "queued", "scheduled", "published", "needs_review", "blocked", "failed", "rejected"}
PUBLISHABLE = {"queued", "scheduled", "published"}
VISUAL_REQUIRED = {"instagram", "tiktok", "youtube"}
SAFE_RISKS = {"routine", "low"}
ACADEMIC_COUNTRIES = {"United States", "Australia", "New Zealand"}

def load_registry() -> dict:
    try:
        return json.loads(REGISTRY.read_text(encoding="utf-8"))
    except Exception as exc:
        raise ValueError(f"cannot load platform registry: {exc}") from exc

def validate(item: dict, registry: dict | None = None) -> list[str]:
    errors: list[str] = []
    if not isinstance(item, dict):
        return ["root must be a JSON object"]
    registry = registry if registry is not None else load_registry()
    platforms = registry.get("platforms", {})
    cid = item.get("content_id", "")
    if not isinstance(cid, str) or not ID_RE.fullmatch(cid):
        errors.append("content_id must be 3-96 lowercase safe characters")
    if item.get("schema_version") != 1:
        errors.append("schema_version must equal 1")
    if item.get("state") not in STATES:
        errors.append("state must be a recognized lifecycle state")
    for field in ("title", "brand", "site", "language", "claim_summary"):
        if not isinstance(item.get(field), str) or not item[field].strip():
            errors.append(f"{field} is required")
    if item.get("risk_class") not in {"routine", "low", "moderate", "high", "critical"}:
        errors.append("risk_class must be routine, low, moderate, high or critical")
    if not isinstance(item.get("sources"), list) or not item["sources"]:
        errors.append("at least one primary source is required")
    else:
        for i, source in enumerate(item["sources"]):
            if not isinstance(source, dict) or not str(source.get("url", "")).startswith("https://"):
                errors.append(f"sources[{i}].url must be HTTPS")
            elif not source.get("source_type"):
                errors.append(f"sources[{i}].source_type is required")
    fingerprint = item.get("duplicate_fingerprint")
    if not isinstance(fingerprint, str) or not fingerprint.strip():
        errors.append("duplicate_fingerprint is required for cross-platform deduplication")
    if item.get("academic_or_university_related") is True:
        if item.get("institution_country") not in ACADEMIC_COUNTRIES:
            errors.append("academic content is restricted to United States, Australia, or New Zealand")
    if item.get("auto_publish") is True and item.get("risk_class") not in SAFE_RISKS:
        errors.append("auto_publish is allowed only for routine/low risk content")
    variants = item.get("variants")
    if not isinstance(variants, dict) or not variants:
        errors.append("variants must contain at least one platform derivative")
        return errors
    for platform, variant in variants.items():
        if platform not in PLATFORMS:
            errors.append(f"unsupported platform: {platform}")
            continue
        if not isinstance(variant, dict):
            errors.append(f"{platform} variant must be an object")
            continue
        state = variant.get("state", "drafted")
        if state not in STATES:
            errors.append(f"{platform}.state is invalid")
        if not isinstance(variant.get("text", ""), str):
            errors.append(f"{platform}.text must be a string")
        media = variant.get("media", [])
        if not isinstance(media, list):
            errors.append(f"{platform}.media must be a list")
            continue
        for index, asset in enumerate(media):
            if not isinstance(asset, dict):
                errors.append(f"{platform}.media[{index}] must be an object")
                continue
            url = asset.get("url", "")
            path = asset.get("path", "")
            if not (isinstance(url, str) and url.startswith("https://")) and not (isinstance(path, str) and path.startswith("content/social/assets/") and ".." not in Path(path).parts):
                errors.append(f"{platform}.media[{index}] needs an HTTPS URL or safe repository asset path")
            for field in ("creator", "source_url", "license", "attribution", "alt_text"):
                if not isinstance(asset.get(field), str) or not asset[field].strip():
                    errors.append(f"{platform}.media[{index}].{field} is required")
            if asset.get("source_url") and not str(asset["source_url"]).startswith("https://"):
                errors.append(f"{platform}.media[{index}].source_url must be HTTPS")
        needs_media = platform in VISUAL_REQUIRED or item.get("image_required") is True
        if needs_media and state in {"approved", *PUBLISHABLE} and not media:
            errors.append(f"{platform} approved/queued/scheduled/published visual content requires media")
        if state in {"approved", *PUBLISHABLE}:
            profile_id = variant.get("profile_id")
            if not isinstance(profile_id, str) or not profile_id:
                errors.append(f"{platform} publishable variant requires exact profile_id")
            else:
                registered = platforms.get(platform, {}).get("profiles", [])
                known_ids = {profile.get("id") for profile in registered if isinstance(profile, dict)}
                if profile_id not in known_ids:
                    errors.append(f"{platform}.profile_id is not present in the platform registry")
        if state in PUBLISHABLE:
            readiness = platforms.get(platform, {}).get("status")
            if readiness not in {"ready", "publish_ready", "canonical"}:
                errors.append(f"{platform} cannot enter {state}: registry status is {readiness!r}, not publish-ready")
    return errors

def main() -> int:
    if len(sys.argv) != 2:
        print("Usage: python scripts/social_content_validate.py <content-item.json>", file=sys.stderr)
        return 2
    path = Path(sys.argv[1])
    try:
        item = json.loads(path.read_text(encoding="utf-8"))
        registry = load_registry()
    except Exception as exc:
        print(f"ERROR: cannot read input/registry: {exc}", file=sys.stderr)
        return 2
    errors = validate(item, registry)
    if errors:
        print("\n".join("ERROR: " + error for error in errors), file=sys.stderr)
        return 1
    print(f"VALID: {item['content_id']} | variants={','.join(item['variants'])}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
