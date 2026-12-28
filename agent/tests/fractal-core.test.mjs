import test from "node:test";
import assert from "node:assert/strict";
import {buildFractalPlan,classifySpecialists,traverseNetwork,validateFractalPlan} from "../fractal-core.mjs";
const graph={nodes:[{id:"main"},{id:"rd"},{id:"risk"},{id:"qc"}],edges:[{from:"main",to:"rd",relation_type:"research"},{from:"main",to:"risk",relation_type:"risk"},{from:"rd",to:"qc",relation_type:"materials"}]};
test("routes interdisciplinary request to several specialists",()=>{const a=classifySpecialists("GIS flood risk assessment using HEC-RAS and resilience planning");assert.ok(a.some(x=>x.id==="rd"));assert.ok(a.some(x=>x.id==="risk"));assert.ok(a.some(x=>x.id==="mhrp"));});
test("builds valid bounded recursive task tree",()=>{const p=buildFractalPlan("Integrated multi-hazard flood risk assessment with GIS and DRR planning");const v=validateFractalPlan(p);assert.equal(v.valid,true,v.errors.join("; "));assert.equal(v.count,p.node_count);assert.ok(p.root.children.length>=2);assert.ok(p.node_count<=p.limits.maxNodes);});
test("respects configured depth and node budget",()=>{const p=buildFractalPlan("Integrate research, risk, QC and civil engineering systems",{limits:{maxDepth:2,maxNodes:12}});assert.equal(validateFractalPlan(p).valid,true);assert.ok(p.node_count<=12);const levels=[];const walk=n=>{levels.push(n.level);n.children.forEach(walk);};walk(p.root);assert.ok(Math.max(...levels)<=2);});
test("traverses curated graph and returns relevant target edges",()=>{const x=traverseNetwork(graph,"main",["rd","risk"]);assert.ok(x.nodes.some(n=>n.id==="rd"));assert.ok(x.edges.some(e=>e.from==="main"&&e.to==="rd"));assert.ok(!x.edges.some(e=>e.from==="rd"&&e.to==="qc"));});
test("rejects malformed parent relationships",()=>{const p=buildFractalPlan("Coatings inspection and corrosion control");p.root.children[0].parent_id="wrong";assert.equal(validateFractalPlan(p).valid,false);});


test("includes a verification branch for every specialist and avoids cyclic specialist dependencies", () => {
  const plan = buildFractalPlan("Integrated GIS flood risk assessment with DRR planning, coatings QC and civil engineering");
  const workstreams = plan.root.children;
  assert.ok(workstreams.length >= 3);
  for (const workstream of workstreams) {
    assert.ok(workstream.children.some(child => child.phase === "verify"), "missing verification branch for " + workstream.owner);
  }
  const ids = new Set(workstreams.map(node => node.task_id));
  const graph = new Map(workstreams.map(node => [node.task_id, node.dependencies.filter(id => ids.has(id))]));
  const visiting = new Set();
  const visited = new Set();
  const visit = id => {
    if (visiting.has(id)) return false;
    if (visited.has(id)) return true;
    visiting.add(id);
    for (const dep of graph.get(id) || []) if (!visit(dep)) return false;
    visiting.delete(id);
    visited.add(id);
    return true;
  };
  assert.ok([...ids].every(visit), "specialist dependencies must form a directed acyclic graph");
});

test("routes performance-based structural engineering requests to SDE",()=>{
 const a=classifySpecialists("Performance-based structural design for a mining plant with steel frame and foundation constraints");
 assert.ok(a.some(x=>x.id==="sde"),"SDE specialist must own structural design requests");
});
