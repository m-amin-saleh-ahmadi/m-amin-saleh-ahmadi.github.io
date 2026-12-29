const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");

const schema=fs.readFileSync("cloudflare/worker/schema.sql","utf8");
const migration=fs.readFileSync("cloudflare/worker/migrations/0002_singular_cognitive_fabric.sql","utf8");
const wrangler=fs.readFileSync("cloudflare/worker/wrangler.toml","utf8");
const deploy=fs.readFileSync(".github/workflows/deploy-masa-worker.yml","utf8");

test("D1 schema bootstrap includes all persistent cognitive stores",()=>{
  for(const table of ["cognitive_nodes","cognitive_edges","cognitive_events","cognitive_models","cognitive_feedback","cognitive_audit_log"]){
    assert.match(schema,new RegExp("CREATE TABLE IF NOT EXISTS\\s+"+table));
    assert.match(migration,new RegExp("CREATE TABLE IF NOT EXISTS\\s+"+table));
  }
});

test("D1 bootstrap seeds the canonical specialist network",()=>{
  for(const site of ["main","rd","risk","mhrp","sde","qc","cee","fractal"]) assert.ok(schema.includes("'"+site+"'"));
  assert.ok(schema.includes("'sde'")&&schema.includes("'mhrp'"));
  assert.ok(schema.includes("generic-coatings-methodology"));
});

test("D1 migrations are versioned and applied before Worker deployment",()=>{
  assert.match(wrangler,/migrations_dir\s*=\s*"migrations"/);
  assert.match(deploy,/d1 migrations apply masa-db --remote/);
  assert.ok(deploy.indexOf("d1 migrations apply")<deploy.indexOf("name: Set API token secret"));
  assert.ok(!migration.includes("PRAGMA foreign_keys"));
});
