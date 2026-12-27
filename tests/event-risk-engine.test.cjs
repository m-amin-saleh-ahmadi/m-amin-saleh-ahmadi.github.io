'use strict';
const assert=require('node:assert/strict');
const {calculateEventSetRisk}=require('../assets/js/masa-event-risk-engine.js');
const input={currency:'USD',price_year:2025,event_classes_disjoint:true,thresholds:[0,50,100],events:[
{id:'flood-A',annual_rate:0.1,loss_samples:[{loss:0,weight:0.5},{loss:100,weight:0.5}]},
{id:'quake-A',annual_rate:0.02,loss_samples:[{loss:200,weight:1}]}
]};
const r=calculateEventSetRisk(input);
assert.equal(r.aal,9);
assert.ok(Math.abs(r.annual_event_rate-0.12)<1e-12);
assert.equal(r.loss_exceedance[0].annual_exceedance_rate,0.07);
assert.equal(r.loss_exceedance[1].annual_exceedance_rate,0.07);
assert.equal(r.loss_exceedance[2].annual_exceedance_rate,0.02);
assert.ok(Math.abs(r.loss_exceedance[0].probability_at_least_one_in_one_year-(1-Math.exp(-0.07)))<1e-12);
assert.throws(()=>calculateEventSetRisk({...input,event_classes_disjoint:false}),/event_classes_disjoint/);
assert.throws(()=>calculateEventSetRisk({...input,events:[...input.events,input.events[0]]}),/Duplicate event id/);
assert.throws(()=>calculateEventSetRisk({...input,events:[{id:'bad',annual_rate:-1,loss_samples:[1]}]}),/cannot be negative/);
assert.throws(()=>calculateEventSetRisk({...input,events:[{id:'bad',annual_rate:1,loss_samples:[{loss:10,weight:0}]}]}),/positive value/);
assert.throws(()=>calculateEventSetRisk({...input,currency:''}),/currency/);
console.log('Event-set risk engine tests passed: weighted conditional loss, AAL, exceedance rates, Poisson AEP, and input guards.');
