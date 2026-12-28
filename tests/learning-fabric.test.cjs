const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const registry=JSON.parse(fs.readFileSync('data/learning-fabric-registry.json','utf8'));
const profile=JSON.parse(fs.readFileSync('data/learning-profile.json','utf8'));
const events=[];
const window={MASA:{},dispatchEvent:e=>events.push(e)};
const context={window,location:{pathname:'/'},CustomEvent:class{constructor(type,init){this.type=type;this.detail=init.detail}},
 fetch:async url=>({ok:true,json:async()=>url.includes('learning-fabric-registry')?registry:profile}),
 console,Promise,Set,Map,Math,Array,Number,Object,Error,TypeError,Date};
vm.runInNewContext(fs.readFileSync('assets/js/masa-learning-fabric.js','utf8'),context);
const api=window.MASA.Learning;
test('shared statistical metrics are finite and deterministic',()=>{
 const m=api.regressionMetrics([1,2,3],[1,3,2]);
 assert.equal(m.mae,2/3);assert.ok(Math.abs(m.rmse-Math.sqrt(2/3))<1e-12);
 assert.equal(m.bias,0);
});
test('Gaussian NLL and interval calibration diagnostics',()=>{
 assert.ok(Number.isFinite(api.gaussianNll([1,2],[1,2],[.5,.5])));
 assert.equal(api.intervalCoverage([1,2],[0,1.5],[1.5,2.5]).coverage,1);
 assert.equal(api.conformalRadius([1,2,3,4],.25),4);
});
test('leakage guard rejects intersecting partitions',()=>{
 assert.equal(api.assertNoLeakage(['a'],['b']),true);
 assert.throws(()=>api.assertNoLeakage(['a'],['a']),/leakage/i);
});
test('module registry routes shared statistical learners',async()=>{
 const model=await api.fitModuleRegression('fractal-orchestration',[[0],[1],[2],[3]],[1,3,5,7],{alpha:0,learningRate:.03,steps:3000});
 assert.ok(Math.abs(model.predict([[4]])[0]-9)<.15);
 const classifier=await api.fitModuleClassification('fractal-orchestration',[[-2],[-1],[1],[2]],[0,0,1,1],{learningRate:.1,steps:2500});
 const probabilities=classifier.predictProba([[-2],[2]]);
 assert.ok(probabilities[0]<.2&&probabilities[1]>.8);
 assert.equal(await api.supportsPhysics('geospatial-data-hub','shallow_water_2d'),true);
 assert.equal(await api.supportsPhysics('research-intelligence','shallow_water_2d'),false);
});
test('EWMA preserves sample count and profile loads',async()=>{
 assert.equal(api.ewma([1,2,3],.5).length,3);
 const p=await api.getProfile();assert.equal(p.site_id,'main');assert.equal(p.modules.length,5);
});
