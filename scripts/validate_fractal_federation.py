#!/usr/bin/env python3
"""Validate the M.A.S.A. fractal federation's typed topology and data-flow model."""
import json
import sqlite3
from pathlib import Path

model = json.loads(Path("data/fractal-flow-model.json").read_text(encoding="utf-8"))
assert model.get("schema_version") == "1.0.0"
nodes = model.get("nodes", [])
ids = [n.get("id") for n in nodes]
assert len(ids) == len(set(ids)), "Duplicate node IDs"
known = set(ids)
patterns = {p["id"]: p for p in model.get("patterns", [])}
required = {"branching-tree", "capillary-mesh", "river-pipeline", "respiratory-loop", "leaf-venation", "mycelial-mesh", "neural-control-plane", "delta-branching", "recursive-navigation", "engineering-calculation-contract"}
assert required.issubset(patterns), f"Missing patterns: {required - set(patterns)}"
tree = patterns["branching-tree"]["parent_child_edges"]
parents = {}
for parent, child in tree:
    assert parent in known and child in known, f"Unknown tree endpoint: {parent}->{child}"
    assert child not in parents, f"Node has multiple tree parents: {child}"
    parents[child] = parent
root = patterns["branching-tree"]["root"]
assert root in known
tree_nodes = {root} | set(parents) | {child for _, child in tree}
for node in tree_nodes - {root}:
    assert node in parents, f"Unattached tree node: {node}"
    seen = set()
    cur = node
    while cur != root:
        assert cur not in seen, f"Tree cycle at {cur}"
        seen.add(cur)
        assert cur in parents, f"Node {cur} does not reach root"
        cur = parents[cur]
for edge in patterns["capillary-mesh"]["edges"]:
    assert edge["from"] in known and edge["to"] in known, f"Unknown capillary endpoint: {edge}"
    assert edge.get("relation") and edge.get("mode"), f"Unspecified capillary relation: {edge}"
river = patterns["river-pipeline"]["stages"]
assert len(river) >= 5 and all(s.get("nodes") for s in river), "River pipeline stages are incomplete"
assert all(n in known for s in river for n in s["nodes"]), "Unknown river-stage node"
resp = patterns["respiratory-loop"]
assert resp.get("inhalation") and resp.get("exhalation") and resp.get("renewal"), "Respiratory loop requires inhale, exhale and renewal"
assert all(n in known for n in resp["inhalation"] + resp["exhalation"] + resp["renewal"]), "Unknown respiratory-loop node"

# Validate the single canonical repository tree and complete GitHub inventory.
tree_doc = json.loads(Path("data/network-tree.json").read_text(encoding="utf-8"))
assert tree_doc.get("schema_version") == "1.0.0"
assert tree_doc["root"]["id"] == root, "Canonical repository tree and flow model must share the same singular root ID"
repo_nodes = {}
tree_ids = set()
def walk_tree(node):
    node_id = node.get("id")
    assert node_id and node_id not in tree_ids, f"Missing or duplicate repository-tree node ID: {node_id}"
    tree_ids.add(node_id)
    assert node_id in known, f"Canonical tree node is missing from flow model: {node_id}"
    repository = node.get("repository")
    if repository:
        assert repository not in repo_nodes, f"Repository appears more than once in canonical tree: {repository}"
        repo_nodes[repository] = node
    for child in node.get("children", []):
        walk_tree(child)
walk_tree(tree_doc["root"])
canonical_edges = set()
def collect_canonical_edges(node):
    for child in node.get("children", []):
        canonical_edges.add((node["id"], child["id"]))
        collect_canonical_edges(child)
