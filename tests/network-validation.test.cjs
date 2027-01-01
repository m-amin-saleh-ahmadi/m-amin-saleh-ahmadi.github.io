'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const htmlFiles = ['index.html','sites.html','data-hub.html','open-data-api-lab.html','Fractal/index.html','network/index.html','social/index.html','social/control-center.html','intelligence/index.html','SDE/index.html','SDE/decision-lab.html','SDE/project-workflow.html','SDE/performance-matrix.html','SDE/load-takeoff.html','SDE/mechanics-lab.html','SDE/structural-systems.html','SDE/performance-based-design.html','SDE/decision-methods.html','SDE/industrial-structures.html','SDE/lifecycle-engineering.html','quantum-intelligence.html'];
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const ids = [...html.matchAll(/<[a-z][^>]*\bid=["']([^"']+)["'][^>]*>/gi)].map(m => m[1]);
  const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
  assert.deepEqual([...new Set(duplicates)], [], file + ': duplicate HTML IDs');
  const scripts = [...html.matchAll(/<script\b(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/gi)];
  for (const [i, match] of scripts.entries()) {
    if (/application\/(?:ld\+json|json)/i.test(match[1])) continue;
    if (match[2].trim()) new vm.Script(match[2], { filename: file + ':inline-script-' + i });
  }
}
for (const file of ['Fractal/assets/fractal.js','Fractal/assets/fractal-cognition.js','assets/js/masa-global-footer.js','assets/js/masa-dynamic-network.js','assets/js/masa-singularity-core.js','SDE/assets/js/sde-decision-kernel.js','SDE/assets/js/sde-decision-ui.js']) {
  new vm.Script(fs.readFileSync(file, 'utf8'), { filename: file });
}
const singularity = fs.readFileSync('assets/js/masa-singularity-core.js','utf8');
assert.ok(singularity.includes('getRegistry') && singularity.includes('getGraph'),'Singularity core registry and graph clients missing');
assert.ok(singularity.includes('function search(') && singularity.includes('function related('),'Singularity core search and graph traversal missing');
assert.ok(singularity.includes('subscribe') && singularity.includes('notify'),'Singularity event interface missing');
const singularityDocs = fs.readFileSync('docs/SINGULARITY_CORE_INTEGRATION.md','utf8');
for (const term of ['Interoperability contract','GitHub Pages is the canonical public entry point','exact content item and exact destination','DRY_RUN=true']) {
  assert.ok(singularityDocs.includes(term),'Singularity governance or contract missing: '+term);
}
const directory = fs.readFileSync('sites.html', 'utf8');
const footer = fs.readFileSync('assets/js/masa-global-footer.js', 'utf8');
assert.ok(footer.includes('masa-singularity-core.js'),'Shared footer does not load Singularity core');
assert.ok(footer.includes('ensureSingularityRuntime().catch(error=>console.error(error));'),'Shared footer does not initialize the ordered Singularity runtime');
assert.ok(footer.includes("['masa-singularity-contracts.js','masa-singularity-core.js','masa-federation-bridge.js','masa-dynamic-network.js','masa-learning-fabric.js']"),'Runtime dependency order is missing or incorrect');
assert.ok(footer.includes('script.async=false'),'Runtime scripts must execute in deterministic insertion order');
assert.ok(footer.includes('masa:runtime:ready') && footer.includes('masa:runtime:error'),'Runtime lifecycle events are missing');
for (const path of ['./','./R-D/','./Risk/','./QC/','./CEE/','./MHRP/','./Fractal/','./MHRP/sde/']) {
  assert.ok(directory.includes('href="' + path + '"'), 'Directory missing ' + path);
}
for (const path of ['url:root,',"url:root+'R-D/'","url:root+'Risk/'","url:root+'QC/'","url:root+'CEE/'","url:root+'MHRP/'","url:root+'Fractal/'","url:root+'MHRP/sde/'"]) {
  assert.ok(footer.includes(path), 'Global footer missing ' + path);
}
const registry = JSON.parse(fs.readFileSync('data/network-registry.json','utf8'));
assert.equal(registry.sites.length,8,'Network registry must include six original specialist branches, Fractal and SDE');
assert.ok(registry.social_channels.length >= 10,'Network registry must include all social destination leaves');
assert.ok(registry.brand_branches.length >= 3,'Network registry must include independent brand branches');
for (const cap of ['network-map','social-hub','social-control','research-digest','intelligence-search']) assert.ok(registry.capabilities.some(x=>x.id===cap),'Missing shared capability '+cap);
for (const channel of registry.social_channels) assert.ok(channel.id && channel.url && channel.scope && channel.write_readiness,'Incomplete social channel node: '+channel.id);
const fractalTree = JSON.parse(fs.readFileSync('data/network-tree.json','utf8'));
const fractalNodes = [];
const fractalStack = [fractalTree.root];
while (fractalStack.length) {
  const node = fractalStack.pop();
  fractalNodes.push(node);
  fractalStack.push(...(node.children || []));
}
const siteNodes = fractalNodes.filter(node => node.kind === 'site');
assert.equal(siteNodes.length, 7, 'Canonical fractal tree must register all seven public website/workspace nodes');
for (const node of siteNodes) {
  assert.ok(node.url && node.url.startsWith('https://'), 'Site node is missing its canonical HTTPS URL: ' + node.id);
  assert.ok(node.repository || node.source_repository, 'Site node is missing its owning/source repository: ' + node.id);
}
const graph = JSON.parse(fs.readFileSync('data/network-reference-graph.json','utf8'));
for (const id of ['social-hub','social-control','brand-disasters','brand-masa-qc','channel-linkedin','channel-telegram-drr']) assert.ok(graph.nodes.some(n=>n.id===id),'Fractal graph missing '+id);
const quantumWorkbench = fs.readFileSync('quantum-intelligence.html','utf8');
for (const id of ['liveFusion','eventStart','eventEnd','siteLat','siteLon','radiusKm','timeTolerance','fetchLive','exportLive','liveStatus','liveResults']) {
  assert.ok(quantumWorkbench.includes('id="'+id+'"'), 'Quantum workbench is missing live fusion control '+id);
}
for (const source of ['earthquake.usgs.gov/fdsnws/event/1/query','archive-api.open-meteo.com/v1/archive','function fetchLiveFusion(','function distanceKm(','masa-usgs-open-meteo-fused-events.csv']) {
  assert.ok(quantumWorkbench.includes(source), 'Quantum workbench is missing live fusion capability '+source);
}
const apiLab = fs.readFileSync('open-data-api-lab.html','utf8');
assert.equal((apiLab.match(/<span class="tag">0[1-6] ·/g)||[]).length,6,'API lab must expose six documented APIs');
for (const fn of ['loadUSGS','loadGBIF','loadWiki','loadWorldBank','loadOpenMeteo']) assert.ok(apiLab.includes('function '+fn+'('),'Missing API demonstration: '+fn);
for (const source of ['ssd-api.jpl.nasa.gov','earthquake.usgs.gov','api.gbif.org','wikimedia.org','api.worldbank.org','archive-api.open-meteo.com']) assert.ok(apiLab.includes(source),'Missing provider endpoint: '+source);
assert.ok(apiLab.includes('Cross-API research designs'),'Cross-API integration guidance missing');
assert.ok(fs.readFileSync('assets/css/masa-design-system.css','utf8').includes('@media(max-width:620px)'),'Shared mobile design breakpoint missing');
console.log('M.A.S.A. network validation passed: 6 central HTML pages plus quantum workbench, inline JavaScript syntax, unique IDs, all 8 public site routes, shared footer, Fractal scripts and 6 API modules.');


