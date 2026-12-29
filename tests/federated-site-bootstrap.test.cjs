const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('assets/js/masa-federated-site.js','utf8');

function runtime(path='/'){
 const events=[];
 const window={MASA:{
  Cognitive:{getStatus:async()=>({sites:8,modules:36,knowledge_nodes:40,knowledge_edges:80,persistent_api_configured:false,runtime_mode:'versioned-static-registry'}),findSite:async id=>({id,modules:Array(id==='fractal'?2:5).fill('module')})},
  Learning:{status:async()=>({module_count:5,profile_site_id:path.startsWith('/Fractal/')?'main':siteFor(path),statistical_methods:Array(9).fill('method'),physics_plugins:Array(3).fill('plugin'),trained_weights:false,field_validated:false,training_status:'framework-and-tests-only'}),createRunEnvelope:async input=>({schema_version:'2.0.0',source_site:siteFor(path),validation_status:'pending',record_id:input.record_id})},
  Federation:{status:()=>({persistent:true,recordCount:2,storage:'same-origin localStorage'}),list:()=>[{record_id:'r1'}],publishResult:envelope=>envelope}
 },dispatchEvent:event=>events.push(event)};
 vm.runInNewContext(source,{window,location:{pathname:path},CustomEvent:class{constructor(type,init){this.type=type;this.detail=init.detail}},Promise,Error,String});
 return {api:window.MASA.FederatedSite,events};
}
function siteFor(path){
 if(path.startsWith('/MHRP/sde/'))return 'sde';
 if(path.startsWith('/R-D/'))return 'rd';
 if(path.startsWith('/Risk/'))return 'risk';
 if(path.startsWith('/MHRP/'))return 'mhrp';
 if(path.startsWith('/QC/'))return 'qc';
 if(path.startsWith('/CEE/'))return 'cee';
 if(path.startsWith('/Fractal/'))return 'fractal';
 return 'main';
}

test('site identity resolves the fractal hierarchy without making SDE a peer of MHRP',()=>{
 assert.equal(runtime('/').api.siteId,'main');
 assert.equal(runtime('/Fractal/').api.siteId,'fractal');
 assert.equal(runtime('/MHRP/').api.siteId,'mhrp');
 assert.equal(runtime('/MHRP/sde/').api.siteId,'sde');
});

test('federated status distinguishes same-origin browser exchange from server persistence',async()=>{
 const {api}=runtime('/QC/');
 const status=await api.getStatus();
 assert.equal(status.site_id,'qc');
 assert.equal(status.registered_site,8);
 assert.equal(status.site_modules,5);
 assert.equal(status.local_exchange.record_count,2);
 assert.equal(status.local_exchange.persistent,true);
 assert.equal(status.server_api_configured,false);
 assert.equal(status.trained_weights,false);
});

test('Fractal reports its own registry modules while reusing root learning capabilities',async()=>{
 const {api}=runtime('/Fractal/');
 const status=await api.getStatus();
 assert.equal(status.site_id,'fractal');
 assert.equal(status.site_modules,2);
 assert.equal(status.learning_profile_site_id,'main');
});

test('federated result submission remains pending and is bound to the active site',async()=>{
 const {api}=runtime('/Risk/');
 const result=await api.publishResult({record_id:'risk-run-1'});
 assert.equal(result.source_site,'risk');
 assert.equal(result.validation_status,'pending');
 await assert.rejects(()=>api.publishResult({schema_version:'2.0.0',source_site:'qc',validation_status:'pending'}),/active specialist site/);
 await assert.rejects(()=>api.publishResult({schema_version:'2.0.0',source_site:'risk',validation_status:'validated'}),/pending review/);
});

test('shared records are read through the origin-scoped federation bridge',()=>{
 const {api}=runtime('/CEE/');
 assert.equal(api.listSharedRecords().length,1);
});
