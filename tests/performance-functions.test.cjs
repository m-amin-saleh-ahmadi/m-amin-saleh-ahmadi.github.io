'use strict';
const assert=require('node:assert/strict');
const {calculateMultiHazardPerformance,invNorm}=require('../assets/js/masa-performance-functions.js');
assert.ok(Math.abs(invNorm(.975)-1.95996398454)<1e-8);
const input={scenario_classes_mutually_exclusive:true,scenarios:[
{id:'earthquake',annual_rate:.1,limit_states:[
{id:'IO',performance_level:'Operational',demand_samples:[2,4,6,8],capacity_samples:[3,5,5,9]},
{id:'LS',performance_level:'Life Safety',demand_samples:[2,4,6,8],capacity_samples:[5,7,7,10]}]},
{id:'flood',annual_rate:.05,limit_states:[
{id:'IO',performance_level:'Operational',demand_samples:[1,3,5,7],capacity_samples:[2,2,6,8]},
{id:'LS',performance_level:'Life Safety',demand_samples:[1,3,5,7],capacity_samples:[4,4,8,9]}]},
{id:'earthquake_then_flood',annual_rate:.01,limit_states:[
{id:'IO',performance_level:'Operational',demand_samples:[4,7,9,11],capacity_samples:[3,8,8,12]},
{id:'LS',performance_level:'Life Safety',demand_samples:[4,7,9,11],capacity_samples:[6,9,10,12]}]}
]};
const r=calculateMultiHazardPerformance(input);
const op=r.performance_results.find(x=>x.performance_level==='Operational');
const ls=r.performance_results.find(x=>x.performance_level==='Life Safety');
assert.ok(Math.abs(op.annual_failure_frequency-(.1*.25+.05*.25+.01*.5))<1e-12);
assert.ok(Math.abs(op.annual_probability_of_exceedance_poisson-(1-Math.exp(-.0425)))<1e-12);
assert.ok(Math.abs(ls.annual_failure_frequency-(.1*0+.05*0+.01*.25))<1e-12);
assert.equal(op.scenario_results.length,3);
assert.throws(()=>calculateMultiHazardPerformance({...input,scenario_classes_mutually_exclusive:false}),/mutually_exclusive/);
assert.throws(()=>calculateMultiHazardPerformance({...input,scenarios:[{id:'bad',annual_rate:-1,limit_states:[{id:'x',performance_level:'x',demand_samples:[1],capacity_samples:[2]}]}]}),/Annual rates cannot be negative/);
assert.throws(()=>calculateMultiHazardPerformance({...input,scenarios:[{id:'bad',annual_rate:1,limit_states:[{id:'x',performance_level:'x',demand_samples:[1,2],capacity_samples:[2]}]}]}),/equal length/);
assert.throws(()=>calculateMultiHazardPerformance({...input,scenarios:[input.scenarios[0],input.scenarios[0]]}),/unique/);
console.log('Performance functions tests passed: paired limit states, sample weighting, PoF, beta, Poisson annual exceedance and validation.');