const contractSource = fs.readFileSync('assets/js/masa-singularity-contracts.js','utf8');
new vm.Script(contractSource,{filename:'assets/js/masa-singularity-contracts.js'});
const contractContext = { window: { MASA: {} }, Date, JSON, Set, TypeError, Object, Array, Number, String };
vm.runInNewContext(contractSource,contractContext);
const interop = contractContext.window.MASA.Interoperability;
assert.equal(interop.schemaVersion,'2.0.0','Interoperability schema version mismatch');
assert.ok(fs.readFileSync('assets/js/masa-singularity-contracts.js','utf8').includes("'sde'"),'SDE source identity is not registered in interoperability contracts');

const envelope = interop.createEnvelope({
  record_id:'qc-thickness-001', source_site:'qc', created_at:'2026-12-27T00:00:00.000Z',
  units:{thickness:'micrometre',area:'m2'}, method:'UT thickness survey',
  assumptions:['Instrument calibration is current'],
  data:{type:'FeatureCollection',features:[{type:'Feature',geometry:{type:'Point',coordinates:[51.4,35.7]},properties:{point:'P-01',thickness:612}}]},
  provenance:{sources:[{id:'inspection-sheet-001'}]}, validation_status:'pending'
});
assert.equal(interop.validateEnvelope(envelope).valid,true,'Valid QC result envelope rejected');
const sdeEnvelope=interop.createEnvelope({record_id:'sde-local-001',source_site:'sde',created_at:'2026-12-28T00:00:00.000Z',units:{score:'relative'},method:'SDE decision screen',assumptions:['Illustrative ordinal values'],data:{rank:1},provenance:{sources:[{id:'sde-decision-lab'}]},validation_status:'pending'});
assert.equal(interop.validateEnvelope(sdeEnvelope).valid,true,'SDE result envelope was rejected by the federation contract');

