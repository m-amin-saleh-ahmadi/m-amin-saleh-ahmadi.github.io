const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const notFound = fs.readFileSync('404.html', 'utf8');
const footer = fs.readFileSync('assets/js/masa-global-footer.js', 'utf8');

test('legacy academic and risk destinations no longer appear in the 404 navigation', () => {
  assert.ok(notFound.includes('/social/intelligence.html'));
  assert.ok(notFound.includes('/MHRP/singular-risk-engine/'));
  assert.ok(!notFound.includes('/masa-academic-website/'));
  assert.ok(!notFound.includes('/masa-physics-informed-riskchanges/'));
});

test('legacy duplicate navigation is removed in favour of the canonical network shell', () => {
  assert.match(footer, /getElementById\('masa-global-nav'\)\?\.remove\(\)/);
  assert.match(footer, /getElementById\('masa-global-nav-footer'\)\?\.remove\(\)/);
});

test('malformed null and undefined routes are recovered to the portal', () => {
  assert.ok(notFound.includes('rawPath==="/undefined"||rawPath==="/null"'));
  assert.ok(notFound.includes('location.replace("/")'));
});

test('known legacy routes have explicit maintained destinations', () => {
  const riskAlias = fs.readFileSync('masa-physics-informed-riskchanges/index.html', 'utf8');
  const academicAlias = fs.readFileSync('masa-academic-website/index.html', 'utf8');
  const relationAlias = fs.readFileSync('network/relations.html', 'utf8');
  assert.ok(riskAlias.includes('/MHRP/singular-risk-engine/'));
  assert.ok(academicAlias.includes('/social/intelligence.html'));
  assert.ok(relationAlias.includes('/network/tree.html'));
});

test('fractal tree rejects missing and stringified nullish URLs instead of creating /undefined links', () => {
  const treeScript = fs.readFileSync('assets/js/masa-fractal-home.js', 'utf8');
  assert.match(treeScript, /typeof raw!==\x27string\x27\|\|!raw\.trim\(\)\|\/\^\(undefined\|null\)\$\/i\.test\(raw\.trim\(\)\)/);
  assert.ok(!treeScript.includes('new URL(raw,ROOT);return'));
});

test('fractal tree uses a named region rather than an invalid ARIA tree role', () => {
  const home = fs.readFileSync('index.html', 'utf8');
  assert.ok(home.includes('id="fractal-live-tree" class="ft-live-tree" role="region"'));
  assert.ok(!home.includes('id="fractal-live-tree" class="ft-live-tree" role="tree"'));
});
