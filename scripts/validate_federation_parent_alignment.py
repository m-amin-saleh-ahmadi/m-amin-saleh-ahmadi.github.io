#!/usr/bin/env python3
"""Check that the read-only federation index matches the canonical fractal tree."""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
tree_doc = json.loads((root / "data/network-tree.json").read_text(encoding="utf-8"))
index = json.loads((root / "data/federation-node-index.json").read_text(encoding="utf-8"))

by_repository = {}
parent_by_id = {}
seen = set()

def walk(node, parent=None):
    node_id = node.get("id")
    if not node_id or node_id in seen:
        raise SystemExit(f"Missing or duplicate canonical tree ID: {node_id}")
    seen.add(node_id)
    if parent is not None:
        parent_by_id[node_id] = parent
    repository = node.get("repository")
    if repository:
        if repository in by_repository:
            raise SystemExit(f"Repository appears more than once in canonical tree: {repository}")
        by_repository[repository] = node
    for child in node.get("children", []):
        walk(child, node_id)

walk(tree_doc["root"])
nodes = index.get("nodes", [])
ids = [node.get("node_id") for node in nodes]
if len(ids) != len(set(ids)):
    raise SystemExit("Duplicate federation node IDs")
if set(ids) != {"fractal-core", "rd", "risk", "mhrp", "qc", "cee"}:
    raise SystemExit(f"Unexpected federation node inventory: {sorted(ids)}")

for node in nodes:
    repository = node.get("repository")
    canonical = by_repository.get(repository)
    if canonical is None:
        raise SystemExit(f"Federation repository missing from canonical tree: {repository}")
    if canonical.get("id") != node.get("node_id"):
        raise SystemExit(f"Node identity mismatch for repository {repository}")
    expected_parent = parent_by_id.get(node["node_id"])
    if expected_parent != node.get("parent"):
        raise SystemExit(
            f"Parent mismatch for {node['node_id']}: index={node.get('parent')!r}, tree={expected_parent!r}"
        )
    descriptor_file = "federation-node.json" if node.get("node_id") == "mhrp" else "masa-node.json"
    expected_descriptor = node.get("url", "").rstrip("/") + "/data/" + descriptor_file
    if node.get("descriptor_url") != expected_descriptor:
        raise SystemExit(f"Descriptor URL mismatch for {node['node_id']}")

print(f"Federation parent alignment passed: {len(nodes)} indexed nodes match canonical tree identities and parents.")
