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
test('statistical diagnostics reject non-finite values without silently dropping or misaligning samples',()=>{
 assert.throws(()=>api.regressionMetrics([1,NaN,3],[1,2,NaN]),/finite/i);
 assert.throws(()=>api.gaussianNll([1,NaN],[1,2],[1,1]),/finite/i);
 assert.throws(()=>api.intervalCoverage([1,2],[0,NaN],[2,3]),/finite/i);
 assert.throws(()=>api.conformalRadius([1,NaN]),/finite/i);
 assert.throws(()=>api.ewma([1,Infinity,3]),/finite/i);
 assert.throws(()=>api.zscoreOutliers([1,2,NaN]),/finite/i);
 assert.throws(()=>api.rollingMeanForecast([1,2,Infinity],2,1),/finite/i);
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

test('shared time-series and anomaly methods',()=>{
 assert.deepEqual(Array.from(api.ewma([1,2,3],.5)),[1,1.5,2.25]);
 assert.equal(api.zscoreOutliers([1,1,1,10],1).at(-1).outlier,true);
 assert.deepEqual(Array.from(api.rollingMeanForecast([1,2,3,4],2,3)),[3.5,3.5,3.5]);
});
test('module runner exposes statistical and physics capabilities',async()=>{
 const caps=await api.runModule('geospatial-data-hub');
 assert.ok(caps.statistical_methods.includes('quality_scoring'));
 const physics=await api.runModule('geospatial-data-hub',{task:'physics:capabilities'});
 assert.ok(physics.physics_plugins.includes('shallow_water_2d'));
});
test('global footer loads contracts, core, bridge and learning stack on static sites',()=>{
 const source=fs.readFileSync('assets/js/masa-global-footer.js','utf8');
 const sequence=['masa-singularity-contracts.js','masa-singularity-core.js','masa-federation-bridge.js','masa-learning-fabric.js','masa-cognitive-core.js','masa-federated-site.js'];
 let previous=-1;
 for(const file of sequence){const index=source.indexOf(file);assert.ok(index>previous,file+' is in ordered shared stack');previous=index;}
 assert.match(source,/loadLearningStack\(\);/);
});


test('module-specific statistical methods execute only when declared',async()=>{
 const quality=await api.runStatisticalMethod('geospatial-data-hub','quality_scoring',{
  rows:[{id:1,value:2},{id:2,value:null},{id:3,value:4}],requiredFields:['id','value']
 });
 assert.equal(quality.algorithm,'data_quality');
 assert.equal(quality.result.missing_cells,1);
 assert.equal(quality.result.completeness,5/6);
 const forecast=await api.runStatisticalMethod('systems-planning','forecasting',{values:[2,4,6,8],window:2,horizon:2});
 assert.deepEqual(Array.from(forecast.result.forecast),[7,7]);
 const classifier=await api.runStatisticalMethod('research-intelligence','classification',{
  features:[[-2],[-1],[1],[2]],targets:[0,0,1,1],options:{learningRate:.1,steps:2500}
 });
 assert.equal(classifier.algorithm,'binary_classification');
 assert.ok(classifier.result.predictProba([[-2],[2]])[0]<.2);
 await assert.rejects(()=>api.runStatisticalMethod('research-intelligence','poisson_models',{values:[1],exposure:2}),/not declared/i);
});
test('statistical method dispatcher validates domain inputs',async()=>{
 const rate=await api.runStatisticalMethod('fractal-orchestration','anomaly_detection',{values:[1,1,1,10],threshold:1});
 assert.equal(rate.result.at(-1).outlier,true);
 const metrics=await api.runStatisticalMethod('geospatial-data-hub','outlier_detection',{values:[1,2,3]});
 assert.equal(metrics.result.length,3);
});


test('Bayesian evidence fusion uses prior odds and independent likelihood ratios',async()=>{
 const result=await api.runStatisticalMethod('fractal-orchestration','bayesian_evidence_fusion',{
  priorProbability:.2,likelihoodRatios:[3,2]
 });
 assert.ok(Math.abs(result.result.posterior_probability-.6)<1e-12);
 assert.equal(result.result.assumption,'conditionally independent evidence given the hypothesis');
});

const fractalWindow={MASA:{},dispatchEvent:e=>events.push(e)};
const fractalContext={window:fractalWindow,location:{pathname:'/Fractal/'},CustomEvent:class{constructor(type,init){this.type=type;this.detail=init.detail}},
 fetch:async url=>({ok:true,json:async()=>url.includes('learning-fabric-registry')?registry:profile}),
 console,Promise,Set,Map,Math,Array,Number,Object,Error,TypeError,Date};
vm.runInNewContext(fs.readFileSync('assets/js/masa-learning-fabric.js','utf8'),fractalContext);
const fractalApi=fractalWindow.MASA.Learning;
test('Fractal systems branch uses the canonical root learning profile',async()=>{
 const state=await fractalApi.status();
 assert.equal(state.site_id,'fractal');
 assert.equal(state.profile_site_id,'main');
 assert.equal(state.site_name,'Fractal Systems Engineering');
 assert.equal(state.module_count,5);
});

const sdeProfile=JSON.parse(fs.readFileSync('SDE/data/learning-profile.json','utf8'));
const sdeWindow={MASA:{},dispatchEvent:e=>events.push(e)};
const sdeContext={window:sdeWindow,location:{pathname:'/MHRP/sde/'},CustomEvent:class{constructor(type,init){this.type=type;this.detail=init.detail}},
 fetch:async url=>({ok:true,json:async()=>url.includes('learning-fabric-registry')?registry:sdeProfile}),
 console,Promise,Set,Map,Math,Array,Number,Object,Error,TypeError,Date};
vm.runInNewContext(fs.readFileSync('assets/js/masa-learning-fabric.js','utf8'),sdeContext);
const sdeApi=sdeWindow.MASA.Learning;
test('SDE resolves its own structural learning profile and physics plugins',async()=>{
 const state=await sdeApi.status();
 assert.equal(state.site_id,'sde');
 assert.equal(state.module_count,6);
 assert.equal(await sdeApi.supportsPhysics('performance-response','euler_bernoulli_beam_1d'),true);
 assert.equal(await sdeApi.supportsPhysics('performance-response','wave_equation_1d'),true);
 assert.equal(await sdeApi.supportsPhysics('performance-response','shallow_water_2d'),false);
 const caps=await sdeApi.runModule('structural-system-selection');
 assert.ok(caps.statistical_methods.includes('ranking'));
 const physics=await sdeApi.runModule('performance-response',{task:'physics:capabilities'});
 assert.ok(physics.physics_plugins.includes('euler_bernoulli_beam_1d'));
 assert.equal(state.trained_weights,false);
 assert.equal(state.field_validated,false);
});
