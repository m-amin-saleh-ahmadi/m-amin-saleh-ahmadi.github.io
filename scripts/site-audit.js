'use strict';
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');

const roots = ['index.html', 'platform', 'riskchanges', 'QC', 'sharepoint/templates'];
const htmlFiles = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile() && entry.name.toLowerCase().endsWith('.html')) htmlFiles.push(full);
  }
}
for (const root of roots) {
  if (!fs.existsSync(root)) continue;
  if (fs.statSync(root).isDirectory()) walk(root);
  else htmlFiles.push(root);
}
function markupOnly(source) {
  return source.replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, '$1');
}
function tagsIn(source) {
  return [...markupOnly(source).matchAll(/<[a-z][^>]*>/gi)].map(match => match[0]);
}
function attrsIn(tag) {
  const attrs = {};
  for (const match of tag.matchAll(/([^\s"'<>/=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    attrs[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4] ?? '';
  }
  return attrs;
}
function idsIn(source) {
  const ids = new Set();
  for (const tag of tagsIn(source)) {
    const attrs = attrsIn(tag);
    if (attrs.id) ids.add(attrs.id);
    if (attrs.name) ids.add(attrs.name);
  }
  return ids;
}
function resolveLocalTarget(from, value) {
  const pathname = value.split('#')[0].split('?')[0];
  if (!pathname) return from;
  let target = pathname.startsWith('/')
    ? path.join(process.cwd(), pathname.slice(1))
    : path.resolve(path.dirname(from), decodeURIComponent(pathname));
  if (pathname.endsWith('/') || (fs.existsSync(target) && fs.statSync(target).isDirectory())) target = path.join(target, 'index.html');
  return target;
}

const errors = [];
for (const file of htmlFiles) {
  const source = fs.readFileSync(file, 'utf8');
  const tags = tagsIn(source);
  const seen = new Set();
  for (const tag of tags) {
    const attrs = attrsIn(tag);
    if (!attrs.id) continue;
    if (seen.has(attrs.id)) errors.push(file + ': duplicate id="' + attrs.id + '"');
    seen.add(attrs.id);
  }
  for (const tag of tags) {
    const attrs = attrsIn(tag);
    for (const kind of ['href', 'src']) {
      const value = (attrs[kind] || '').trim();
      if (!value || value === '#' || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(value)) continue;
      if (value.startsWith('#')) {
        let fragment;
        try { fragment = decodeURIComponent(value.slice(1)); } catch { fragment = value.slice(1); }
        if (!seen.has(fragment)) errors.push(file + ': missing local anchor ' + value);
        continue;
      }
      const target = resolveLocalTarget(file, value);
      if (!fs.existsSync(target)) {
        errors.push(file + ': missing local ' + kind + ' target ' + value);
        continue;
      }
      const hashAt = value.indexOf('#');
      if (hashAt >= 0 && target.toLowerCase().endsWith('.html')) {
        let fragment;
        try { fragment = decodeURIComponent(value.slice(hashAt + 1)); } catch { fragment = value.slice(hashAt + 1); }
        if (fragment && !idsIn(fs.readFileSync(target, 'utf8')).has(fragment)) errors.push(file + ': missing target anchor ' + value);
      }
    }
  }
  for (const match of source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = match[1] || '';
    const code = match[2] || '';
    if (/\bsrc\s*=/.test(attrs) || !code.trim()) continue;
    const type = (attrs.match(/\btype\s*=\s*["']([^"']+)["']/i) || [])[1] || 'text/javascript';
    if (!/(?:java|ecma)script|module/i.test(type) || /json/i.test(type)) continue;
    const extension = /module/i.test(type) ? '.mjs' : '.js';
    const temp = path.join(os.tmpdir(), 'masa-inline-' + Buffer.from(file + ':' + htmlFiles.indexOf(file)).toString('hex') + extension);
    fs.writeFileSync(temp, code);
    const check = spawnSync(process.execPath, ['--check', temp], { encoding: 'utf8' });
    fs.rmSync(temp, { force: true });
    if (check.status !== 0) {
      const detail = (check.stderr || check.stdout || 'Unknown parser error').trim().split('\n').slice(0, 4).join(' ');
      errors.push(file + ': inline JavaScript syntax error: ' + detail);
    }
  }
}
if (errors.length) {
  process.stderr.write('Static site audit failed (' + errors.length + ' issue(s)):\n' + errors.map(error => ' - ' + error).join('\n') + '\n');
  process.exit(1);
}
console.log('Static site audit passed: ' + htmlFiles.length + ' HTML pages, unique IDs, local href/src targets, anchors and inline JavaScript syntax.');
