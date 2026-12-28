(()=>{'use strict';
const ROOT='https://m-amin-saleh-ahmadi.github.io/';
const REGISTRY_URL=ROOT+'data/learning-fabric-registry.json';
const NS=window.MASA=window.MASA||{};
if(NS.Learning&&NS.Learning.version)return;
const SITE_PATHS=[['/R-D/','rd'],['/Risk/','risk'],['/MHRP/','mhrp'],['/QC/','qc'],['/CEE/','cee']];
const siteId=SITE_PATHS.find(([prefix])=>location.pathname.startsWith(prefix))?.[1]||'main';
const site=({main:'',rd:'R-D/',risk:'Risk/',mhrp:'MHRP/',qc:'QC/',cee:'CEE/'})[siteId];
const profileUrl=ROOT+site+'data/learning-profile.json';
let registryPromise=null,profilePromise=null,registry=null,profile=null;
const finiteArray=a=>Array.from(a||[],Number).filter(Number.isFinite);
function regressionMetrics(actual,predicted){
 const y=finiteArray(actual),p=finiteArray(predicted);
 if(!y.length||y.length!==p.length)throw new TypeError('Matching non-empty finite arrays are required');
 const e=p.map((v,i)=>v-y[i]),mean=y.reduce((a,b)=>a+b,0)/y.length,ss=y.reduce((s,v)=>s+(v-mean)**2,0),sse=e.reduce((s,v)=>s+v*v,0);
 return{n:y.length,bias:e.reduce((a,b)=>a+b,0)/y.length,mae:e.reduce((s,v)=>s+Math.abs(v),0)/y.length,rmse:Math.sqrt(sse/y.length),r2:ss?1-sse/ss:null};
}
function gaussianNll(actual,mean,variance){
 const y=finiteArray(actual),m=finiteArray(mean),v=finiteArray(variance);
 if(!y.length||y.length!==m.length||y.length!==v.length||v.some(x=>x<=0))throw new TypeError('Matching arrays and positive variances are required');
 return y.reduce((s,x,i)=>s+.5*(Math.log(2*Math.PI*v[i])+(x-m[i])**2/v[i]),0)/y.length;
}
function intervalCoverage(actual,lower,upper){
 const y=finiteArray(actual),lo=finiteArray(lower),hi=finiteArray(upper);
 if(!y.length||y.length!==lo.length||y.length!==hi.length||lo.some((x,i)=>x>hi[i]))throw new TypeError('Invalid interval arrays');
 const covered=y.filter((x,i)=>x>=lo[i]&&x<=hi[i]).length;
 return{coverage:covered/y.length,covered,n:y.length};
}
function conformalRadius(residuals,alpha=.1){
 const a=finiteArray(residuals).map(Math.abs).sort((x,y)=>x-y);
 if(!a.length||!(alpha>0&&alpha<1))throw new TypeError('Residuals and alpha in (0,1) are required');
 return a[Math.min(a.length-1,Math.max(0,Math.ceil((a.length+1)*(1-alpha))-1))];
}
function assertNoLeakage(trainIds,evaluationIds){
 const test=new Set(evaluationIds||[]),overlap=(trainIds||[]).filter(x=>test.has(x));
 if(overlap.length)throw new Error('Train/evaluation leakage: '+overlap.slice(0,5).join(','));
 return true;
}
function ewma(values,lambda=.2){
 const a=finiteArray(values);if(!a.length||!(lambda>0&&lambda<=1))throw new TypeError('EWMA needs finite values and lambda in (0,1]');
 let z=a[0];return a.map((v,i)=>{if(i)z=lambda*v+(1-lambda)*z;return z;});
}
async function readJson(url){const r=await fetch(url,{cache:'no-cache',credentials:'omit'});if(!r.ok)throw new Error('Learning registry HTTP '+r.status);return r.json();}
function getRegistry(refresh=false){if(refresh)registryPromise=null;if(!registryPromise)registryPromise=readJson(REGISTRY_URL).then(v=>{if(v.schema_version!=='1.0.0'||!Array.isArray(v.sites)||!Array.isArray(v.physics_plugins))throw Error('Invalid learning registry schema');registry=v;emit('registry:loaded',{site_count:v.sites.length,plugin_count:v.physics_plugins.length});return v;}).catch(e=>{registryPromise=null;emit('registry:error',{message:e.message});throw e;});return registryPromise;}
function getProfile(refresh=false){if(refresh)profilePromise=null;if(!profilePromise)profilePromise=readJson(profileUrl).then(v=>{if(v.schema_version!=='1.0.0'||v.site_id!==siteId||!Array.isArray(v.modules))throw Error('Invalid learning profile for '+siteId);profile=v;emit('profile:loaded',{site_id:siteId,module_count:v.modules.length});return v;}).catch(e=>{profilePromise=null;emit('profile:error',{site_id:siteId,message:e.message});throw e;});return profilePromise;}
function emit(type,detail){window.dispatchEvent(new CustomEvent('masa:learning:'+type,{detail}));}
async function status(){const [r,p]=await Promise.all([getRegistry(),getProfile()]);return{version:'1.0.0',site_id:siteId,site_name:p.site_name,module_count:p.modules.length,physics_plugins:p.physics_plugins,statistical_methods:p.statistical_core,trained_weights:r.governance.trained_weights_available,field_validated:r.governance.field_validation_complete,profile_loaded:true,registry_loaded:true};}
function createRunEnvelope(input){
 if(!NS.Interoperability)throw new Error('Singularity interoperability contract is not loaded');
 const p=profile||null;if(!p)throw new Error('Load the learning profile before creating a run envelope');
 return NS.Interoperability.createEnvelope({record_id:input.record_id,source_site:siteId,created_at:input.created_at||new Date().toISOString(),units:input.units||{},method:'learning-fabric/'+(input.model_id||'unspecified'),assumptions:input.assumptions||[],data:{model_id:input.model_id||null,task_id:input.task_id||null,metrics:input.metrics||{},uncertainty:input.uncertainty||null,model_version:input.model_version||null},provenance:{sources:input.sources||[{id:'learning-profile:'+siteId}]},validation_status:'pending',uncertainty:input.uncertainty||{}});
}
const api={version:'1.0.0',root:ROOT,siteId,profileUrl,registryUrl:REGISTRY_URL,getRegistry,getProfile,status,regressionMetrics,gaussianNll,intervalCoverage,conformalRadius,assertNoLeakage,ewma,createRunEnvelope,emit};
NS.Learning=api;
Promise.all([getRegistry(),getProfile()]).then(()=>emit('ready',{site_id:siteId})).catch(error=>console.warn('M.A.S.A. Learning Fabric is not ready:',error));
})();