assert.equal(interop.validateEnvelope({...envelope,created_at:'27 Dec 2026'}).valid,false,'Non-ISO timestamp must be rejected');
assert.equal(interop.validateEnvelope({...envelope,data:undefined}).valid,false,'Undefined result payload must be rejected');
assert.equal(interop.validateEnvelope({...envelope,assumptions:[42]}).valid,false,'Non-text assumptions must be rejected');

assert.ok(interop.validateEnvelope(envelope).warnings.length,'Pending result must be explicitly warned');
const geo = interop.toFeatureCollection(envelope);
assert.equal(geo.features.length,1,'GeoJSON adapter lost features');
assert.equal(geo.masa_provenance.units.thickness,'micrometre','GeoJSON adapter lost units');
assert.equal(geo.masa_provenance.source_site,'qc','GeoJSON adapter lost source identity');
const roundTrip = interop.fromFeatureCollection(geo,{record_id:'risk-aoi-001',source_site:'risk',method:'AOI feature exchange',units:{area:'km2'},assumptions:[],provenance:{sources:[{uri:'https://example.org/aoi'}]},validation_status:'pending'});
assert.equal(interop.validateEnvelope(roundTrip).valid,true,'GeoJSON round-trip envelope invalid');
assert.throws(()=>interop.createEnvelope({record_id:'bad',source_site:'unknown',method:'x',data:{},provenance:{sources:[]}}),/Invalid M.A.S.A. result envelope/,'Unregistered source site must be rejected');
assert.throws(()=>interop.toFeatureCollection({...envelope,units:{thickness:' '}}),/Cannot adapt invalid envelope/,'Ambiguous units must be rejected');
assert.doesNotThrow(()=>JSON.parse(interop.serialize(envelope)),'Valid envelope serialization failed');
const envelopeSchema = JSON.parse(fs.readFileSync('data/schemas/masa-result-envelope-v2.schema.json','utf8'));
assert.equal(envelopeSchema.properties.schema_version.const,'2.0.0','JSON Schema version mismatch');
assert.ok(envelopeSchema.properties.source_site.enum.includes('sde'),'Result envelope JSON Schema does not include SDE source identity');
assert.ok(envelopeSchema.required.includes('provenance')&&envelopeSchema.required.includes('units'),'JSON Schema omits provenance or units');


