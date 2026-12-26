'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const htmlFiles = ['index.html','sites.html','data-hub.html','open-data-api-lab.html','Fractal/index.html','network/index.html','social/index.html','social/control-center.html','intelligence/index.html'];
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
for (const file of ['Fractal/assets/fractal.js','Fractal/assets/fractal-cognition.js','assets/js/masa-global-footer.js','assets/js/masa-dynamic-network.js','assets/js/masa-singularity-core.js']) {
  new vm.Script(fs.readFileSync(file, 'utf8'), { filename: file });
}
const singularity = fs.readFileSync('assets/js/masa-singularity-core.js','utf8');
assert.ok(singularity.includes('getRegistry') && singularity.includes('getGraph'),'Singularity core registry and graph clients missing');
assert.ok(singularity.includes('function search(') && singularity.includes('function related('),'Singularity core search and graph traversal missing');
assert.ok(singularity.includes('subscribe') && singularity.includes('notify'),'Singularity event interface missing');
assert.ok(footer.includes('masa-singularity-core.js'),'Shared footer does not load Singularity core');
assert.ok(footer.includes('ensureSingularityCore();'),'Shared footer does not initialize Singularity core');
const singularityDocs = fs.readFileSync('docs/SINGULARITY_CORE_INTEGRATION.md','utf8');
for (const term of ['Interoperability contract','GitHub Pages is the only website hosting target','exact content item and exact destination','DRY_RUN=true']) {
  assert.ok(singularityDocs.includes(term),'Singularity governance or contract missing: '+term);
}
const directory = fs.readFileSync('sites.html', 'utf8');
const footer = fs.readFileSync('assets/js/masa-global-footer.js', 'utf8');
for (const path of ['./','./R-D/','./Risk/','./QC/','./CEE/','./MHRP/','./Fractal/']) {
  assert.ok(directory.includes('href="' + path + '"'), 'Directory missing ' + path);
}
for (const path of ['url:root,',"url:root+'R-D/'","url:root+'Risk/'","url:root+'QC/'","url:root+'CEE/'","url:root+'MHRP/'","url:root+'Fractal/'"]) {
  assert.ok(footer.includes(path), 'Global footer missing ' + path);
}
const registry = JSON.parse(fs.readFileSync('data/network-registry.json','utf8'));
assert.equal(registry.sites.length,7,'Network registry must include six sites plus Fractal');
assert.ok(registry.social_channels.length >= 10,'Network registry must include all social destination leaves');
assert.ok(registry.brand_branches.length >= 3,'Network registry must include independent brand branches');
for (const cap of ['network-map','social-hub','social-control','research-digest','intelligence-search']) assert.ok(registry.capabilities.some(x=>x.id===cap),'Missing shared capability '+cap);
for (const channel of registry.social_channels) assert.ok(channel.id && channel.url && channel.scope && channel.write_readiness,'Incomplete social channel node: '+channel.id);
const graph = JSON.parse(fs.readFileSync('data/network-reference-graph.json','utf8'));
for (const id of ['social-hub','social-control','brand-disasters','brand-masa-qc','channel-linkedin','channel-telegram-drr']) assert.ok(graph.nodes.some(n=>n.id===id),'Fractal graph missing '+id);
const apiLab = fs.readFileSync('open-data-api-lab.html','utf8');
assert.equal((apiLab.match(/<span class="tag">0[1-6] ·/g)||[]).length,6,'API lab must expose six documented APIs');
for (const fn of ['loadUSGS','loadGBIF','loadWiki','loadWorldBank','loadOpenMeteo']) assert.ok(apiLab.includes('function '+fn+'('),'Missing API demonstration: '+fn);
for (const source of ['ssd-api.jpl.nasa.gov','earthquake.usgs.gov','api.gbif.org','wikimedia.org','api.worldbank.org','archive-api.open-meteo.com']) assert.ok(apiLab.includes(source),'Missing provider endpoint: '+source);
assert.ok(apiLab.includes('Cross-API research designs'),'Cross-API integration guidance missing');
assert.ok(fs.readFileSync('assets/css/masa-design-system.css','utf8').includes('@media(max-width:620px)'),'Shared mobile design breakpoint missing');
console.log('M.A.S.A. network validation passed: 5 central HTML pages, inline JavaScript syntax, unique IDs, all 7 public sites, shared footer, Fractal scripts and 6 API modules.');
