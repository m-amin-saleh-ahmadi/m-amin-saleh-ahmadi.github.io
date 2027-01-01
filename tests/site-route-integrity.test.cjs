const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const notFound = fs.readFileSync('404.html', 'utf8');
const footer = fs.readFileSync('assets/js/masa-global-footer.js', 'utf8');

test('404 recovery page lists maintained specialist portals and excludes retired aliases', () => {
  for (const path of ['/MHRP/', '/QC/', '/CEE/', '/Risk/', '/R-D/']) {
    assert.ok(notFound.includes(path), 'Missing maintained portal link: ' + path);
  }
  assert.ok(!notFound.includes('/masa-academic-website/'));
  assert.ok(!notFound.includes('/masa-physics-informed-riskchanges/'));
  assert.ok(notFound.includes('id="calculate"'), '404 recovery must retain its local engineering calculator');
});

test('legacy duplicate navigation is removed in favour of the canonical network shell', () => {
  assert.match(footer, /getElementById\('masa-global-nav'\)\?\.remove\(\)/);
  assert.match(footer, /getElementById\('masa-global-nav-footer'\)\?\.remove\(\)/);
});

test('404 recovery calculator exposes the hydrostatic pressure method and local-only execution', () => {
  assert.ok(notFound.includes('p = ρ g h'));
  assert.ok(notFound.includes('id="calculate"'));
  assert.ok(notFound.includes('All calculations run locally in your browser'));
});

test('known legacy routes have explicit maintained destinations', () => {
  const riskAlias = fs.readFileSync('masa-physics-informed-riskchanges/index.html', 'utf8');
  const academicAlias = fs.readFileSync('masa-academic-website/index.html', 'utf8');
  const relationAlias = fs.readFileSync('network/relations.html', 'utf8');
  assert.match(riskAlias, /<link rel="canonical" href="https:\/\/m-amin-saleh-ahmadi\.github\.io\/MHRP\/singular-risk-engine\/">/);
  assert.match(riskAlias, /location\.replace\("https:\/\/m-amin-saleh-ahmadi\.github\.io\/MHRP\/singular-risk-engine\/"\)/);
  assert.ok(academicAlias.includes('/social/intelligence.html'));
  assert.ok(relationAlias.includes('/network/tree.html'));
});

test('fractal tree rejects missing and stringified nullish URLs instead of creating /undefined links', () => {
  const treeScript = fs.readFileSync('assets/js/masa-fractal-home.js', 'utf8');
  assert.ok(treeScript.includes("typeof raw!=='string'||!raw.trim()||/^(undefined|null)$/i.test(raw.trim())"));
});

test('fractal tree uses a named region rather than an invalid ARIA tree role', () => {
  const home = fs.readFileSync('index.html', 'utf8');
  assert.ok(home.includes('id="fractal-live-tree" class="ft-live-tree" role="region"'));
  assert.ok(!home.includes('id="fractal-live-tree" class="ft-live-tree" role="tree"'));
});

test('malformed nullish routes have explicit static recovery pages', () => {
  const undefinedAlias = fs.readFileSync('undefined/index.html', 'utf8');
  const nullAlias = fs.readFileSync('null/index.html', 'utf8');
  for (const alias of [undefinedAlias, nullAlias]) {
    assert.ok(alias.includes('<meta http-equiv="refresh" content="0;url=/">'));
    assert.ok(alias.includes('location.replace("/")'));
    assert.ok(alias.includes('href="/"'));
  }
});
