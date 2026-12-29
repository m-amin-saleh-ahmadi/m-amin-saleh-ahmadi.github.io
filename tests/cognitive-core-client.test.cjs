const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source=fs.readFileSync("assets/js/masa-cognitive-core.js","utf8");
const registry=JSON.parse(fs.readFileSync("data/singular-cognitive-registry.json","utf8"));
const graph=JSON.parse(fs.readFileSync("data/knowledge-graph.json","utf8"));

function runtime(apiBase="") {
  const events=[];
  const window={MASA:{},MASA_COGNITIVE_API_BASE:apiBase,dispatchEvent:event=>events.push(event)};
  const document={querySelector:()=>null};
  const fetch=async url=>({ok:true,json:async()=>String(url).endsWith("singular-cognitive-registry.json")?registry:graph});
  vm.runInNewContext(source,{window,document,fetch,CustomEvent:class{constructor(type,detail){this.type=type;this.detail=detail.detail;}},String,Array,Promise,Error});
  return {api:window.MASA.Cognitive,events};
}

test("cognitive browser client loads central registry and graph",async()=>{
  const {api}=runtime();
  const status=await api.getStatus();
  assert.equal(status.core_id,"masa-singular-cognitive-core");
  assert.equal(status.sites,8);
  assert.ok(status.modules>=30);
  assert.ok(status.knowledge_nodes>=8);
  assert.equal(status.persistent_api_configured,false);
});

test("site module discovery preserves SDE as an MHRP child",async()=>{
  const {api}=runtime();
  const sde=await api.findSite("sde");
  assert.equal(sde.parent,"mhrp");
  const modules=await api.modulesForSite("sde");
  assert.ok(modules.every(x=>x.key.startsWith("sde:")));
});

test("persistent graph reader is unavailable until API base is explicitly configured",async()=>{
  const {api}=runtime();
  await assert.rejects(api.getServerGraph(),/not configured/);
});

test("published cognitive dashboard has a useful no-JavaScript fallback",()=>{
  const page=fs.readFileSync("cognitive/index.html","utf8");
  assert.match(page,/id="site-count">8</);
  assert.match(page,/id="module-count">39</);
  assert.match(page,/id="node-count">52</);
  assert.match(page,/id="edge-count">55</);
  for(const site of ["MAIN","R&D","RISK","MHRP","SDE","QC","CEE","FRACTAL"]) assert.ok(page.includes(">"+site+"</a>"));
  assert.match(page,/Account → D1 → Edit/);
});
