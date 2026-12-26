'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
class FakeElement{
 constructor(id){this.id=id;this.value='';this.textContent='';this.className='';this.style={};this.files=[];this.handlers={};this.children=[];}
 addEventListener(name,fn){this.handlers[name]=fn;}
 replaceChildren(){this.children=[];}
 append(child){this.children.push(child);}
 click(){if(this.handlers.click)this.handlers.click();}
}
const els=new Map();
const document={readyState:'complete',getElementById(id){if(!els.has(id))els.set(id,new FakeElement(id));return els.get(id);},createElement(tag){return new FakeElement(tag);},addEventListener(){}};
const values={
 rsHazard:'.7',rsExposure:'.8',rsVulnerability:'.6',rsCapacity:'.5',
 rsScenarioJson:JSON.stringify([
  {name:'Flood',annualProbability:.02,assets:[{value:1000000,exposure:.8,damageRatio:.25},{value:500000,exposure:.4,damageRatio:.1}]},
  {name:'Earthquake',returnPeriodYears:100,assets:[{value:1000000,exposure:1,damageRatio:.35},{value:500000,exposure:1,damageRatio:.5}]}
 ]),
 rsBaselineAAL:'200000',rsResidualAAL:'80000',rsCapex:'400000',rsMaint:'12000',rsOtherBenefit:'0',rsYears:'30',rsDiscount:'5',
 rsDirect:'100',rsDowntime:'50',rsResponseCost:'20',rsRecoveryCost:'30',rsEnvironment:'10',rsSocial:'15',
 rsCap_anticipation:'.7',rsW_anticipation:'1',rsCap_absorption:'.6',rsW_absorption:'1',rsCap_adaptation:'.6',rsW_adaptation:'1',rsCap_response:'.7',rsW_response:'1',rsCap_recovery:'.5',rsW_recovery:'1',
 rsServiceImpact:'.4',rsRecoveryTime:'30',rsHorizon:'365',rsSiteHazard:'.7',rsSiteHazardW:'2',rsSiteGeoScore:'.7',rsSiteGeoW:'3',rsSiteTopo:'.8',rsSiteTopoW:'1',rsSiteAccess:'.6',rsSiteAccessW:'1',rsSiteEnv:'.8',rsSiteEnvW:'2'
};
for(const [id,value] of Object.entries(values))document.getElementById(id).value=value;
for(const id of ['rsGateHazard','rsGateGeo','rsGateEnv'])document.getElementById(id).checked=true;
const context={document,console,Math,Number,JSON,Array,Map,Set,Promise,FileReader:function(){},Blob:function(){},URL:{createObjectURL(){return 'blob:';},revokeObjectURL(){}},Date};
vm.runInNewContext(fs.readFileSync('assets/js/masa-risk-studio.js','utf8'),context,{filename:'masa-risk-studio.js'});
const click=id=>document.getElementById(id).click();
click('rsCalcComponents');
assert.ok(Math.abs(Number(document.getElementById('rsRiskRaw').textContent)-.672)<1e-12,'component index');
click('rsCalcAAL');
const expected=220000*(-Math.log1p(-.02))+600000*(-Math.log1p(-.01));
const aal=Number(document.getElementById('rsAAL').textContent.replaceAll(',',''));
assert.ok(Math.abs(aal-expected)<.02,'Poisson AAL and return-period conversion');
assert.equal(document.getElementById('rsAALRows').children.length,2,'scenario rows');
click('rsCalcCBA');
assert.ok(Number.isFinite(Number(document.getElementById('rsNPV').textContent.replaceAll(',',''))),'NPV');
assert.ok(Number(document.getElementById('rsBCR').textContent)>0,'BCR');
click('rsCalcImpact');
assert.equal(Number(document.getElementById('rsImpactTotal').textContent.replaceAll(',','')),225,'impact ledger');
click('rsCalcResilience');
assert.ok(Number(document.getElementById('rsCapacityIndex').textContent)>0,'capacity index');
assert.ok(Number(document.getElementById('rsServiceIndex').textContent)<=1,'service resilience');
click('rsCalcSite');
assert.ok(Number(document.getElementById('rsSiteIndex').textContent)>0,'site suitability index');
document.getElementById('rsGateGeo').checked=false;
click('rsCalcSite');
assert.match(document.getElementById('rsSiteDecision').textContent,/EXCLUDED/,'hard constraint veto');
document.getElementById('rsScenarioJson').value='[]';
click('rsCalcAAL');
assert.match(document.getElementById('rsStatus').textContent,/at least one scenario/i,'empty scenario validation');
console.log('Risk studio regression tests: OK');
