import assert from "node:assert/strict";
import fs from "node:fs";
const root = "https://m-amin-saleh-ahmadi.github.io/";
const registry = JSON.parse(fs.readFileSync("data/learning-fabric-registry.json", "utf8"));
const localMain = JSON.parse(fs.readFileSync("data/learning-profile.json", "utf8"));
const localSDE = JSON.parse(fs.readFileSync("SDE/data/learning-profile.json", "utf8"));
const cognitiveRegistry = JSON.parse(fs.readFileSync("data/singular-cognitive-registry.json", "utf8"));
const sites = [
 {id:"main",repo:"m-amin-saleh-ahmadi.github.io",profile:root+"data/learning-profile.json"},
 {id:"rd",repo:"R-D",profile:root+"R-D/data/learning-profile.json"},
 {id:"risk",repo:"Risk",profile:root+"Risk/data/learning-profile.json"},
 {id:"mhrp",repo:"MHRP",profile:root+"MHRP/data/learning-profile.json"},
 {id:"qc",repo:"QC",profile:root+"QC/data/learning-profile.json"},
 {id:"cee",repo:"CEE",profile:root+"CEE/data/learning-profile.json"},
 {id:"sde",repo:"MHRP",profile:root+"MHRP/sde/data/learning-profile.json"}
];
const descriptors=new Map(registry.sites.map(x=>[x.id,x]));
const fractal=descriptors.get("fractal");
assert.ok(fractal,"learning fabric registry must include Fractal");
assert.equal(fractal.parent,"main","Fractal must remain a root-owned branch");
assert.equal(fractal.profile,root+"data/learning-profile.json","Fractal must reuse the canonical root profile");
const fractalNode=cognitiveRegistry.sites.find(x=>x.id==="fractal");
assert.ok(fractalNode,"cognitive registry must include Fractal");
assert.equal(fractalNode.parent,"main","Fractal cognitive node must remain under main");
const plugins=new Set(registry.physics_plugins.map(x=>x.id));
const common=new Set(registry.statistical_core),summary=[];
for(const site of sites){
 const descriptor=descriptors.get(site.id);
 assert.ok(descriptor,"registry missing "+site.id);assert.equal(descriptor.profile,site.profile,"profile URL mismatch "+site.id);
 const profile=site.id==="main"?localMain:site.id==="sde"?localSDE:await fetch("https://raw.githubusercontent.com/m-amin-saleh-ahmadi/"+site.repo+"/main/data/learning-profile.json").then(async r=>{assert.ok(r.ok,"cannot fetch "+site.id+" profile: "+r.status);return JSON.parse(await r.text());});
 assert.equal(profile.schema_version,"1.0.0");assert.equal(profile.site_id,site.id);
 assert.ok(Array.isArray(profile.modules)&&profile.modules.length>0,site.id+" has no modules");
 for(const method of common)assert.ok(profile.statistical_core.includes(method),site.id+" missing "+method);
 const ids=new Set();
 for(const module of profile.modules){
  assert.ok(module.id&&!ids.has(module.id),"missing or duplicate module id "+site.id);ids.add(module.id);
  assert.ok(Array.isArray(module.statistical)&&module.statistical.length>0,site.id+"/"+module.id+" lacks statistical learning");
  assert.ok(typeof module.learning_mode==="string"&&module.learning_mode.length>0);
  for(const plugin of module.physics||[]){assert.ok(plugins.has(plugin),site.id+"/"+module.id+" unknown physics "+plugin);assert.ok(profile.physics_plugins.includes(plugin),site.id+"/"+module.id+" profile missing "+plugin);}
 }
 for(const plugin of profile.physics_plugins)assert.ok(plugins.has(plugin),site.id+" unknown plugin "+plugin);
 assert.equal(profile.governance?.trained_weights,false,site.id+" must not claim trained weights");
 assert.equal(profile.governance?.field_validated,false,site.id+" must not claim field validation");
 summary.push({site:site.id,modules:profile.modules.length,physics_plugins:profile.physics_plugins.length});
}
console.log(JSON.stringify({valid:true,sites:summary,statistical_methods:[...common],physics_plugins:[...plugins]},null,2));