collect_canonical_edges(tree_doc["root"])
assert canonical_edges == set(map(tuple, tree)), "Canonical website tree and flow-model branching edges must match exactly"
required_repositories = {
    "m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io",
    "m-amin-saleh-ahmadi/R-D",
    "m-amin-saleh-ahmadi/Risk",
    "m-amin-saleh-ahmadi/MHRP",
    "m-amin-saleh-ahmadi/QC",
    "m-amin-saleh-ahmadi/CEE",
    "m-amin-saleh-ahmadi/masa-engineering-platform",
    "m-amin-saleh-ahmadi/n8n-automation",
    "m-amin-saleh-ahmadi/m-amin-saleh-ahmadi",
    "m-amin-saleh-ahmadi/m-amin-saleh-ahmadi-github.io",
}
assert set(repo_nodes) == required_repositories, (
    f"GitHub repository inventory mismatch. Missing={required_repositories - set(repo_nodes)}, "
    f"unexpected={set(repo_nodes) - required_repositories}"
)
assert repo_nodes["m-amin-saleh-ahmadi/masa-engineering-platform"].get("status") == "prototype-private"
assert repo_nodes["m-amin-saleh-ahmadi/n8n-automation"].get("status") == "private-template"
assert repo_nodes["m-amin-saleh-ahmadi/m-amin-saleh-ahmadi"].get("status") == "empty-reserved"
assert repo_nodes["m-amin-saleh-ahmadi/m-amin-saleh-ahmadi-github.io"].get("status") == "empty-reserved"

# Validate the versioned declarative agent skill registry and its graph/search integration.
skills_doc = json.loads(Path("data/agent-skills.json").read_text(encoding="utf-8"))
agent_system = json.loads(Path("data/agent-system.json").read_text(encoding="utf-8"))
network_graph = json.loads(Path("data/network-reference-graph.json").read_text(encoding="utf-8"))
network_registry = json.loads(Path("data/network-registry.json").read_text(encoding="utf-8"))

# Validate the canonical root descriptor and singular federation node index.
root_node = json.loads(Path("data/masa-node.json").read_text(encoding="utf-8"))
node_index = json.loads(Path("data/federation-node-index.json").read_text(encoding="utf-8"))
assert root_node.get("node_id") == "fractal-core" and root_node.get("parent") is None
assert root_node.get("repository") == "m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io"
assert root_node.get("federation_contract", {}).get("contract_version") == "1.0.0"
assert root_node["federation_contract"]["identity"]["node_id"] == "fractal-core"
assert root_node["federation_contract"]["topology"]["ownership"] == "single-parent-tree"
assert root_node["federation_contract"]["interoperability"]["result_envelope"] == "M.A.S.A.-Result-Envelope-v2"
assert root_node["federation_contract"]["governance"]["cross_node_write"] == "disabled-by-default"
assert root_node["federation_contract"]["cognition"]["feedback"].find("no automatic") >= 0
assert node_index.get("contract_version") == "1.0.0"
node_ids = [node.get("node_id") for node in node_index.get("nodes", [])]
assert len(node_ids) == len(set(node_ids)), "Duplicate federation node-index IDs"
assert set(node_ids) == {"fractal-core", "rd", "risk", "mhrp", "qc", "cee"}
for node in node_index["nodes"]:
    assert node.get("repository") and node.get("url") and node.get("descriptor_url")
    expected_descriptor = node["url"].rstrip("/") + ("/data/federation-node.json" if node["node_id"] == "mhrp" else "/data/masa-node.json")
    assert node["descriptor_url"] == expected_descriptor, "Unexpected descriptor endpoint for " + node["node_id"] + ": " + node["descriptor_url"]
assert next(n for n in node_index["nodes"] if n["node_id"] == "fractal-core")["parent"] is None
assert all(n["parent"] is not None for n in node_index["nodes"] if n["node_id"] != "fractal-core")

# Verify that each registry parent is the actual parent in the canonical tree.
canonical_parent = {}
def map_canonical_parents(node, parent_id=None):
    node_id = node.get("id")
    assert node_id, "Canonical repository tree contains a node without an ID"
    canonical_parent[node_id] = parent_id
    for child in node.get("children", []):
        map_canonical_parents(child, node_id)