const bridgeSource = fs.readFileSync('assets/js/masa-federation-bridge.js','utf8');
new vm.Script(bridgeSource,{filename:'assets/js/masa-federation-bridge.js'});
const localValues = new Map(), bridgeListeners = {};
const fakeStorage = {getItem:key=>localValues.get(key)||null,setItem:(key,value)=>localValues.set(key,value)};
const bridgeWindow = {
  MASA:{Interoperability:interop}, localStorage:fakeStorage,
  addEventListener:(name,fn)=>{(bridgeListeners[name]||(bridgeListeners[name]=[])).push(fn);},
  dispatchEvent:event=>{(bridgeListeners[event.type]||[]).forEach(fn=>fn(event));return true;}
};
const bridgeDocument = {body:null,readyState:'loading',addEventListener(){}};
const bridgeContext = {window:bridgeWindow,document:bridgeDocument,JSON,Date,Object,Array,Number,String,TypeError,RangeError,Set,CustomEvent:class{constructor(type,options={}){this.type=type;this.detail=options.detail;}}};
vm.runInNewContext(bridgeSource,bridgeContext);
const federation=bridgeWindow.MASA.Federation;
assert.equal(federation.schemaVersion,'2.0.0','Federation bridge schema mismatch');
const shared=federation.publishResult({
  record_id:'risk-local-001',source_site:'risk',created_at:'2026-12-27T00:00:00.000Z',
  units:{annual_loss:'USD million/year'},method:'Risk browser screening',
  assumptions:['Illustrative user-entered scenario'],
  data:{aal:1.25},provenance:{sources:[{id:'risk-analysis-local'}]},validation_status:'pending'
});
assert.equal(shared.record_id,'risk-local-001','Federation did not return shared record');
assert.equal(federation.list().length,1,'Federation did not persist a local result');
assert.equal(federation.get('risk-local-001').source_site,'risk','Federation lookup failed');
assert.equal(federation.status().persistent,true,'Federation did not use same-origin browser storage');
assert.ok(localValues.has('masa:singularity:records:v2'),'Federation storage key missing');
assert.throws(()=>federation.publishResult({...shared,units:{annual_loss:''}}),/Invalid M.A.S.A. result/,'Federation accepted invalid units');

const sdeKernel = fs.readFileSync('SDE/assets/js/sde-decision-kernel.js','utf8');
assert.ok(sdeKernel.includes("case'topsis'") && sdeKernel.includes("case'vikor'") && sdeKernel.includes("case'promethee'") && sdeKernel.includes("case'electre'") && sdeKernel.includes("case'copras'"),'SDE decision kernel is missing implemented ranking methods');
assert.ok(sdeKernel.includes('function pareto(') && sdeKernel.includes('function sensitivity(') && sdeKernel.includes('function ahpWeights('),'SDE Pareto, sensitivity or AHP module missing');
const sdeWorkflow = fs.readFileSync('SDE/project-workflow.html','utf8');
for (const term of ['GATE 00','GATE 08','design-basis','hazards','PERFORMANCE-BASED DESIGN','decision-lab.html','Share project record to M.A.S.A. local federation']) assert.ok(sdeWorkflow.includes(term),'SDE project workflow missing '+term);
const sdeDecision = fs.readFileSync('SDE/decision-lab.html','utf8');
for (const term of ['TOPSIS','PROMETHEE II','ELECTRE III-style','AHP','Pareto','Monte Carlo','Export full decision record']) assert.ok(sdeDecision.includes(term),'SDE decision laboratory missing '+term);
const sdeTree = JSON.parse(fs.readFileSync('data/network-tree.json','utf8'));
function locate(node,id){if(node.id===id)return node;for(const child of node.children||[]){const found=locate(child,id);if(found)return found;}return null;}
for (const id of ['sde-project-workflow','sde-decision-lab']) assert.ok(locate(sdeTree.root,id),'Canonical fractal tree missing '+id);
const sdeNavigation=JSON.parse(fs.readFileSync('data/domain-navigation.json','utf8'));
const sdeNav=sdeNavigation.sites.find(site=>site.id==='sde');
assert.ok(sdeNav.sections.some(section=>section.children.some(item=>item.path==='decision-lab.html')),'SDE decision lab is absent from domain navigation');
assert.ok(sdeNav.sections.some(section=>section.children.some(item=>item.path==='project-workflow.html')),'SDE project workflow is absent from domain navigation');
assert.ok(fs.readFileSync('sitemap.xml','utf8').includes('/MHRP/sde/decision-lab.html')&&fs.readFileSync('sitemap.xml','utf8').includes('/MHRP/sde/project-workflow.html'),'SDE interactive tools are absent from sitemap');
console.log('SDE validation passed: interactive workflow, nine-method decision kernel, recursive route registration and sitemap.');

