const MASARiskEngine=(function(root){
'use strict';
const EPS=1e-12;
const finite=(x,n)=>Number.isFinite(Number(x))?Number(x):n;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const sum=a=>a.reduce((s,x)=>s+x,0);
const present=x=>x!==null&&x!==undefined&&!(typeof x==='string'&&x.trim()==='');
function gamma(z){
 const p=[676.5203681218851,-1259.1392167224028,771.3234287776531,-176.6150291621406,12.507343278686905,-.13857109526572012,9.984369578019572e-6,1.5056327351493116e-7];
 if(z<.5)return Math.PI/(Math.sin(Math.PI*z)*gamma(1-z));
 z-=1;let x=.99999999999980993;for(let i=0;i<p.length;i++)x+=p[i]/(z+i+1);
 const t=z+p.length-.5;return Math.sqrt(2*Math.PI)*Math.pow(t,z+.5)*Math.exp(-t)*x;
}
function erf(x){const s=x<0?-1:1; x=Math.abs(x);const t=1/(1+.3275911*x);const y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return s*y;}
function normalCdf(x,mu=0,sd=1){if(sd<=0)return x<mu?0:1;return .5*(1+erf((x-mu)/(sd*Math.SQRT2)));}
function validateDistribution(d){
 const t=d.type||'lognormal',p=d.params||{};
 const keys={normal:['mean','sd'],lognormal:['mu','sigma'],uniform:['min','max'],triangular:['min','mode','max'],weibull:['shape','scale'],exponential:['scale'],beta:['alpha','beta']};
 if(!keys[t])throw Error('Unsupported distribution: '+t);
 for(const k of keys[t])if(!present(p[k])||!Number.isFinite(Number(p[k])))throw Error('Invalid or missing distribution parameter: '+k);
 if(t==='normal'&&p.sd<0)throw Error('Normal standard deviation must be non-negative.');
 if(t==='lognormal'&&p.sigma<0)throw Error('Lognormal sigma must be non-negative.');
 if(t==='uniform'&&p.max<=p.min)throw Error('Uniform max must exceed min.');
 if(t==='triangular'&&!(p.min<=p.mode&&p.mode<=p.max&&p.max>p.min))throw Error('Triangular parameters require min ≤ mode ≤ max and max > min.');
 if(t==='weibull'&&(p.shape<=0||p.scale<=0))throw Error('Weibull shape and scale must be positive.');
 if(t==='exponential'&&p.scale<=0)throw Error('Exponential scale must be positive.');
 if(t==='beta'&&(p.alpha<=0||p.beta<=0))throw Error('Beta shape parameters must be positive.');
 return t;
}
function distributionStats(d){
 const t=validateDistribution(d),p=d.params;
 let mean,variance,skew,kurtosis;
 if(t==='normal'){mean=+p.mean;variance=p.sd*p.sd;skew=0;kurtosis=0;}
 else if(t==='lognormal'){const s=p.sigma,m=p.mu,v=Math.exp(s*s);mean=Math.exp(m+s*s/2);variance=(v-1)*Math.exp(2*m+s*s);skew=(v+2)*Math.sqrt(v-1);kurtosis=Math.exp(4*s*s)+2*Math.exp(3*s*s)+3*Math.exp(2*s*s)-6;}
 else if(t==='uniform'){mean=(p.min+p.max)/2;variance=(p.max-p.min)**2/12;skew=0;kurtosis=-6/5;}
 else if(t==='triangular'){const a=p.min,c=p.mode,b=p.max;mean=(a+b+c)/3;variance=(a*a+b*b+c*c-a*b-a*c-b*c)/18;const den= Math.pow(Math.max(EPS,a*a+b*b+c*c-a*b-a*c-b*c),1.5);skew=Math.SQRT2*(a+b-2*c)*(2*a-b-c)*(a-2*b+c)/(5*den);kurtosis=-.6;}
 else if(t==='weibull'){const k=p.shape,l=p.scale;const g1=gamma(1+1/k),g2=gamma(1+2/k),g3=gamma(1+3/k),g4=gamma(1+4/k);mean=l*g1;variance=l*l*(g2-g1*g1);skew=(g3-3*g1*g2+2*g1**3)/Math.pow(Math.max(EPS,g2-g1*g1),1.5);kurtosis=(g4-4*g1*g3+6*g1*g1*g2-3*g1**4)/Math.pow(Math.max(EPS,g2-g1*g1),2)-3;}
 else if(t==='exponential'){mean=p.scale;variance=p.scale*p.scale;skew=2;kurtosis=6;}
 else {const a=p.alpha,b=p.beta,s=a+b;mean=a/s;variance=a*b/(s*s*(s+1));skew=2*(b-a)*Math.sqrt(s+1)/((s+2)*Math.sqrt(a*b));kurtosis=6*((a-b)**2*(s+1)-a*b*(s+2))/(a*b*(s+2)*(s+3));}
 return {type:t,mean,variance,sd:Math.sqrt(Math.max(0,variance)),skewness:skew,excess_kurtosis:kurtosis};
}
function pdf(d,x){
 const t=validateDistribution(d),p=d.params;
 if(t==='normal'){if(p.sd===0)return x===p.mean?Infinity:0;const z=(x-p.mean)/p.sd;return Math.exp(-z*z/2)/(p.sd*Math.sqrt(2*Math.PI));}
 if(t==='lognormal'){if(x<=0||p.sigma===0)return 0;const z=(Math.log(x)-p.mu)/p.sigma;return Math.exp(-z*z/2)/(x*p.sigma*Math.sqrt(2*Math.PI));}
 if(t==='uniform')return x<p.min||x>p.max?0:1/(p.max-p.min);
 if(t==='triangular'){const {min:a,mode:c,max:b}=p;if(x<a||x>b)return 0;if(x===c)return 2/(b-a);return x<c?2*(x-a)/((b-a)*(c-a)):2*(b-x)/((b-a)*(b-c));}
 if(t==='weibull'){if(x<0)return 0;const z=x/p.scale;return p.shape/p.scale*Math.pow(z,p.shape-1)*Math.exp(-Math.pow(z,p.shape));}
 if(t==='exponential')return x<0?0:Math.exp(-x/p.scale)/p.scale;
 if(x<0||x>1)return 0;return Math.pow(x,p.alpha-1)*Math.pow(1-x,p.beta-1)/ (gamma(p.alpha)*gamma(p.beta)/gamma(p.alpha+p.beta));
}
function cdf(d,x){
 const t=validateDistribution(d),p=d.params;
 if(t==='normal')return normalCdf(x,p.mean,p.sd);
 if(t==='lognormal')return x<=0?0:normalCdf(Math.log(x),p.mu,p.sigma);
 if(t==='uniform')return clamp((x-p.min)/(p.max-p.min),0,1);
 if(t==='triangular'){const {min:a,mode:c,max:b}=p;if(x<=a)return 0;if(x>=b)return 1;return x<=c?(x-a)**2/((b-a)*(c-a)):1-(b-x)**2/((b-a)*(b-c));}
 if(t==='weibull')return x<=0?0:1-Math.exp(-Math.pow(x/p.scale,p.shape));
 if(t==='exponential')return x<=0?0:1-Math.exp(-x/p.scale);
 if(x<=0)return 0;if(x>=1)return 1;
 let lo=0,hi=x;for(let i=0;i<60;i++){const m=(lo+hi)/2;const v=betaCdf(m,p.alpha,p.beta);if(v<.5)lo=m;else hi=m;}return betaCdf(x,p.alpha,p.beta);
}
function betaCdf(x,a,b){
 if(x<=0)return 0;if(x>=1)return 1;
 const logBeta=Math.log(gamma(a))+Math.log(gamma(b))-Math.log(gamma(a+b));
 const bt=Math.exp(a*Math.log(x)+b*Math.log1p(-x)-logBeta);
 const cf=(aa,bb,xx)=>{const qab=aa+bb,qap=aa+1,qam=aa-1;let c=1,d=1-qab*xx/qap;if(Math.abs(d)<1e-30)d=1e-30;d=1/d;let h=d;for(let m=1;m<=300;m++){const m2=2*m;let z=m*(bb-m)*xx/((qam+m2)*(aa+m2));d=1+z*d;if(Math.abs(d)<1e-30)d=1e-30;c=1+z/c;if(Math.abs(c)<1e-30)c=1e-30;d=1/d;h*=d*c;z=-(aa+m)*(qab+m)*xx/((aa+m2)*(qap+m2));d=1+z*d;if(Math.abs(d)<1e-30)d=1e-30;c=1+z/c;if(Math.abs(c)<1e-30)c=1e-30;d=1/d;const delta=d*c;h*=delta;if(Math.abs(delta-1)<3e-14)break;}return h;};
 if(x<(a+1)/(a+b+2))return clamp(bt*cf(a,b,x)/a,0,1);
 return clamp(1-bt*cf(b,a,1-x)/b,0,1);
}
function distributionQuantile(d,q){
 if(!Number.isFinite(q)||q<0||q>1)throw Error('Quantile probability must be in [0,1].');
 const t=validateDistribution(d),p=d.params;let lo,hi;
 if(t==='normal'){lo=p.mean-12*p.sd;hi=p.mean+12*p.sd;}
 else if(t==='lognormal'){lo=0;hi=Math.exp(Math.min(700,p.mu+12*p.sigma));}
 else if(t==='uniform'){lo=p.min;hi=p.max;}
 else if(t==='triangular'){lo=p.min;hi=p.max;}
 else if(t==='weibull'){lo=0;hi=p.scale*Math.pow(28,p.shape>0?1/p.shape:1);}
 else if(t==='exponential'){lo=0;hi=p.scale*40;}
 else {lo=0;hi=1;}
 if(q===0){if(t==='normal')return p.sd===0?p.mean:-Infinity;if(t==='lognormal'&&p.sigma===0)return Math.exp(p.mu);return lo;}if(q===1){if(t==='normal')return p.sd===0?p.mean:Infinity;if(t==='lognormal'&&p.sigma===0)return Math.exp(p.mu);if(t==='lognormal'||t==='weibull'||t==='exponential')return Infinity;return hi;}
 for(let i=0;i<100;i++){const mid=(lo+hi)/2;if(cdf(d,mid)<q)lo=mid;else hi=mid;}
 return (lo+hi)/2;
}
function sample(d,rng){
 const t=validateDistribution(d),p=d.params,u=()=>rng();
 if(t==='normal'){const a=Math.max(EPS,u()),b=u();return p.mean+p.sd*Math.sqrt(-2*Math.log(a))*Math.cos(2*Math.PI*b);}
 if(t==='lognormal')return Math.exp(p.mu+p.sigma*Math.sqrt(-2*Math.log(Math.max(EPS,u())))*Math.cos(2*Math.PI*u()));
 if(t==='uniform')return p.min+(p.max-p.min)*u();
 if(t==='triangular'){const z=u(),f=(p.mode-p.min)/(p.max-p.min);return z<f?p.min+Math.sqrt(z*(p.max-p.min)*(p.mode-p.min)):p.max-Math.sqrt((1-z)*(p.max-p.min)*(p.max-p.mode));}
 if(t==='weibull')return p.scale*Math.pow(-Math.log(Math.max(EPS,1-u())),1/p.shape);
 if(t==='exponential')return -p.scale*Math.log(Math.max(EPS,1-u()));
 // Marsaglia-Tsang gamma variates, then beta ratio.
 const rg=a=>{if(a<1)return rg(a+1)*Math.pow(Math.max(EPS,u()),1/a);const d=a-1/3,c=1/Math.sqrt(9*d);for(let i=0;i<1000;i++){let z=Math.sqrt(-2*Math.log(Math.max(EPS,u())))*Math.cos(2*Math.PI*u()),v=1+c*z;if(v<=0)continue;v=v*v*v;const q=u();if(q<1-.0331*z*z*z*z||Math.log(q)<.5*z*z+d*(1-v+Math.log(v)))return d*v;}throw Error('Beta sampler did not converge.');};
 const x=rg(p.alpha),y=rg(p.beta);return x/(x+y);
}
function quantile(sorted,q){const n=sorted.length;if(!n)return NaN;const h=(n-1)*q,i=Math.floor(h),f=h-i;return sorted[i]*(1-f)+sorted[Math.min(i+1,n-1)]*f;}
function eventRate(event){const hasF=present(event.frequency),hasP=present(event.annualProbability);if(hasF&&hasP)throw Error('Specify annual frequency OR annualProbability, not both; do not mix rate and probability fields.');if(hasF){const f=Number(event.frequency);if(!Number.isFinite(f)||f<0)throw Error('Annual event frequency must be finite and non-negative.');return f;}if(hasP){const p=Number(event.annualProbability);if(!Number.isFinite(p)||p<0||p>=1)throw Error('Annual probability must be finite and in [0,1).');return -Math.log1p(-p);}throw Error('Scenario requires annual frequency or annualProbability.');}
function damageRatio(curve,intensity){
 if(!Array.isArray(curve)||curve.length<2)throw Error('Each vulnerability curve needs at least two [intensity, damage ratio] points.');
 const pts=curve.map(p=>{if(!Array.isArray(p)||p.length<2||!present(p[0])||!present(p[1]))throw Error('Vulnerability curve points must contain two non-empty numeric values.');return [Number(p[0]),Number(p[1])];}).sort((a,b)=>a[0]-b[0]);
 if(pts.some(p=>!p.every(Number.isFinite)||p[1]<0||p[1]>1)||new Set(pts.map(p=>p[0])).size!==pts.length)throw Error('Invalid vulnerability curve points.');
 if(intensity<=pts[0][0])return pts[0][1];if(intensity>=pts.at(-1)[0])return pts.at(-1)[1];
 for(let i=0;i<pts.length-1;i++){const [x0,y0]=pts[i],[x1,y1]=pts[i+1];if(intensity>=x0&&intensity<=x1)return y0+(y1-y0)*(intensity-x0)/(x1-x0);}
 return 0;
}
function validateModel(m){
 if(!m||typeof m!=='object')throw Error('Project model must be a JSON object.');
 if(!Array.isArray(m.assets)||!m.assets.length)throw Error('Add at least one element at risk.');
 if(!Array.isArray(m.hazards)||!m.hazards.length)throw Error('Add at least one hazard event scenario.');
 if(m.jointEvents!==undefined&&!Array.isArray(m.jointEvents))throw Error('Joint events must be an array.');
 for(const a of m.assets){
  if(!a||!present(a.id)||!present(a.name)||!present(a.value)||!present(a.exposure)||!present(a.priceYear)||
   !Number.isFinite(Number(a.value))||Number(a.value)<0||!Number.isFinite(Number(a.exposure))||Number(a.exposure)<0||Number(a.exposure)>1||
   !/^[A-Z]{3}$/.test(String(a.currency||'').toUpperCase())||!Number.isInteger(Number(a.priceYear))||Number(a.priceYear)<1900||
   (a.population!==undefined&&(!present(a.population)||!Number.isFinite(Number(a.population))||Number(a.population)<0))||
   (a.quantity!==undefined&&(!present(a.quantity)||!Number.isFinite(Number(a.quantity))||Number(a.quantity)<0)))
   throw Error('Asset requires ID, name, explicit non-negative value, explicit exposure 0–1, ISO currency and integer priceYear; optional population/quantity must be non-negative numbers.');
 }
 if(new Set(m.assets.map(a=>String(a.id))).size!==m.assets.length)throw Error('Element-at-risk IDs must be unique.');
 const currencies=new Set(m.assets.map(a=>String(a.currency).toUpperCase())),years=new Set(m.assets.map(a=>Number(a.priceYear)));
 if(currencies.size!==1||years.size!==1)throw Error('All asset monetary values must use one currency and one price year.');
 const hazardIds=m.hazards.map(h=>String(h&&h.id||''));
 if(hazardIds.some(id=>!id)||new Set(hazardIds).size!==hazardIds.length)throw Error('Hazard scenario IDs must be present and unique.');
 for(const h of m.hazards){if(!present(h.name)||!present(h.intensity)||!Number.isFinite(Number(h.intensity))||Number(h.intensity)<0)throw Error('Hazard event requires a name and explicit non-negative finite intensity.');eventRate(h);damageRatio(h.curve,Number(h.intensity));}
 const joint=m.jointEvents||[],jointIds=joint.map(j=>String(j&&j.id||''));
 if(jointIds.some(id=>!id)||new Set(jointIds).size!==jointIds.length||jointIds.some(id=>hazardIds.includes(id)))throw Error('Joint scenario IDs must be present, unique and distinct from hazard scenario IDs.');
 for(const j of joint){if(!present(j.name)||!Array.isArray(j.hazardIds)||j.hazardIds.length<2||new Set(j.hazardIds).size!==j.hazardIds.length||j.hazardIds.some(id=>!hazardIds.includes(String(id)))||!present(j.interaction)||!Number.isFinite(Number(j.interaction))||Number(j.interaction)<0||Number(j.interaction)>1)throw Error('Joint event needs a name, at least two known unique hazard IDs and an explicit interaction value from 0 to 1.');eventRate(j);}
}
function calculate(m){
 validateModel(m);
 const details=[],assetTotals=new Map(m.assets.map(a=>[a.id,{asset:a,aal:0,scenarioLosses:[]} ]));
 let aal=0;
 const scenario=(id,label,frequency,ratios)=>{
  let loss=0;const byAsset=[];
  for(const a of m.assets){const dr=clamp(ratios(a),0,1),l=a.value*a.exposure*dr;loss+=l;byAsset.push({assetId:a.id,damageRatio:dr,exposedValue:a.value*a.exposure,loss:l});assetTotals.get(a.id).aal+=frequency*l;assetTotals.get(a.id).scenarioLosses.push({scenario:id,frequency,loss:l});}
  aal+=frequency*loss;details.push({id,label,annualFrequency:frequency,eventLoss:loss,annualizedContribution:frequency*loss,assets:byAsset});
 };
 for(const h of m.hazards)scenario(h.id,h.name,eventRate(h),a=>damageRatio(h.curve,h.intensity));
 for(const j of (m.jointEvents||[])){
  const hs=j.hazardIds.map(id=>m.hazards.find(h=>h.id===id));
  scenario(j.id,j.name,eventRate(j),a=>{let survival=1;for(const h of hs)survival*=1-damageRatio(h.curve,h.intensity);const independent=1-survival;return clamp(independent+j.interaction*(1-independent),0,1);});
 }
 const totalValue=sum(m.assets.map(a=>a.value)),exposedValue=sum(m.assets.map(a=>a.value*a.exposure)),totalPopulation=sum(m.assets.map(a=>Number(a.population||0))),exposedPopulation=sum(m.assets.map(a=>Number(a.population||0)*a.exposure)),totalQuantity=sum(m.assets.map(a=>Number(a.quantity||0))),exposedQuantity=sum(m.assets.map(a=>Number(a.quantity||0)*a.exposure));
 const perAsset=[...assetTotals.values()].map(x=>({...x,shareOfAAL:aal?x.aal/aal:0})).sort((a,b)=>b.aal-a.aal);
 const currency=String(m.assets[0].currency).toUpperCase(),priceYear=Number(m.assets[0].priceYear);
 const grouped=new Map();for(const x of details)grouped.set(x.eventLoss,(grouped.get(x.eventLoss)||0)+x.annualFrequency);const ordered=[...grouped.entries()].map(([loss,rate])=>({loss,rate})).sort((a,b)=>b.loss-a.loss);let cumulativeRate=0;const lossExceedance=ordered.map(x=>{cumulativeRate+=x.rate;return {lossThreshold:x.loss,annualExceedanceRate:cumulativeRate,annualExceedanceProbability:1-Math.exp(-cumulativeRate),returnPeriod:cumulativeRate>0?1/cumulativeRate:Infinity};});
 const riskComponents={currency,price_year:priceYear,hazard_scenarios:m.hazards.length,joint_scenarios:(m.jointEvents||[]).length,total_asset_value:totalValue,exposed_asset_value:exposedValue,exposure_value_fraction:totalValue?exposedValue/totalValue:0,total_population:totalPopulation,exposed_population:exposedPopulation,total_quantity:totalQuantity,exposed_quantity:exposedQuantity,annual_average_loss:aal};
 return {annualAverageLoss:aal,totalAssetValue:totalValue,exposedAssetValue:exposedValue,exposureFraction:totalValue?exposedValue/totalValue:0,totalPopulation,exposedPopulation,totalQuantity,exposedQuantity,currency,priceYear,maximumScenarioLoss:Math.max(0,...details.map(x=>x.eventLoss)),lossExceedance,scenarioDetails:details,assetRisk:perAsset,riskComponents};
}
function resilience(capacity,impact,recovery,horizon){
 const keys=['anticipation','absorption','adaptation','response','recovery'];let wsum=0,score=0;
 for(const k of keys){const v=Number(capacity[k].value),w=Number(capacity[k].weight);if(!Number.isFinite(v)||v<0||v>1||!Number.isFinite(w)||w<0)throw Error('Capacity values must be 0–1 and weights non-negative.');score+=v*w;wsum+=w;}
 if(wsum<=0)throw Error('Capacity weights must sum to a positive value.');
 if(!Number.isFinite(Number(impact))||Number(impact)<0||Number(impact)>1||!Number.isFinite(Number(recovery))||Number(recovery)<0||!Number.isFinite(Number(horizon))||Number(horizon)<=0)throw Error('Service impact must be finite and 0–1; recovery must be finite and non-negative; horizon must be finite and positive.');
 impact=Number(impact);recovery=Number(recovery);horizon=Number(horizon);
 const recoveryRatio=clamp(recovery/horizon,0,1),serviceResilience=clamp(1-impact*recoveryRatio/2,0,1);
 return {capacityIndex:score/wsum,serviceResilienceIndex:serviceResilience,capacityComponents:keys.map(k=>({name:k,value:capacity[k].value,weight:capacity[k].weight,weighted:capacity[k].value*capacity[k].weight/wsum})),impactFraction:impact,recoveryTime:recovery,analysisHorizon:horizon,method:'Linear recovery trajectory; resilience = 1 − (impact × recovery duration)/(2 × analysis horizon).'};
}
function seeded(seed){let x=(Number(seed)||123456789)>>>0;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};}
function monteCarlo(m,uncertainty,n=10000,seed=12345){
 if(!Number.isInteger(n)||n<100||n>200000)throw Error('Monte Carlo trials must be an integer from 100 to 200,000.');
 if(!Number.isInteger(Number(seed))||Number(seed)<1||Number(seed)>4294967295)throw Error('Monte Carlo seed must be an integer from 1 to 4,294,967,295.');
 validateDistribution(uncertainty);validateModel(m);const rng=seeded(seed),values=[];
 for(let i=0;i<n;i++){
  const factor=sample(uncertainty,rng);
  if(!Number.isFinite(factor)||factor<0)throw Error('Uncertainty multiplier distribution must produce finite, non-negative values.');
  const trial={...m,assets:m.assets.map(a=>({...a,value:a.value*factor}))};
  values.push(calculate(trial).annualAverageLoss);
 }
 values.sort((a,b)=>a-b);const mean=sum(values)/n,variance=sum(values.map(x=>(x-mean)**2))/n,sd=Math.sqrt(variance);
 const skew=sd?sum(values.map(x=>Math.pow((x-mean)/sd,3)))/n:0;
 return {trials:n,seed,mean,sd,coefficientOfVariation:mean?sd/mean:0,skewness:skew,excessKurtosis:sd?sum(values.map(x=>Math.pow((x-mean)/sd,4)))/n-3:0,quantiles:{p05:quantile(values,.05),p50:quantile(values,.5),p75:quantile(values,.75),p90:quantile(values,.9),p95:quantile(values,.95),p99:quantile(values,.99)},min:values[0],max:values.at(-1),samples:values};
}
return {gamma,normalCdf,pdf,cdf,distributionStats,distributionQuantile,sample,damageRatio,eventRate,calculate,resilience,monteCarlo,validateModel};
})(typeof globalThis!=='undefined'?globalThis:this);
if(typeof module!=='undefined'&&module.exports)module.exports=MASARiskEngine;
if(typeof globalThis!=='undefined')globalThis.MASARiskEngine=MASARiskEngine;
