(()=>{'use strict';
const ROOT='https://m-amin-saleh-ahmadi.github.io/';
const REGISTRY_URL=ROOT+'data/learning-fabric-registry.json';
const NS=window.MASA=window.MASA||{};
if(NS.Learning&&NS.Learning.version)return;
const SITE_PATHS=[['/MHRP/sde/','sde'],['/R-D/','rd'],['/Risk/','risk'],['/MHRP/','mhrp'],['/QC/','qc'],['/CEE/','cee'],['/Fractal/','fractal'],['/SDE/','sde']];
const siteId=SITE_PATHS.find(([prefix])=>location.pathname.startsWith(prefix))?.[1]||'main';
const profileSiteId=siteId==='fractal'?'main':siteId;
const site=({main:'',rd:'R-D/',risk:'Risk/',mhrp:'MHRP/',qc:'QC/',cee:'CEE/',sde:'MHRP/sde/',fractal:''})[profileSiteId];
const profileUrl=ROOT+site+'data/learning-profile.json';
let registryPromise=null,profilePromise=null,registry=null,profile=null;
const finiteArray=a=>{const values=Array.from(a||[],Number);if(values.some(value=>!Number.isFinite(value)))throw new TypeError('All statistical inputs must be finite; invalid values are not silently discarded');return values;};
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
function getProfile(refresh=false){if(refresh)profilePromise=null;if(!profilePromise)profilePromise=readJson(profileUrl).then(v=>{if(v.schema_version!=='1.0.0'||v.site_id!==profileSiteId||!Array.isArray(v.modules))throw Error('Invalid learning profile for '+siteId);profile=v;emit('profile:loaded',{site_id:siteId,module_count:v.modules.length});return v;}).catch(e=>{profilePromise=null;emit('profile:error',{site_id:siteId,message:e.message});throw e;});return profilePromise;}
function emit(type,detail){window.dispatchEvent(new CustomEvent('masa:learning:'+type,{detail}));}
async function status(){const [r,p]=await Promise.all([getRegistry(),getProfile()]);return{version:'1.0.0',site_id:siteId,profile_site_id:profileSiteId,site_name:siteId==='fractal'?'Fractal Systems Engineering':p.site_name,module_count:p.modules.length,physics_plugins:p.physics_plugins,statistical_methods:p.statistical_core,trained_weights:r.governance.trained_weights_available===true,field_validated:r.governance.field_validation_complete===true,training_status:r.governance.training_status||'framework-and-tests-only',profile_loaded:true,registry_loaded:true};}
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

const METHOD_ALIASES={
 anomaly_detection:'outlier_detection',network_health_trends:'temporal_trends',uncertainty_tracking:'uncertainty_analysis',
 classification:'binary_classification',ranking:'robust_ranking',deduplication:'deduplicate_records',temporal_trend_analysis:'temporal_trends',
 quality_scoring:'data_quality',outlier_detection:'outlier_detection',spatiotemporal_validation:'outlier_detection',spatiotemporal_anomaly:'outlier_detection',
 forecasting:'rolling_forecast',uncertainty_estimation:'uncertainty_analysis',drift_detection:'change_detection',calibration_monitoring:'conformal_calibration',
 time_series_forecasting:'rolling_forecast',residual_diagnostics:'residual_diagnostics',regression:'ridge_regression',
 change_detection:'change_detection',uncertainty_propagation:'uncertainty_analysis',
 spatial_interpolation:'idw_interpolation',parameter_estimation:'ridge_regression',calibration:'conformal_calibration',data_quality:'data_quality',
 poisson_models:'poisson_rate',bayesian_rate_estimation:'poisson_rate',logistic_regression:'binary_classification',
 lognormal_fragility:'lognormal_fragility',conformal_intervals:'conformal_calibration',bootstrap:'bootstrap_mean',
 sensitivity_analysis:'sensitivity_analysis',network_risk:'network_risk',conditional_probability:'conditional_probability',
 scenario_analysis:'scenario_expected_value',robust_ranking:'robust_ranking',uncertainty_analysis:'uncertainty_analysis',
 bayesian_evidence_fusion:'bayesian_evidence_fusion',dependence_analysis:'dependence_analysis',scenario_ensembles:'scenario_expected_value',
 composite_index_calibration:'composite_index',temporal_trends:'temporal_trends',demand_forecasting:'rolling_forecast',
 recovery_curve_estimation:'recovery_curve',topic_trends:'topic_trends',descriptive_statistics:'descriptive_statistics',
 process_capability:'process_capability',control_charts:'control_chart',item_difficulty:'item_difficulty',
 item_discrimination:'item_discrimination',response_time_analysis:'response_time',knowledge_mastery_estimation:'knowledge_mastery',
 reliability_analysis:'reliability_analysis',process_control:'control_chart'
};
function numericStats(values){
 const a=finiteArray(values);if(!a.length)throw new TypeError('A non-empty finite values array is required');
 const sorted=a.slice().sort((x,y)=>x-y),mean=a.reduce((s,v)=>s+v,0)/a.length,variance=a.reduce((s,v)=>s+(v-mean)**2,0)/a.length;
 const q=p=>sorted[Math.min(sorted.length-1,Math.max(0,Math.ceil(p*sorted.length)-1))];
 return{n:a.length,mean,median:sorted.length%2?sorted[(sorted.length-1)/2]:(sorted[sorted.length/2-1]+sorted[sorted.length/2])/2,
  min:sorted[0],max:sorted.at(-1),sd:Math.sqrt(variance),variance,q1:q(.25),q3:q(.75),iqr:q(.75)-q(.25)};
}
function seededRandom(seed){let x=(Number(seed)||123456789)>>>0;return()=>{x=(1664525*x+1013904223)>>>0;return x/4294967296;};}
function runStatisticalAlgorithm(method,input={}){
 const values=()=>finiteArray(input.values||input.observations||[]);
 switch(method){
 case'descriptive_statistics':return numericStats(values());
 case'ewma':return ewma(values(),Number(input.alpha??.2));
 case'gaussian_nll':return{gaussian_nll:gaussianNll(input.actual,input.mean,input.variance)};
 case'process_capability':{const s=numericStats(values()),lo=Number(input.lsl),hi=Number(input.usl);if(!(Number.isFinite(lo)&&Number.isFinite(hi)&&lo<hi&&s.sd>0))throw new TypeError('LSL < USL and non-zero process SD are required');return{...s,cp:(hi-lo)/(6*s.sd),cpk:Math.min(hi-s.mean,s.mean-lo)/(3*s.sd),lsl:lo,usl:hi};}
 case'control_chart':{const a=values(),s=numericStats(a),ucl=s.mean+3*s.sd,lcl=s.mean-3*s.sd;return{center_line:s.mean,ucl,lcl,points:a.map((v,i)=>({index:i,value:v,out_of_control:v>ucl||v<lcl}))};}
 case'outlier_detection':return zscoreOutliers(values(),Number(input.threshold??3));
 case'rolling_forecast':return{forecast:rollingMeanForecast(values(),Number(input.window??3),Number(input.horizon??1)),method:'rolling-mean baseline'};
 case'temporal_trends':return{ewma:ewma(values(),Number(input.alpha??.2)),rolling_forecast:rollingMeanForecast(values(),Number(input.window??3),Number(input.horizon??1))};
 case'change_detection':{const a=values(),z=ewma(a,Number(input.alpha??.2)),base=numericStats(a.slice(0,Math.max(2,Math.floor(a.length/2))));return{smoothed:z,baseline_mean:base.mean,baseline_sd:base.sd,alerts:z.map((v,i)=>({index:i,value:v,drift:base.sd>0&&Math.abs(v-base.mean)>Number(input.threshold??3)*base.sd}))};}
 case'residual_diagnostics':{const a=values(),s=numericStats(a);return{...s,mean_absolute_residual:a.reduce((t,v)=>t+Math.abs(v),0)/a.length,positive_fraction:a.filter(v=>v>0).length/a.length,autocorrelation_lag1:a.length>2?(()=>{const m=s.mean,den=a.reduce((t,v)=>t+(v-m)**2,0);return den? a.slice(1).reduce((t,v,i)=>t+(v-m)*(a[i]-m),0)/den:null;})():null};}
 case'poisson_rate':{const a=values();if(a.some(v=>v<0)||!(Number(input.exposure)>0))throw new TypeError('Non-negative event counts and positive exposure are required');const count=a.reduce((s,v)=>s+v,0),exposure=Number(input.exposure);const shape=Number(input.priorShape??1)+count,rate=Number(input.priorRate??0)+exposure;if(!(shape>0&&rate>0))throw new TypeError('Positive Gamma prior shape/rate required');return{events:count,exposure,mle_rate:count/exposure,posterior_gamma:{shape,rate,mean:shape/rate},prior:{shape:Number(input.priorShape??1),rate:Number(input.priorRate??0)}};}
 case'lognormal_fragility':{const ims=finiteArray(input.intensities),median=Number(input.median),beta=Number(input.beta);if(!ims.length||!(median>0&&beta>0)||ims.some(v=>v<0))throw new TypeError('Positive median/beta and non-negative intensities required');const erf=x=>{const sign=x<0?-1:1;x=Math.abs(x);const t=1/(1+.3275911*x);return sign*(1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x));};return{median,beta,probabilities:ims.map(im=>im===0?0:.5*(1+erf(Math.log(im/median)/(beta*Math.SQRT2))))};}
 case'bootstrap_mean':{const a=values(),B=Math.max(100,Math.floor(input.replicates??1000)),rand=seededRandom(input.seed),means=[];for(let b=0;b<B;b++){let sum=0;for(let i=0;i<a.length;i++)sum+=a[Math.floor(rand()*a.length)];means.push(sum/a.length);}means.sort((x,y)=>x-y);return{estimate:numericStats(a).mean,replicates:B,lower:means[Math.floor(.025*B)],upper:means[Math.min(B-1,Math.floor(.975*B))],seed:Number(input.seed??123456789)};}
 case'sensitivity_analysis':{const base=Number(input.baseline),params=input.parameters||{};if(!Number.isFinite(base))throw new TypeError('Finite baseline is required');return Object.entries(params).map(([name,p])=>{const low=Number(p.low),high=Number(p.high);if(!Number.isFinite(low)||!Number.isFinite(high))throw new TypeError('Each parameter needs finite low/high values');return{name,low,high,absolute_swing:Math.abs(high-low),relative_swing:base?Math.abs(high-low)/Math.abs(base):null};}).sort((a,b)=>b.absolute_swing-a.absolute_swing);}
 case'network_risk':{const nodes=input.nodes||[],edges=input.edges||[];const risk={};for(const n of nodes){const p=Number(n.probability);if(!(p>=0&&p<=1))throw new TypeError('Node probabilities must be in [0,1]');risk[n.id]=p;}for(let pass=0;pass<nodes.length;pass++)for(const e of edges){const p=Number(e.transmission_probability);if(!(e.from in risk&&e.to in risk&&p>=0&&p<=1))throw new TypeError('Edges require known nodes and transmission_probability in [0,1]');risk[e.to]=1-(1-risk[e.to])*(1-risk[e.from]*p);}return{node_risk:risk,assumption:'iterative independent-path approximation; not a causal model'};}
 case'conditional_probability':{const joint=Number(input.joint),given=Number(input.given);if(!(joint>=0&&given>0&&joint<=given&&given<=1))throw new TypeError('Require 0 ≤ P(A∩B) ≤ P(B) ≤ 1');return{probability:joint/given,joint,given};}
 case'bayesian_evidence_fusion':{const prior=Number(input.priorProbability),evidence=input.likelihoodRatios||[];if(!(prior>0&&prior<1)||!evidence.length||evidence.some(v=>!(Number(v)>0&&Number.isFinite(Number(v)))))throw new TypeError('Bayesian evidence fusion requires priorProbability in (0,1) and positive finite likelihoodRatios');const priorOdds=prior/(1-prior),posteriorOdds=priorOdds*evidence.reduce((p,v)=>p*Number(v),1);return{prior_probability:prior,prior_odds:priorOdds,likelihood_ratios:evidence,posterior_probability:posteriorOdds/(1+posteriorOdds),posterior_odds:posteriorOdds,assumption:'conditionally independent evidence given the hypothesis'};}
 case'scenario_expected_value':{const scenarios=input.scenarios||[];if(!scenarios.length)throw new TypeError('Scenarios are required');const total=scenarios.reduce((s,x)=>s+Number(x.weight),0);if(!(total>0)||scenarios.some(x=>!Number.isFinite(Number(x.value))||Number(x.weight)<0))throw new TypeError('Scenarios need finite values and non-negative weights');return{expected_value:scenarios.reduce((s,x)=>s+Number(x.value)*Number(x.weight)/total,0),weight_sum:total,normalized:scenarios.map(x=>({...x,normalized_weight:Number(x.weight)/total}))};}
 case'dependence_analysis':{const x=finiteArray(input.x),y=finiteArray(input.y);if(x.length!==y.length||x.length<2)throw new TypeError('Paired x/y arrays of length ≥2 required');const mx=numericStats(x).mean,my=numericStats(y).mean,dx=x.map(v=>v-mx),dy=y.map(v=>v-my),den=Math.sqrt(dx.reduce((s,v)=>s+v*v,0)*dy.reduce((s,v)=>s+v*v,0));return{pearson_r:den?dx.reduce((s,v,i)=>s+v*dy[i],0)/den:null,n:x.length};}
 case'robust_ranking':case'composite_index':{const alternatives=input.alternatives||[],weights=input.weights||{};if(!alternatives.length||!Object.keys(weights).length)throw new TypeError('Alternatives and criterion weights are required');const keys=Object.keys(weights),sum=keys.reduce((s,k)=>s+Number(weights[k]),0);if(!(sum>0)||keys.some(k=>!Number.isFinite(Number(weights[k]))||Number(weights[k])<0))throw new TypeError('Weights must be finite, non-negative and have positive sum');const ranges={};for(const k of keys){const a=alternatives.map(x=>Number(x.criteria?.[k]));if(a.some(v=>!Number.isFinite(v)))throw new TypeError('Each alternative needs every finite criterion');ranges[k]=[Math.min(...a),Math.max(...a)];}return alternatives.map(a=>{let score=0;for(const k of keys){const [lo,hi]=ranges[k],v=Number(a.criteria[k]),direction=(input.directions||{})[k]||'benefit',norm=hi===lo?1:(direction==='cost'?(hi-v)/(hi-lo):(v-lo)/(hi-lo));score+=norm*Number(weights[k])/sum;}return{id:a.id??a.name,score};}).sort((a,b)=>b.score-a.score);}
 case'idw_interpolation':{const points=input.points||[],q=input.location||{},power=Number(input.power??2),x=Number(q.x),y=Number(q.y);if(!points.length||!(power>0)||!Number.isFinite(x)||!Number.isFinite(y))throw new TypeError('Points, query x/y and positive power required');let num=0,den=0;for(const p of points){const d=Math.hypot(Number(p.x)-x,Number(p.y)-y),v=Number(p.value);if(!Number.isFinite(v))throw new TypeError('Point values must be finite');if(d===0)return{estimate:v,exact_match:true};const w=1/Math.pow(d,power);num+=w*v;den+=w;}return{estimate:num/den,exact_match:false,method:'inverse-distance weighting'};}
 case'data_quality':{const rows=input.rows||[];if(!rows.length)throw new TypeError('Rows are required');const fields=input.requiredFields||Object.keys(rows[0]||{});let missing=0,total=rows.length*fields.length;for(const r of rows)for(const f of fields)if(r[f]===null||r[f]===undefined||r[f]==='')missing++;const keys=rows.map(r=>JSON.stringify(r)),duplicates=keys.length-new Set(keys).size;return{rows:rows.length,fields:fields.length,missing_cells:missing,missing_rate:total?missing/total:0,duplicate_rows:duplicates,completeness:total?1-missing/total:1};}
 case'deduplicate_records':{const rows=input.records||[],field=input.key;if(!Array.isArray(rows)||!field)throw new TypeError('Records and key field are required');const seen=new Set(),unique=[],duplicates=[];for(const r of rows){const key=String(r[field]??'').trim().toLowerCase();if(!key){unique.push(r);continue;}if(seen.has(key))duplicates.push(r);else{seen.add(key);unique.push(r);}}return{unique,duplicates,removed:duplicates.length};}
 case'recovery_curve':{const t=finiteArray(input.time),y=finiteArray(input.recovered);if(t.length!==y.length||t.length<3||t.some(v=>v<0)||y.some(v=>v<=0||v>1))throw new TypeError('Need ≥3 paired non-negative times and recovery fractions in (0,1]');const fit=fitRidge(t.map(v=>[v]),y.map(v=>Math.log(1-v+1e-9)),{alpha:0,learningRate:.001,steps:5000});const slope=fit.coefficients[1];if(!(slope<0))throw new TypeError('Recovery observations do not support a positive exponential recovery rate');return{rate:-slope,half_time:Math.log(2)/(-slope),model:'1-exp(-k t)',intercept:fit.coefficients[0]};}
 case'item_difficulty':{const a=values();if(a.some(v=>v!==0&&v!==1))throw new TypeError('Responses must be binary 0/1');return{n:a.length,proportion_correct:a.reduce((s,v)=>s+v,0)/a.length,difficulty_index:a.reduce((s,v)=>s+v,0)/a.length};}
 case'item_discrimination':{const upper=values(),lower=finiteArray(input.lowerGroup);if(!upper.length||upper.length!==lower.length)throw new TypeError('Equal non-empty upper/lower group binary responses required');return{upper_correct:upper.reduce((s,v)=>s+v,0)/upper.length,lower_correct:lower.reduce((s,v)=>s+v,0)/lower.length,discrimination:upper.reduce((s,v)=>s+v,0)/upper.length-lower.reduce((s,v)=>s+v,0)/lower.length};}
 case'response_time':return numericStats(values());
 case'knowledge_mastery':{const correct=Number(input.correct),incorrect=Number(input.incorrect),a=Number(input.priorAlpha??1),b=Number(input.priorBeta??1);if([correct,incorrect].some(v=>v<0||!Number.isFinite(v))||!(a>0&&b>0))throw new TypeError('Non-negative counts and positive Beta prior required');return{posterior:{alpha:a+correct,beta:b+incorrect},mastery_probability:(a+correct)/(a+b+correct+incorrect),observations:correct+incorrect};}
 case'reliability_analysis':{const failures=Number(input.failures),exposure=Number(input.exposure),a=Number(input.priorShape??1),b=Number(input.priorRate??1);if(!(failures>=0&&exposure>0&&a>0&&b>=0))throw new TypeError('Failures ≥0, exposure >0 and valid Gamma prior required');return{failure_rate_mle:failures/exposure,posterior_gamma:{shape:a+failures,rate:b+exposure,mean:(a+failures)/(b+exposure)}};}
 case'topic_trends':{const docs=input.documents||[];const counts={};for(const d of docs){const key=String(d.topic??'').trim();if(key)counts[key]=(counts[key]||0)+1;}return Object.entries(counts).map(([topic,count])=>({topic,count,share:count/docs.length})).sort((a,b)=>b.count-a.count);}
 case'uncertainty_analysis':case'conformal_calibration':{if(input.actual&&input.lower&&input.upper)return{coverage:intervalCoverage(input.actual,input.lower,input.upper),conformal_radius:input.calibrationResiduals?conformalRadius(input.calibrationResiduals,input.alpha??.1):null};if(input.calibrationResiduals)return{conformal_radius:conformalRadius(input.calibrationResiduals,input.alpha??.1)};if(input.variance)return{gaussian_nll:gaussianNll(input.actual,input.mean,input.variance)};throw new TypeError('Provide interval bounds, calibration residuals or predictive variance');}
 case'ridge_regression':return fitRidge(input.features,input.targets,input.options||{});
 case'binary_classification':return fitLogistic(input.features,input.targets,input.options||{});
 default:throw new Error('No executable adapter registered for statistical method: '+method);
 }
}
async function runStatisticalMethod(moduleId,methodId,input={}){
 const module=await getModule(moduleId);if(!module)throw new Error('Unknown learning module: '+moduleId);
 if(!(module.statistical||[]).includes(methodId))throw new Error('Method is not declared for module '+moduleId+': '+methodId);
 const algorithm=METHOD_ALIASES[methodId]||methodId;
 const result=runStatisticalAlgorithm(algorithm,input);
 emit('statistical:result',{module_id:moduleId,method_id:methodId,algorithm,result});
 return{module_id:moduleId,method_id:methodId,algorithm,result,execution:'deterministic-baseline'};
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

const api={runStatisticalMethod,version:'1.0.0',root:ROOT,siteId,profileUrl,registryUrl:REGISTRY_URL,getRegistry,getProfile,status,listModules,getModule,supportsPhysics,registerAdapter,runModule,fitModuleRegression,fitModuleClassification,fitRidge,fitLogistic,regressionMetrics,gaussianNll,intervalCoverage,conformalRadius,assertNoLeakage,ewma,zscoreOutliers,rollingMeanForecast,createRunEnvelope,emit};
NS.Learning=api;
Promise.all([getRegistry(),getProfile()]).then(()=>emit('ready',{site_id:siteId})).catch(error=>console.warn('M.A.S.A. Learning Fabric is not ready:',error));
})();