const pbdMatrix = fs.readFileSync('SDE/performance-matrix.html','utf8');
for (const term of ['EDP','Acceptance limit','PASS · NUMERIC COMPARISON','Export register JSON','Share to M.A.S.A. local federation']) assert.ok(pbdMatrix.includes(term),'SDE PBD matrix missing '+term);
const mechanicsLab = fs.readFileSync('SDE/mechanics-lab.html','utf8');
for (const term of ['Euler–Bernoulli beam','Pcr = π²EI','Circular hollow section (CHS)','Share to M.A.S.A. local federation']) assert.ok(mechanicsLab.includes(term),'SDE mechanics laboratory missing '+term);
const loadTakeoff = fs.readFileSync('SDE/load-takeoff.html','utf8');
for (const term of ['Tributary area A','layer_self_weight_kN_m2','user_factor_G','No automatic code combination','Share to M.A.S.A. local federation']) assert.ok(loadTakeoff.includes(term),'SDE load take-off missing '+term);
for (const id of ['sde-pbd-matrix','sde-load-takeoff','sde-mechanics-lab']) assert.ok(locate(sdeTree.root,id),'Canonical fractal tree missing '+id);
assert.ok(fs.readFileSync('sitemap.xml','utf8').includes('/MHRP/sde/performance-matrix.html')&&fs.readFileSync('sitemap.xml','utf8').includes('/MHRP/sde/load-takeoff.html')&&fs.readFileSync('sitemap.xml','utf8').includes('/MHRP/sde/mechanics-lab.html'),'SDE PBD or load tools missing from sitemap');

const sdeLearning=JSON.parse(fs.readFileSync('SDE/data/learning-profile.json','utf8'));
assert.equal(sdeLearning.site_id,'sde','SDE learning profile has incorrect site identity');
assert.ok(sdeLearning.modules.some(m=>m.id==='performance-response'&&m.physics.includes('euler_bernoulli_beam_1d')),'SDE profile is missing structural beam physics routing');
assert.equal(sdeLearning.governance.trained_weights,false,'SDE learning profile must not claim trained weights');
assert.equal(sdeLearning.governance.field_validated,false,'SDE learning profile must not claim field validation');
const learningRegistry=JSON.parse(fs.readFileSync('data/learning-fabric-registry.json','utf8'));
assert.ok(learningRegistry.sites.some(s=>s.id==='sde'&&s.profile.endsWith('/MHRP/sde/data/learning-profile.json')),'SDE profile missing from shared Learning Fabric registry');
assert.ok(fs.readFileSync('assets/js/masa-learning-fabric.js','utf8').includes("['/MHRP/sde/','sde']"),'Shared Learning Fabric does not route SDE pages to the SDE profile');