map_canonical_parents(tree_doc["root"])
for node in node_index["nodes"]:
    node_id = node["node_id"]
    repository = node["repository"]
    assert repository in repo_nodes, f"Federation node has no canonical repository-tree entry: {repository}"
    assert repo_nodes[repository]["id"] == node_id, f"Federation node ID differs from canonical tree: {repository}"
    assert node.get("parent") == canonical_parent.get(node_id), (
        f"Federation parent mismatch for {node_id}: index={node.get('parent')!r}, "
        f"canonical tree={canonical_parent.get(node_id)!r}"
    )
assert root_node["federation_contract"]["topology"].get("parent") is None
print("Federation parent alignment valid: all six node-index entries match the canonical repository tree.")
print(f"Singular federation index valid: {len(node_ids)} canonical nodes; node-contract v{node_index['contract_version']}.")


# Validate the singular cognitive module registry and semantic knowledge graph.
cognitive_registry = json.loads(Path("data/singular-cognitive-registry.json").read_text(encoding="utf-8"))
knowledge_graph = json.loads(Path("data/knowledge-graph.json").read_text(encoding="utf-8"))
cognitive_sites = cognitive_registry.get("sites", [])
site_ids = [site.get("id") for site in cognitive_sites]
assert len(site_ids) == len(set(site_ids)), "Duplicate cognitive site IDs"
assert set(site_ids) == {"main", "rd", "risk", "mhrp", "sde", "qc", "cee", "fractal"}
site_by_id = {site["id"]: site for site in cognitive_sites}
assert site_by_id["sde"]["parent"] == "mhrp", "SDE must remain a child of MHRP"
assert site_by_id["qc"]["repository"].endswith("/QC") and site_by_id["cee"]["repository"].endswith("/CEE")
module_keys = {f'{site["id"]}:{module}' for site in cognitive_sites for module in site.get("modules", [])}
assert len(module_keys) == sum(len(site.get("modules", [])) for site in cognitive_sites), "Duplicate module key"
assert set(cognitive_registry.get("module_contracts", {})) == module_keys, "Every specialist module requires one learning contract"
allowed_physics = set(cognitive_registry.get("learning", {}).get("physics_plugins", []))
for module_key, contract in cognitive_registry["module_contracts"].items():
    assert isinstance(contract.get("statistical"), list) and isinstance(contract.get("physics"), list)
    assert set(contract["physics"]).issubset(allowed_physics), f"Unregistered physics plugin in {module_key}"
    assert contract.get("learning_mode") and contract.get("profile_source")
deps = {key: set() for key in module_keys}
for source, target in cognitive_registry.get("dependencies", []):
    assert source in module_keys and target in module_keys, f"Unknown module dependency: {source}->{target}"
    deps[target].add(source)
remaining, visited = set(module_keys), set()
while remaining:
    ready = sorted(key for key in remaining if deps[key].issubset(visited))
    assert ready, "Cognitive module dependency graph contains a cycle"
    visited.update(ready)
    remaining.difference_update(ready)
for transfer in cognitive_registry.get("transfers", []):
    assert transfer.get("from") in site_by_id and transfer.get("to") in site_by_id
    assert transfer.get("relation") and transfer.get("data_class") and transfer.get("requirements")
assert not any(t["from"] == "qc" and t["to"] == "cee" and t["data_class"] != "public-generic-methods-only"
               for t in cognitive_registry["transfers"]), "QC project records must not flow into CEE"
graph_nodes = knowledge_graph.get("nodes", [])
graph_ids = [node.get("id") for node in graph_nodes]
assert len(graph_ids) == len(set(graph_ids)), "Duplicate knowledge graph node IDs"
known_graph_nodes = set(graph_ids)
assert set(site_ids).issubset(known_graph_nodes)
assert module_keys.issubset(known_graph_nodes), "Knowledge graph is missing specialist module nodes"
for edge in knowledge_graph.get("edges", []):
    assert edge.get("from") in known_graph_nodes and edge.get("to") in known_graph_nodes
    assert edge.get("relation") and edge.get("direction")
