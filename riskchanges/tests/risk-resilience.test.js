const assert=require('node:assert/strict');
const E=require('../risk-resilience-engine.js');
const close=(a,b,t=1e-8)=>assert.ok(Math.abs(a-b)<=t, a+' != '+b);
const model={
 assets:[{id:'A',name:'Test asset',value:1000,currency:'USD',priceYear:2026,exposure:.5}],
 hazards:[
  {id:'H1',name:'Hazard one',frequency:.1,intensity:1,curve:[[0,0],[2,1]]},
  {id:'H2',name:'Hazard two',frequency:.2,intensity:1,curve:[[0,0],[2,1]]}
 ],
 jointEvents:[{id:'J1',name:'Joint event',hazardIds:['H1','H2'],frequency:.01,interaction:.2}]
};
const r=E.calculate(model);
close(r.totalAssetValue,1000);close(r.exposedAssetValue,500);close(r.exposureFraction,.5);
close(r.scenarioDetails[0].eventLoss,250);close(r.scenarioDetails[0].annualizedContribution,25);
close(r.scenarioDetails[2].eventLoss,400);close(r.scenarioDetails[2].annualizedContribution,4);
close(r.annualAverageLoss,79);assert.equal(r.currency,'USD');assert.equal(r.priceYear,2026);close(r.lossExceedance[0].annualExceedanceRate,.01);close(r.lossExceedance[1].annualExceedanceRate,.31);close(r.maximumScenarioLoss,400);
close(E.damageRatio([[0,0],[2,1]],1),.5);
const normal=E.distributionStats({type:'normal',params:{mean:4,sd:2}});
close(normal.mean,4);close(normal.sd,2);close(normal.skewness,0);close(E.distributionQuantile({type:'normal',params:{mean:4,sd:2}},.5),4,1e-6);
const tri=E.distributionStats({type:'triangular',params:{min:0,mode:0,max:1}});
close(tri.mean,1/3);close(tri.variance,1/18);
const beta={type:'beta',params:{alpha:2,beta:2}};
close(E.cdf(beta,.5),.5,1e-6);close(E.distributionQuantile(beta,.5),.5,1e-6);
close(E.pdf({type:'uniform',params:{min:0,max:2}},1),.5);
close(E.eventRate({annualProbability:.01}),-Math.log(.99));
close(E.eventRate({frequency:.1}),.1);
const cap={anticipation:{value:1,weight:1},absorption:{value:1,weight:1},adaptation:{value:1,weight:1},response:{value:1,weight:1},recovery:{value:1,weight:1}};
const res=E.resilience(cap,.4,30,365);close(res.capacityIndex,1);close(res.serviceResilienceIndex,1-.4*30/(2*365));
const mc=E.monteCarlo(model,{type:'normal',params:{mean:1,sd:0}},1000,42);
close(mc.mean,79);close(mc.sd,0);close(mc.quantiles.p95,79);
assert.throws(()=>E.monteCarlo(model,{type:'normal',params:{mean:0,sd:1}},1000,42),/negative/);
assert.throws(()=>E.calculate({...model,assets:[]}),/at least one/);
assert.throws(()=>E.calculate({...model,assets:[{...model.assets[0],value:null}]}),/non-negative value/);
assert.throws(()=>E.calculate({...model,assets:[model.assets[0],{...model.assets[0],name:'Duplicate'}]}),/unique/);
assert.throws(()=>E.eventRate({frequency:-.1}),/non-negative/);
assert.throws(()=>E.eventRate({annualProbability:1}),/\[0,1\)/);
assert.throws(()=>E.eventRate({frequency:.1,annualProbability:.1}),/OR annualProbability/);
assert.throws(()=>E.calculate({...model,assets:[{...model.assets[0],value:''}]}),/explicit non-negative value/);
assert.throws(()=>E.calculate({...model,assets:[{...model.assets[0],exposure:''}]}),/explicit non-negative value/);
assert.throws(()=>E.calculate({...model,hazards:[{...model.hazards[0],intensity:''}]}),/explicit non-negative finite intensity/);
assert.throws(()=>E.calculate({...model,hazards:[model.hazards[0],{...model.hazards[1],id:model.hazards[0].id}]}),/IDs must be present and unique/);
assert.throws(()=>E.calculate({...model,jointEvents:[{...model.jointEvents[0],id:model.hazards[0].id}]}),/distinct from hazard scenario IDs/);
assert.throws(()=>E.resilience(cap,.4,Infinity,365),/recovery must be finite/);
assert.throws(()=>E.monteCarlo(model,{type:'normal',params:{mean:1,sd:0}},1000,0),/seed must be an integer/);
const unbounded=[['normal',{type:'normal',params:{mean:0,sd:1}}],['lognormal',{type:'lognormal',params:{mu:0,sigma:.25}}],['weibull',{type:'weibull',params:{shape:2,scale:1}}],['exponential',{type:'exponential',params:{scale:1}}]];
for(const [name,d] of unbounded){assert.equal(E.distributionQuantile(d,1),Infinity,name+' upper endpoint is unbounded');}
assert.equal(E.distributionQuantile({type:'normal',params:{mean:4,sd:0}},0),4,'degenerate normal lower quantile');
assert.equal(E.distributionQuantile({type:'normal',params:{mean:4,sd:0}},1),4,'degenerate normal upper quantile');
assert.equal(E.distributionQuantile({type:'lognormal',params:{mu:Math.log(3),sigma:0}},0),3,'degenerate lognormal lower quantile');
assert.equal(E.distributionQuantile({type:'lognormal',params:{mu:Math.log(3),sigma:0}},1),3,'degenerate lognormal upper quantile');
assert.throws(()=>E.distributionStats({type:'normal',params:{mean:0,sd:''}}),/Invalid or missing/);
assert.throws(()=>E.eventRate({frequency:.1,annualProbability:.1}),/OR annualProbability/);
assert.throws(()=>E.calculate({...model,assets:[{...model.assets[0],value:''}]}),/explicit non-negative value/);
assert.throws(()=>E.calculate({...model,assets:[{...model.assets[0],exposure:''}]}),/explicit non-negative value/);
assert.throws(()=>E.calculate({...model,hazards:[{...model.hazards[0],intensity:''}]}),/explicit non-negative finite intensity/);
assert.throws(()=>E.calculate({...model,hazards:[model.hazards[0],{...model.hazards[1],id:model.hazards[0].id}]}),/IDs must be present and unique/);
assert.throws(()=>E.calculate({...model,jointEvents:[{...model.jointEvents[0],id:model.hazards[0].id}]}),/distinct from hazard scenario IDs/);
assert.throws(()=>E.resilience(cap,.4,Infinity,365),/recovery must be finite/);
assert.throws(()=>E.monteCarlo(model,{type:'normal',params:{mean:1,sd:0}},1000,0),/seed must be an integer/);
const unbounded=[['normal',{type:'normal',params:{mean:0,sd:1}}],['lognormal',{type:'lognormal',params:{mu:0,sigma:.25}}],['weibull',{type:'weibull',params:{shape:2,scale:1}}],['exponential',{type:'exponential',params:{scale:1}}]];
for(const [name,d] of unbounded){assert.equal(E.distributionQuantile(d,1),Infinity,name+' upper endpoint is unbounded');}
assert.equal(E.distributionQuantile({type:'normal',params:{mean:4,sd:0}},0),4,'degenerate normal lower quantile');
assert.equal(E.distributionQuantile({type:'normal',params:{mean:4,sd:0}},1),4,'degenerate normal upper quantile');
assert.throws(()=>E.distributionStats({type:'normal',params:{mean:0,sd:''}}),/Invalid or missing/);
const probabilityModel={assets:[{id:'P',name:'Population asset',value:100,currency:'USD',priceYear:2026,exposure:.5,population:200}],hazards:[{id:'P1',name:'AEP event',annualProbability:.01,intensity:1,curve:[[0,0],[2,1]]}]};
const pr=E.calculate(probabilityModel);close(pr.exposedPopulation,100);close(pr.annualAverageLoss,-Math.log(.99)*25);
console.log('Risk & resilience engine regression tests: PASS');
