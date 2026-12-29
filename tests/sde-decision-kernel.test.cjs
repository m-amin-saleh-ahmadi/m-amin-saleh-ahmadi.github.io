'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('SDE/assets/js/sde-decision-kernel.js','utf8');
const context={window:{},Math,JSON,Number,Object,Array,Set,String,TypeError};
vm.runInNewContext(source,context,{filename:'sde-decision-kernel.js'});
const K=context.window.SDEDecision;
assert.equal(K.version,'2.0.0');
assert.equal(K.criteria.length,12);
assert.ok(K.alternatives.length>=20,'Structural alternative catalogue should cover multiple asset sectors');
const methods=['ws','wpm','topsis','vikor','promethee','electre','waspas','moora','copras'];
for(const method of methods){
 const result=K.evaluate(K.clone(K.alternatives),K.clone(K.criteria),method,undefined,{v:.35});
 assert.equal(result.ranked.length,K.alternatives.length,method+' must rank all feasible alternatives');
 assert.ok(result.ranked.every(x=>Number.isFinite(x.score)),method+' returned a non-finite score');
 for(let i=1;i<result.ranked.length;i++)assert.ok(result.ranked[i-1].score>=result.ranked[i].score-1e-12,method+' ranking is not sorted');
 assert.ok(Math.abs(result.weights.reduce((a,b)=>a+b,0)-1)<1e-10,method+' weights are not normalised');
}
const gated=K.clone(K.alternatives);gated[0].feasible=false;
assert.ok(!K.evaluate(gated,K.criteria,'ws').ranked.some(x=>x.id===gated[0].id),'Infeasible candidate leaked into ranking');
assert.match(K.evaluate(gated.map(x=>({...x,feasible:false})),K.criteria,'ws').error,/No feasible/);
const p=K.pareto(K.alternatives,K.criteria,['safety','capital','carbon']);
assert.ok(p.length>0&&p.length<=K.alternatives.length,'Pareto set invalid');
for(const id of p)assert.ok(K.alternatives.some(x=>x.id===id&&x.feasible),'Pareto set includes unknown or infeasible candidate');
const sim1=K.sensitivity(K.alternatives,K.criteria,'topsis',250),sim2=K.sensitivity(K.alternatives,K.criteria,'topsis',250);
assert.deepEqual(sim1,sim2,'Seeded sensitivity simulation must be deterministic');
assert.ok(Math.abs(sim1.reduce((s,x)=>s+x.frequency,0)-1)<1e-10,'Sensitivity winner frequencies must sum to one');
const w=[.4,.3,.2,.1],matrix=w.map((a,i)=>w.map((b,j)=>a/b));
const ahp=K.ahpWeights(matrix);
assert.throws(()=>K.ahpWeights([[1,10],[.1,1]]),/1\/9–9/);
assert.throws(()=>K.ahpWeights([[1.1,2],[.5,1]]),/diagonal/);
assert.ok(Math.abs(ahp.weights[0]-.4)<1e-10&&ahp.CR<1e-10,'AHP must recover a perfectly consistent priority vector');
assert.ok(K.csv(K.evaluate(K.alternatives,K.criteria,'ws').ranked,K.criteria).startsWith('"id","name"'),'CSV export header missing');

assert.throws(()=>K.normalWeights(K.criteria,[-1,...K.criteria.slice(1).map(x=>x.weight)]),/non-negative/);
assert.throws(()=>K.ahpWeights(Array.from({length:16},(_,i)=>Array.from({length:16},(_,j)=>i===j?1:1))),/2–15/);
assert.throws(()=>K.evaluate([{id:'a',feasible:true,values:[1,0]},{id:'b',feasible:true,values:[2,0]}],[{direction:'benefit',weight:.5},{direction:'cost',weight:.5}],'copras'),/positive aggregate cost/);
assert.throws(()=>K.evaluate(K.alternatives,K.criteria,'vikor',undefined,{v:1.2}),/between 0 and 1/);

console.log('SDE decision kernel tests passed: 9 ranking methods, feasibility gates, Pareto, deterministic sensitivity, AHP and CSV export.');