assert cognitive_registry.get("learning", {}).get("promotion", "").startswith("No automatic model promotion")
assert cognitive_registry.get("governance", {}).get("automatic_promotion") is False
print(f"Singular cognitive registry valid: {len(site_ids)} sites, {len(module_keys)} specialist modules, {len(knowledge_graph.get('edges', []))} typed graph edges.")
skills = skills_doc.get("skills", [])
skill_ids = [skill.get("id") for skill in skills]
assert skills_doc.get("policy", {}).get("executable_code") is False, "Agent skills must remain declarative"
assert len(skills) == 10 and len(skill_ids) == len(set(skill_ids)), "Expected ten unique declarative skills"
assert agent_system.get("skill_contract", {}).get("count") == len(skills), "Agent system skill count is out of sync"
assert "data/agent-skills.json" in agent_system.get("core", {}).get("registries", []), "Skill registry missing from agent core"
assert "data/agent-skills.json" in agent_system.get("search_engine", {}).get("index_sources", []), "Skill registry missing from search index"
allowed_tools = {"search_masa_network", "search_masa_sources", "search_masa_research", "search_masa_architecture", "search_masa_skills", "sde_project_workflow", "sde_decision_lab", "sde_pbd_matrix", "sde_load_takeoff", "masa_federation_publish"}
for skill in skills:
    required_skill_fields = {"id", "version", "title", "owner", "specialist_site", "intents", "required_inputs", "deliverables", "verification", "allowed_tools", "constraints"}
    assert required_skill_fields.issubset(skill), f"Incomplete skill contract: {skill.get('id')}"
    assert set(skill["allowed_tools"]).issubset(allowed_tools), f"Unapproved tool in skill: {skill['id']}"
    assert skill["required_inputs"] and skill["verification"] and skill["constraints"], f"Missing validation controls: {skill['id']}"
    assert "skill-" + skill["id"] in tree_ids, f"Skill missing from fractal tree: {skill['id']}"
assert {"autonomous-agent", "federated-search", "agent-skills"}.issubset(tree_ids), "Agent, search or skill-registry branch missing from fractal tree"
graph_ids = [node.get("id") for node in network_graph.get("nodes", [])]
assert len(graph_ids) == len(set(graph_ids)), "Duplicate network graph node IDs"
graph_known = set(graph_ids)
for edge in network_graph.get("edges", []):
    assert edge.get("from") in graph_known and edge.get("to") in graph_known, f"Unknown graph edge endpoint: {edge}"
capability_ids = {capability.get("id") for capability in network_registry.get("capabilities", [])}
assert {"autonomous-agent", "federated-site-search", "agent-skill-registry"}.issubset(capability_ids), "Agent/search/skills missing from network registry"
print(f"Agent registry valid: {len(skills)} declarative skills, {len(graph_ids)} graph nodes, {len(network_graph.get('edges', []))} graph edges.")
print(f"Fractal federation valid: {len(nodes)} flow nodes, {len(tree)} tree edges, {len(patterns['capillary-mesh']['edges'])} capillary edges, {len(patterns)} patterns; {len(repo_nodes)} unique GitHub repositories and {len(tree_ids)} canonical tree nodes.")


nav_pattern = patterns["recursive-navigation"]
assert nav_pattern.get("registry") == "data/domain-navigation.json"
assert nav_pattern.get("levels") == ["federation", "specialist-site", "domain-section", "page-or-route"]
assert nav_pattern.get("rules") and len(nav_pattern["rules"]) >= 4
calc_pattern = patterns["engineering-calculation-contract"]
required_calc_fields = {"calculation_id", "node_id", "method_version", "equations", "input_definitions", "units", "assumptions", "outputs", "uncertainty", "reference_cases", "dimensional_checks", "regression_tests", "limitations", "provenance"}
assert required_calc_fields.issubset(set(calc_pattern.get("fields", []))), "Engineering calculation contract is incomplete"
assert calc_pattern.get("rules") and len(calc_pattern["rules"]) >= 5
assert "domain-navigation-registry" in known and "engineering-calculation-contract" in known

