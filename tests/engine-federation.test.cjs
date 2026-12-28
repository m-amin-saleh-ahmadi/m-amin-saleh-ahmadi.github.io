'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const registry=JSON.parse(fs.readFileSync('data/engine-federation-registry.json','utf8'));
const ids=new Set(registry.engines.map(x=>x.id));
assert.equal(ids.size,registry.engines.length,'engine IDs must be unique');
for(const edge of registry.edges){assert.ok(ids.has(edge.from),'unknown edge source '+edge.from);assert.ok(ids.has(edge.to),'unknown edge target '+edge.to);}
assert.ok(registry.engines.some(x=>x.id==='shared-study-bus'&&x.status==='implemented'));
assert.ok(registry.engines.some(x=>x.id==='qc-coating-inspection'&&x.status==='runtime-discovered'));
assert.ok(registry.engines.some(x=>x.id==='cee-civil-calculators'&&x.status==='runtime-discovered'));
const source=fs.readFileSync('assets/js/masa-engine-federation.js','utf8');
const listeners={};
const window={location:{pathname:'/QC/coating-lab.html'},MASACoatingEngine:{calculate:(id,values)=>({id,values,unit:'°C'})},MASA:{Interoperability:{createEnvelope:x=>({...x,schema_version:'2.0.0'}),validateEnvelope:()=>({valid:true})}},dispatchEvent:e=>{(listeners[e.type]||[]).forEach(fn=>fn(e));},addEventListener:(n,fn)=>{(listeners[n]||(listeners[n]=[])).push(fn);}};
class CustomEvent{constructor(type,options={}){this.type=type;this.detail=options.detail;}}
const document={readyState:'complete',addEventListener(){}};
const context={window,document,CustomEvent,fetch:async()=>({ok:true,json:async()=>registry}),console,setTimeout};
vm.runInNewContext(source,context);
(async()=>{
 const api=window.MASA.Engines;
 await api.getCatalog();
 assert.equal((await api.list()).length,registry.engines.length);
 assert.ok((await api.related('gis-spatial-workspace')).some(x=>x.id==='shared-study-bus'));
 assert.equal(api.bindSpecialistEngines(),0,'duplicate adapter registration must be idempotent');
 const qc=await api.run('qc-coating-inspection',{calculator_id:'dew',values:{temp:25,rh:70,surface:22}});
 assert.equal(qc.result.unit,'°C');
 let ready=false;
 window.addEventListener('masa:result-ready',()=>{ready=true;});
 await api.publishResult('riskchanges-probabilistic',{record_id:'test-1',created_at:'2026-12-29T00:00:00Z',units:{aal:'USD/year'},method:'test method',assumptions:[],data:{aal:1},provenance:{sources:[{id:'test'}]},validation_status:'pending'});
 assert.ok(ready,'publishing a result must hand off to the visible confirmation bridge');
 assert.equal(api.status().registeredAdapterCount,1);
 console.log('Engine federation contract: OK');
})().catch(error=>{console.error(error);process.exitCode=1;});