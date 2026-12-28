import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const registry = JSON.parse(await readFile(new URL("../data/agent-skills.json", import.meta.url), "utf8"));
const allowedTools = new Set(["search_masa_network","search_masa_sources","search_masa_research","search_masa_architecture","search_masa_skills","sde_project_workflow","sde_decision_lab","sde_pbd_matrix","sde_load_takeoff","masa_federation_publish"]);
const required = ["id","version","title","owner","specialist_site","intents","required_inputs","deliverables","verification","allowed_tools","constraints"];

test("skill registry is explicitly declarative and non-executable", () => {
  assert.equal(registry.registry_id, "masa-agent-skill-registry");
  assert.equal(registry.policy.executable_code, false);
  assert.equal(registry.policy.type, "declarative-skill-contracts");
});

test("all skill IDs are unique and every contract has required metadata", () => {
  assert.equal(registry.skills.length, 10);
  const ids = registry.skills.map(skill => skill.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const skill of registry.skills) {
    for (const field of required) assert.ok(skill[field] !== undefined, skill.id + " missing " + field);
    assert.match(skill.version, /^\d+\.\d+\.\d+$/);
    assert.ok(skill.intents.length > 0);
    assert.ok(skill.required_inputs.length > 0);
    assert.ok(skill.deliverables.length > 0);
    assert.ok(skill.verification.length > 0);
    assert.ok(skill.constraints.length > 0);
    for (const tool of skill.allowed_tools) assert.ok(allowedTools.has(tool), skill.id + " has unapproved tool " + tool);
    assert.equal("code" in skill, false);
    assert.equal("script" in skill, false);
  }
});

test("skill owners map to the canonical specialist network", () => {
  const owners = new Set(["main","rd","risk","mhrp","qc","cee","fractal","sde"]);
  for (const skill of registry.skills) assert.ok(owners.has(skill.owner), skill.id + " has unknown owner");
});