# Validate the canonical domain-navigation registry.
nav = json.loads(Path("data/domain-navigation.json").read_text(encoding="utf-8"))
assert nav.get("schema_version") == "1.1.0"
expected_sites = {"portal": "/", "rd": "/R-D/", "risk": "/Risk/", "qc": "/QC/", "cee": "/CEE/", "mhrp": "/MHRP/", "sde": "/MHRP/sde/"}
sites = nav.get("sites", [])
assert {s.get("id") for s in sites} == set(expected_sites), "Expected seven canonical site routes"
route_count = 0
for site in sites:
    sid = site["id"]
    assert site.get("base_path") == expected_sites[sid], f"Wrong base path: {sid}"
    seen = set()
    for section in site.get("sections", []):
        assert section.get("id") and section.get("label") and section.get("children"), f"Empty section: {sid}"
        for page in section["children"]:
            path = page.get("path", "")
            assert path and not path.startswith("/") and ".." not in Path(path).parts, f"Unsafe route: {sid}/{path}"
            assert path not in seen, f"Duplicate route: {sid}/{path}"
            assert page.get("kind") in {"page", "route"}
            seen.add(path)
    assert len(seen) >= 5, f"Sparse route registry: {sid}"
    route_count += len(seen)
assert all(any(s["label"] == "Engineering computation & calculators" for s in site["sections"]) for site in sites), "Missing calculator branch"
print(f"Domain navigation valid: {len(sites)} sites, {route_count} registered routes.")

# Validate full route-to-tree coverage and canonical URL/source ownership.
route_index = {}
def collect_route_leaves(node):
    if node.get("kind") in {"page", "route"} and node.get("path"):
        repository = node.get("source_repository")
        path = node["path"]
        site_id = node.get("site_id")
        if not site_id:
            if repository == "m-amin-saleh-ahmadi/R-D":
                site_id = "rd"
            elif repository == "m-amin-saleh-ahmadi/Risk":
                site_id = "risk"
            elif repository == "m-amin-saleh-ahmadi/MHRP":
                site_id = "mhrp"
            elif repository == "m-amin-saleh-ahmadi/QC":
                site_id = "qc"
            elif repository == "m-amin-saleh-ahmadi/CEE":
                site_id = "cee"
            elif repository == "m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io":
                site_id = "sde" if path.startswith("SDE/") else "portal"
        if site_id == "sde" and path.startswith("SDE/"):
            path = path[4:]
        if site_id:
            route_index.setdefault((site_id, path), []).append(node)
    for child in node.get("children", []):
        collect_route_leaves(child)

collect_route_leaves(tree_doc["root"])
expected_route_keys = set()
canonical_root = "https://m-amin-saleh-ahmadi.github.io"
site_repositories = {
    "portal": "m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io",
    "rd": "m-amin-saleh-ahmadi/R-D",
    "risk": "m-amin-saleh-ahmadi/Risk",
    "qc": "m-amin-saleh-ahmadi/QC",
    "cee": "m-amin-saleh-ahmadi/CEE",
    "mhrp": "m-amin-saleh-ahmadi/MHRP",
    "sde": "m-amin-saleh-ahmadi/MHRP",
}
for site in sites:
    sid = site["id"]
    base = site["base_path"]
    for section in site.get("sections", []):
        def check_routes(items):
            for page in items:
                path = page.get("path")
                if path:
                    key = (sid, path)
                    expected_route_keys.add(key)
                    matches = route_index.get(key, [])
                    assert len(matches) == 1, f"Route must appear exactly once in fractal tree: {sid}/{path}; found {len(matches)}"
                    node = matches[0]
                    route_prefix = "/" if base == "/" else base.rstrip("/") + "/"
                    expected_url = canonical_root + route_prefix + path.lstrip("/")
                    expected_source_path = page.get("source_path", path)
                    assert node.get("url") == expected_url, f"Non-canonical route URL: {sid}/{path}"
                    assert node.get("source_repository") == site_repositories[sid], f"Wrong repository owner: {sid}/{path}"
                    assert node.get("source_path") == expected_source_path, f"Wrong source path: {sid}/{path}"
                    assert node.get("site_id") == sid, f"Wrong site owner: {sid}/{path}"
                check_routes(page.get("children", []))
        check_routes(section.get("children", []))
