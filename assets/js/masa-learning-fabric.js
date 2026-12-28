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
function zscoreOutliers(values,threshold=3){
 const a=finiteArray(values);if(a.length<2||!(threshold>0))throw new TypeError('At least two values and a positive threshold are required');
 const mean=a.reduce((s,v)=>s+v,0)/a.length,sd=Math.sqrt(a.reduce((s,v)=>s+(v-mean)**2,0)/a.length);
 return a.map((value,index)=>({index,value,z_score:sd?(value-mean)/sd:0,outlier:sd?Math.abs((value-mean)/sd)>=threshold:false}));
}
function rollingMeanForecast(values,windowSize=3,horizon=1){
 const a=finiteArray(values),w=Math.floor(windowSize),h=Math.floor(horizon);
 if(a.length<w||w<1||h<1)throw new TypeError('Insufficient values or invalid window/horizon');
 const mean=a.slice(-w).reduce((s,v)=>s+v,0)/w;return Array(h).fill(mean);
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
function fitRidge(features,targets,options={}){
 const x=(features||[]).map(row=>[1,...Array.from(row||[],Number)]),y=finiteArray(targets);
 if(!x.length||x.length!==y.length||x.some(row=>row.length!==x[0].length||row.some(v=>!Number.isFinite(v))))throw new TypeError('A finite rectangular feature matrix matching targets is required');
 const alpha=Number(options.alpha??1e-3),lr=Number(options.learningRate??.02),steps=Math.max(1,Math.floor(options.steps??2000));
 if(alpha<0||!(lr>0)||!Number.isFinite(lr))throw new TypeError('Invalid ridge optimizer settings');
 let beta=Array(x[0].length).fill(0);
 for(let k=0;k<steps;k++){const grad=Array(beta.length).fill(0);x.forEach((row,i)=>{const error=row.reduce((s,v,j)=>s+v*beta[j],0)-y[i];row.forEach((v,j)=>grad[j]+=2*error*v/x.length)});for(let j=1;j<beta.length;j++)grad[j]+=2*alpha*beta[j];beta=beta.map((v,j)=>v-lr*grad[j]);}
 return{algorithm:'ridge-regression',coefficients:beta,alpha,steps,predict:rows=>(rows||[]).map(row=>beta[0]+row.reduce((s,v,j)=>s+Number(v)*beta[j+1],0))};
}
function fitLogistic(features,targets,options={}){
 const x=(features||[]).map(row=>[1,...Array.from(row||[],Number)]),y=Array.from(targets||[],Number);
 if(!x.length||x.length!==y.length||y.some(v=>v!==0&&v!==1)||x.some(row=>row.length!==x[0].length||row.some(v=>!Number.isFinite(v))))throw new TypeError('A finite rectangular feature matrix and binary targets are required');
 const alpha=Number(options.alpha??1e-3),lr=Number(options.learningRate??.05),steps=Math.max(1,Math.floor(options.steps??2000));
 if(alpha<0||!(lr>0)||!Number.isFinite(lr))throw new TypeError('Invalid logistic optimizer settings');
 let beta=Array(x[0].length).fill(0);
 for(let k=0;k<steps;k++){const grad=Array(beta.length).fill(0);x.forEach((row,i)=>{const z=Math.max(-40,Math.min(40,row.reduce((s,v,j)=>s+v*beta[j],0))),p=1/(1+Math.exp(-z));row.forEach((v,j)=>grad[j]+=(p-y[i])*v/x.length)});for(let j=1;j<beta.length;j++)grad[j]+=alpha*beta[j];beta=beta.map((v,j)=>v-lr*grad[j]);}
 const predictProba=rows=>(rows||[]).map(row=>{const z=Math.max(-40,Math.min(40,beta[0]+row.reduce((s,v,j)=>s+Number(v)*beta[j+1],0)));return 1/(1+Math.exp(-z));});
 return{algorithm:'binary-logistic',coefficients:beta,alpha,steps,predictProba};
}
const adapters=new Map();
async function listModules(){const p=await getProfile();return p.modules.slice();}
async function getModule(moduleId){const p=await getProfile();return p.modules.find(m=>m.id===moduleId)||null;}
async function supportsPhysics(moduleId,pluginId){const [m,r]=await Promise.all([getModule(moduleId),getRegistry()]);return !!m&&Array.isArray(m.physics)&&m.physics.includes(pluginId)&&r.physics_plugins.some(x=>x.id===pluginId);}
async function registerAdapter(moduleId,adapter){if(!await getModule(moduleId))throw new Error('Unknown learning module: '+moduleId);if(!adapter||typeof adapter.run!=='function')throw new TypeError('Module adapter must expose run(input)');adapters.set(moduleId,adapter);emit('adapter:registered',{module_id:moduleId});return true;}
async function runModule(moduleId,input={}){
 const module=await getModule(moduleId);if(!module)throw new Error('Unknown learning module: '+moduleId);
 const task=input.task||'capabilities';let result;
 if(adapters.has(moduleId))result=await adapters.get(moduleId).run(input);
 else if(task==='regression:fit')result=fitRidge(input.features,input.targets,input.options||{});
 else if(task==='classification:fit')result=fitLogistic(input.features,input.targets,input.options||{});
 else if(task==='metrics')result=regressionMetrics(input.actual,input.predicted);
 else if(task==='uncertainty')result={gaussian_nll:gaussianNll(input.actual,input.mean,input.variance),coverage:intervalCoverage(input.actual,input.lower,input.upper),conformal_radius:conformalRadius(input.calibrationResiduals,input.alpha??.1)};
 else if(task==='physics:capabilities')result={module_id:moduleId,physics_plugins:(module.physics||[]).slice(),execution:'Use the validated Python/PyTorch engine with module-specific units, governing equations and boundary conditions.'};
 else result={module_id:moduleId,statistical_methods:(module.statistical||[]).slice(),physics_plugins:(module.physics||[]).slice(),learning_mode:module.learning_mode};
 emit('module:result',{module_id:moduleId,task,result});return result;
}
async function fitModuleRegression(moduleId,features,targets,options={}){if(!await getModule(moduleId))throw new Error('Unknown learning module: '+moduleId);const model=fitRidge(features,targets,options);emit('model:fitted',{module_id:moduleId,algorithm:model.algorithm,samples:targets.length});return model;}
async function fitModuleClassification(moduleId,features,targets,options={}){if(!await getModule(moduleId))throw new Error('Unknown learning module: '+moduleId);const model=fitLogistic(features,targets,options);emit('model:fitted',{module_id:moduleId,algorithm:model.algorithm,samples:targets.length});return model;}

const api={version:'1.0.0',root:ROOT,siteId,profileUrl,registryUrl:REGISTRY_URL,getRegistry,getProfile,status,listModules,getModule,supportsPhysics,registerAdapter,runModule,fitModuleRegression,fitModuleClassification,fitRidge,fitLogistic,regressionMetrics,gaussianNll,intervalCoverage,conformalRadius,assertNoLeakage,ewma,zscoreOutliers,rollingMeanForecast,createRunEnvelope,emit};
NS.Learning=api;
Promise.all([getRegistry(),getProfile()]).then(()=>emit('ready',{site_id:siteId})).catch(error=>console.warn('M.A.S.A. Learning Fabric is not ready:',error));
})();