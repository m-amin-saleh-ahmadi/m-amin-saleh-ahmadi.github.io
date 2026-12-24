'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const htmlFiles = [
  'index.html',
  'sites.html',
  'data-hub.html',
  'open-data-api-lab.html',
  'Fractal/index.html'
];
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const ids = [...html.matchAll(/<[a-z][^>]*\\bid=["']([^"']+)["'][^>]*>/gi)].map(m => m[1]);
  const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
  assert.deepEqual([...new Set(duplicates)], [], file + ': duplicate HTML IDs');
  const scripts = [...html.matchAll(/<script\\b(?![^>]*\\bsrc=)([^>]*)>([\\s\\S]*?)<\\/script>/gi)];
  for (const [i, match] of scripts.entries()) {
    if (/application\\/(?:ld\\+json|json)/i.test(match[1])) continue;
    if (!match[2].trim()) continue;
    new vm.Script(match[2], { filename: file + ':inline-script-' + i });
  }
}
for (const file of ['Fractal/assets/fractal.js','Fractal/assets/fractal-cognition.js','assets/js/masa-global-footer.js']) {
  new vm.Script(fs.readFileSync(file, 'utf8'), { filename: file });
}

const directory = fs.readFileSync('sites.html', 'utf8');
const footer = fs.readFileSync('assets/js/masa-global-footer.js', 'utf8');
const sites = [
  'm-amin-saleh-ahmadi.github.io/','m-amin-saleh-ahmadi.github.io/R-D/',
  'm-amin-saleh-ahmadi.github.io/Risk/','m-amin-saleh-ahmadi.github.io/QC/',
  'm-amin-saleh-ahmadi.github.io/CEE/','m-amin-saleh-ahmadi.github.io/MHRP/',
  'm-amin-saleh-ahmadi.github.io/Fractal/'
];
for (const url of sites) {
  assert.ok(directory.includes(url) || directory.includes(url.replace('m-amin-saleh-ahmadi.github.io/','./')), 'Directory missing ' + url);
  assert.ok(footer.includes(url), 'Global footer missing ' + url);
}
const apiLab = fs.readFileSync('open-data-api-lab.html','utf8');
assert.equal((apiLab.match(/<span class="tag">0[1-6] ·/g)||[]).length,6,'API lab must expose six documented APIs');
for (const fn of ['loadUSGS','loadGBIF','loadWiki','loadWorldBank','loadOpenMeteo']) assert.ok(apiLab.includes('function '+fn+'('),'Missing API demonstration: '+fn);
for (const source of ['ssd-api.jpl.nasa.gov','earthquake.usgs.gov','api.gbif.org','wikimedia.org','api.worldbank.org','archive-api.open-meteo.com']) assert.ok(apiLab.includes(source),'Missing provider endpoint: '+source);
assert.ok(apiLab.includes('Cross-API research designs'),'Cross-API integration guidance missing');
assert.ok(fs.readFileSync('assets/css/masa-design-system.css','utf8').includes('@media(max-width:620px)'),'Shared mobile design breakpoint missing');
console.log('M.A.S.A. network validation passed: 5 central HTML pages, inline JavaScript syntax, unique IDs, all 7 public sites, shared footer, Fractal scripts and 6 API modules.');