assert set(route_index) == expected_route_keys, (
    f"Tree contains unregistered or missing route leaves. "
    f"Missing={expected_route_keys - set(route_index)}, extra={set(route_index) - expected_route_keys}"
)
print(f"Fractal route coverage valid: {len(expected_route_keys)} canonical routes represented exactly once with canonical URLs and source ownership.")



# Validate the generated XML sitemap against every route in the canonical registry.
import xml.etree.ElementTree as ET
sitemap_root = ET.parse("sitemap.xml").getroot()
ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
actual_urls = [node.text for node in sitemap_root.findall("sm:url/sm:loc", ns)]
assert len(actual_urls) == len(set(actual_urls)), "Duplicate sitemap URLs"
expected_urls = set()
canonical_root = "https://m-amin-saleh-ahmadi.github.io"
for site in sites:
    base = site["base_path"]
    expected_urls.add(canonical_root + ("/" if base == "/" else base))
    def collect_sitemap_routes(items):
        for item in items:
            route = item.get("path")
            if route:
                if route.startswith(("https://", "http://")):
                    expected_urls.add(route)
                else:
                    expected_urls.add(canonical_root + ("/" if base == "/" else base.rstrip("/") + "/") + route.lstrip("/"))
            collect_sitemap_routes(item.get("children", []))
    for section in site.get("sections", []):
        collect_sitemap_routes(section.get("children", []))
assert set(actual_urls) == expected_urls, (
    f"Sitemap and route registry differ. Missing={expected_urls - set(actual_urls)}, "
    f"extra={set(actual_urls) - expected_urls}"
)
print(f"XML sitemap valid: {len(actual_urls)} unique URLs match the seven-site canonical route registry.")

# Execute the D1 bootstrap and versioned migration against SQLite in-memory to
# catch malformed SQL, seed-order/FK errors and incomplete persistence schemas.
db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys = ON")
db.executescript(Path("cloudflare/worker/schema.sql").read_text(encoding="utf-8"))
db.executescript(Path("cloudflare/worker/migrations/0002_singular_cognitive_fabric.sql").read_text(encoding="utf-8"))
expected_tables = {"cognitive_nodes", "cognitive_edges", "cognitive_events", "cognitive_models", "cognitive_feedback", "cognitive_audit_log"}
actual_tables = {row[0] for row in db.execute("SELECT name FROM sqlite_master WHERE type='table'")}
assert expected_tables.issubset(actual_tables), "D1 cognitive persistence tables are incomplete"
node_count = db.execute("SELECT COUNT(*) FROM cognitive_nodes").fetchone()[0]
edge_count = db.execute("SELECT COUNT(*) FROM cognitive_edges").fetchone()[0]
assert node_count >= len(module_keys) + len(site_ids), "D1 seed is missing site or module nodes"
assert edge_count >= len(cognitive_registry["dependencies"]) + len(cognitive_registry["transfers"]), "D1 seed is missing dependency or transfer edges"
assert db.execute("SELECT parent_node_id FROM cognitive_nodes WHERE node_id='sde'").fetchone()[0] == "mhrp"
assert db.execute("SELECT COUNT(*) FROM cognitive_edges WHERE from_node_id='qc' AND to_node_id='cee' AND data_class='public-generic-methods-only'").fetchone()[0] == 1
assert not list(db.execute("PRAGMA foreign_key_check")), "D1 graph seed violates a foreign key"
print(f"D1 schema and migration valid: {node_count} nodes, {edge_count} typed edges.")
db.close()
