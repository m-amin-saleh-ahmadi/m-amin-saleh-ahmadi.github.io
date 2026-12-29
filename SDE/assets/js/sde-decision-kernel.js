/* SDE Decision Kernel v2.0 — deterministic, client-side MCDA screening.
 * All seed scores are ordinal examples, not engineering capacities or code checks.
 */
(function(){
'use strict';
const criteria=[
{id:'safety',name:'Life safety / consequence control',direction:'benefit',weight:0.14,objective:'safety',unit:'ordinal 1–9'},
{id:'strength',name:'Strength / resistance reserve',direction:'benefit',weight:0.10,objective:'safety',unit:'ordinal 1–9'},
{id:'drift',name:'Drift / deformation control',direction:'benefit',weight:0.08,objective:'safety',unit:'ordinal 1–9'},
{id:'robustness',name:'Robustness / redundancy',direction:'benefit',weight:0.09,objective:'safety',unit:'ordinal 1–9'},
{id:'capital',name:'Capital expenditure',direction:'cost',weight:0.11,objective:'cost',unit:'ordinal 1–9'},
{id:'carbon',name:'Embodied carbon burden',direction:'cost',weight:0.09,objective:'carbon',unit:'ordinal 1–9'},
{id:'schedule',name:'Construction duration / schedule risk',direction:'cost',weight:0.07,objective:'time',unit:'ordinal 1–9'},
{id:'downtime',name:'Operational downtime exposure',direction:'cost',weight:0.06,objective:'resilience',unit:'ordinal 1–9'},
{id:'adaptability',name:'Adaptability / future expansion',direction:'benefit',weight:0.07,objective:'lifecycle',unit:'ordinal 1–9'},
{id:'durability',name:'Durability / environmental resistance',direction:'benefit',weight:0.07,objective:'lifecycle',unit:'ordinal 1–9'},
{id:'maintenance',name:'Maintenance burden',direction:'cost',weight:0.06,objective:'lifecycle',unit:'ordinal 1–9'},
{id:'continuity',name:'Operational continuity / recovery',direction:'benefit',weight:0.06,objective:'resilience',unit:'ordinal 1–9'}
];
const alternatives=[
{id:'rc-mrf',applicability:['building','low_midrise','highrise','retrofit'],name:'RC moment frame',family:'Concrete',feasible:true,values:[7,7,5,6,6,4,5,5,6,7,5,6]},
{id:'rc-wall',applicability:['building','low_midrise','highrise','retrofit'],name:'RC shear-wall / core',family:'Concrete',feasible:true,values:[9,9,9,8,6,4,5,4,5,8,5,8]},
{id:'rc-dual',applicability:['building','highrise'],name:'RC dual frame–wall',family:'Concrete',feasible:true,values:[9,9,8,9,5,4,4,4,7,8,5,8]},
{id:'steel-mrf',applicability:['building','low_midrise','highrise','industrial','energy','warehouse'],name:'Steel moment frame',family:'Steel',feasible:true,values:[7,7,6,7,5,6,8,6,9,6,6,8]},
{id:'steel-cbf',applicability:['building','low_midrise','highrise','industrial','mining','energy','warehouse'],name:'Steel concentrically braced frame',family:'Steel',feasible:true,values:[8,8,8,7,7,6,8,6,6,6,6,7]},
{id:'steel-ebf',applicability:['building','highrise','industrial','energy'],name:'Steel EBF / BRB system',family:'Steel',feasible:true,values:[9,8,8,9,4,6,7,5,8,6,6,9]},
{id:'composite',applicability:['building','highrise','industrial','energy','infrastructure'],name:'Steel–concrete composite',family:'Hybrid',feasible:true,values:[8,9,8,8,5,5,7,6,8,8,6,8]},
{id:'precast',applicability:['building','low_midrise','industrial','agro','warehouse'],name:'Precast concrete system',family:'Concrete',feasible:true,values:[8,8,7,7,7,5,9,6,6,8,6,7]},
{id:'timber',applicability:['building','low_midrise','agro','warehouse'],name:'CLT / glulam hybrid',family:'Timber',feasible:true,values:[6,6,6,6,6,9,8,7,8,6,6,7]},
{id:'portal',applicability:['industrial','mining','agro','energy','warehouse'],name:'Steel portal / truss',family:'Steel',feasible:true,values:[7,7,7,6,9,6,9,7,8,6,7,7]},
{id:'space',applicability:['building','industrial','warehouse','infrastructure'],name:'Space frame / long-span lattice',family:'Special',feasible:true,values:[7,7,8,7,4,5,5,6,9,7,6,8]},
{id:'masonry',applicability:['building','low_midrise','retrofit'],name:'Masonry / confined-masonry system',family:'Masonry',feasible:true,values:[6,6,5,5,9,7,7,6,4,6,6,5]},
{id:'rc-pt-slab',applicability:['building','low_midrise','highrise','retrofit'],name:'RC flat slab / post-tensioned floor system',family:'Concrete',feasible:true,values:[7,8,7,6,7,4,8,5,7,8,5,7]},
{id:'highrise-diagrid',applicability:['highrise'],name:'High-rise diagrid / outrigger system',family:'Steel / hybrid',feasible:true,values:[9,9,9,9,4,5,6,5,9,7,7,9]},
{id:'steel-industrial-braced',applicability:['industrial','mining','agro','energy','warehouse'],name:'Industrial braced / portal building system',family:'Steel',feasible:true,values:[8,8,7,8,8,6,8,7,7,7,7,8]},
{id:'pipe-rack',applicability:['industrial','energy'],name:'Multi-tier pipe-rack / process support frame',family:'Industrial steel',feasible:true,values:[7,8,6,8,7,6,7,6,8,8,6,8]},
{id:'conveyor-trestle',applicability:['mining','industrial','agro'],name:'Conveyor gallery / transfer-tower system',family:'Industrial steel',feasible:true,values:[7,7,6,7,7,6,7,6,7,7,6,7]},
{id:'machine-foundation',applicability:['industrial','mining','energy'],name:'Dynamic machine foundation / inertia block',family:'Concrete / geotechnical',feasible:true,values:[9,9,8,8,6,6,5,7,5,8,6,9]},
{id:'silo-bin',applicability:['agro','mining','industrial'],name:'Silo / bin / hopper support system',family:'Steel / concrete',feasible:true,values:[8,8,7,8,7,5,7,6,6,8,6,7]},
{id:'turbine-hall',applicability:['energy','industrial'],name:'Turbine hall / boiler house long-span system',family:'Steel / hybrid',feasible:true,values:[8,8,8,8,5,5,6,6,7,8,6,8]},
{id:'bridge-girder',applicability:['infrastructure'],name:'Bridge girder / deck structural system',family:'Bridge',feasible:true,values:[9,9,8,9,5,5,6,5,7,8,6,8]},
{id:'cable-bridge',applicability:['infrastructure'],name:'Cable-supported bridge system',family:'Bridge',feasible:true,values:[8,9,8,8,4,6,5,5,9,7,8,9]},
{id:'precast-modular',applicability:['building','industrial','agro','warehouse'],name:'Precast / modular offsite system',family:'Precast / modular',feasible:true,values:[8,8,7,8,8,5,9,6,7,8,6,8]}
];
const clone=x=>JSON.parse(JSON.stringify(x));
function normRows(rows,cs){
 return cs.map((c,j)=>{const a=rows.map(r=>Number(r.values[j]));const min=Math.min(...a),max=Math.max(...a),range=max-min||1;
 return rows.map(r=>{const x=Number(r.values[j]);return c.direction==='benefit'?(x-min)/range:(max-x)/range;});});
}
function normalWeights(cs,overrides){const a=cs.map((c,i)=>Number(overrides?.[i]??c.weight));if(a.some(x=>!Number.isFinite(x)||x<0))throw Error('Criterion weights must be finite and non-negative.');const s=a.reduce((x,y)=>x+y,0);if(!Number.isFinite(s)||s<=0)throw Error('Criterion weights must sum to a positive value.');return a.map(x=>x/s);}
function weightedSum(u,w){const m=u[0]?.length||0;return Array.from({length:m},(_,i)=>u.reduce((s,col,j)=>s+col[i]*w[j],0));}
function weightedProduct(u,w){const m=u[0]?.length||0;return Array.from({length:m},(_,i)=>Math.exp(u.reduce((s,col,j)=>s+w[j]*Math.log(Math.max(1e-9,col[i])),0)));}
function topsis(rows,cs,w){const n=cs.map((c,j)=>{const den=Math.sqrt(rows.reduce((s,r)=>s+Number(r.values[j])**2,0))||1;return rows.map(r=>Number(r.values[j])/den*w[j]);});
const best=cs.map((c,j)=>c.direction==='benefit'?Math.max(...n[j]):Math.min(...n[j]));
const worst=cs.map((c,j)=>c.direction==='benefit'?Math.min(...n[j]):Math.max(...n[j]));
return rows.map((r,i)=>{let dp=0,dn=0;cs.forEach((c,j)=>{dp+=(n[j][i]-best[j])**2;dn+=(n[j][i]-worst[j])**2;});return Math.sqrt(dn)/(Math.sqrt(dp)+Math.sqrt(dn)||1);});}
function matrixRows(u){const m=u[0]?.length||0;return Array.from({length:m},(_,i)=>u.map(col=>col[i]));}
function vikor(u,w,v=.5){const rows=matrixRows(u),S=rows.map(row=>row.reduce((s,x,j)=>s+w[j]*(1-x),0)),R=rows.map(row=>Math.max(...row.map((x,j)=>w[j]*(1-x))));const s0=Math.min(...S),s1=Math.max(...S),r0=Math.min(...R),r1=Math.max(...R);return S.map((s,i)=>1-(v*(s-s0)/(s1-s0||1)+(1-v)*(R[i]-r0)/(r1-r0||1)));}
function promethee(u,w){const rows=matrixRows(u),n=rows.length,flow=Array(n).fill(0);for(let a=0;a<n;a++)for(let b=0;b<n;b++)if(a!==b){let pref=0;for(let j=0;j<w.length;j++)pref+=w[j]*Math.max(0,Math.min(1,rows[a][j]-rows[b][j]));flow[a]+=pref;flow[b]-=pref;}return flow.map(x=>x/(n-1||1));}
function electre(u,w){const rows=matrixRows(u),n=rows.length,m=w.length;const C=Array.from({length:n},()=>Array(n).fill(0)),D=Array.from({length:n},()=>Array(n).fill(0));for(let a=0;a<n;a++)for(let b=0;b<n;b++)if(a!==b){let c=0,d=0;for(let j=0;j<m;j++){const diff=rows[a][j]-rows[b][j];if(diff>=-.10)c+=w[j];if(diff<-.60)d=Math.max(d,Math.min(1,(-diff-.60)/.40));}C[a][b]=c;D[a][b]=d;}const credibility=Array.from({length:n},()=>Array(n).fill(0));for(let a=0;a<n;a++)for(let b=0;b<n;b++)if(a!==b){const d=D[a][b],sig=d<=C[a][b]?C[a][b]:C[a][b]*Math.max(0,(1-d)/(1-C[a][b]||1));credibility[a][b]=sig;}return credibility.map((row,a)=>row.reduce((s,x,b)=>s+(a===b?0:x-credibility[b][a]),0)/(n-1||1));}
function copras(rows,cs,w){const col=cs.map((c,j)=>rows.reduce((s,r)=>s+Number(r.values[j]),0)||1);const b=rows.map(()=>0),cost=rows.map(()=>0);rows.forEach((r,i)=>cs.forEach((c,j)=>{const x=Number(r.values[j])/col[j]*w[j];if(c.direction==='benefit')b[i]+=x;else cost[i]+=x;}));if(!cs.some(c=>c.direction==='cost'))return b;if(cost.some(x=>!(x>0)))throw Error('COPRAS requires a positive aggregate cost score for every alternative.');const min=Math.min(...cost),denom=cost.reduce((s,x)=>s+min/x,0);return b.map((x,i)=>x+(min*cost.reduce((s,v)=>s+v,0))/(cost[i]*denom));}
function evaluate(rows,cs,method,weightOverrides,options={}){if(!Array.isArray(rows)||!Array.isArray(cs)||cs.length<2)return{ranked:[],error:'At least two criteria and an alternatives array are required.'};if(cs.some(c=>!['benefit','cost'].includes(c.direction)))throw Error('Criterion direction must be benefit or cost.');if(rows.some(r=>!Array.isArray(r.values)||r.values.length!==cs.length||r.values.some(x=>!Number.isFinite(Number(x)))))throw Error('Every alternative must have one finite value per criterion.');const feasible=rows.filter(r=>r.feasible);if(!feasible.length)return{ranked:[],error:'No feasible alternatives remain.'};const w=normalWeights(cs,weightOverrides),u=normRows(feasible,cs);let scores;
switch(method){case'wpm':scores=weightedProduct(u,w);break;case'topsis':scores=topsis(feasible,cs,w);break;case'vikor':{const v=Number(options.v??.5);if(!Number.isFinite(v)||v<0||v>1)throw Error('VIKOR strategy coefficient must be between 0 and 1.');scores=vikor(u,w,v);break;}case'promethee':scores=promethee(u,w);break;case'electre':scores=electre(u,w);break;case'waspas':{const a=weightedSum(u,w),b=weightedProduct(u,w);scores=a.map((x,i)=>.5*x+.5*b[i]);break;}case'moora':{const raw=cs.map((c,j)=>{const den=Math.sqrt(feasible.reduce((s,r)=>s+Number(r.values[j])**2,0))||1;return feasible.map(r=>Number(r.values[j])/den);});scores=feasible.map((r,i)=>raw.reduce((s,col,j)=>s+(cs[j].direction==='benefit'?1:-1)*w[j]*col[i],0));break;}case'copras':scores=copras(feasible,cs,w);break;default:scores=weightedSum(u,w);}
const ranked=feasible.map((r,i)=>({...r,score:scores[i]})).sort((a,b)=>b.score-a.score);return{ranked,weights:w,method};}
function pareto(rows,cs,ids){const idx=ids.map(id=>cs.findIndex(c=>c.id===id)).filter(i=>i>=0);if(idx.length<2)return rows.map(r=>r.id);const feasible=rows.filter(r=>r.feasible);return feasible.filter(a=>!feasible.some(b=>a.id!==b.id&&idx.every(j=>cs[j].direction==='benefit'?b.values[j]>=a.values[j]:b.values[j]<=a.values[j])&&idx.some(j=>cs[j].direction==='benefit'?b.values[j]>a.values[j]:b.values[j]<a.values[j]))).map(r=>r.id);}
function randomFactory(seed){let x=seed>>>0;return()=>{x=(1664525*x+1013904223)>>>0;return x/4294967296;};}
function sensitivity(rows,cs,method,iterations=600){const rnd=randomFactory(20261228),wins={};let topCount=0;for(let k=0;k<iterations;k++){const raw=cs.map(c=>-Math.log(Math.max(1e-9,rnd()))*c.weight),res=evaluate(rows,cs,method,raw);if(res.ranked[0])wins[res.ranked[0].id]=(wins[res.ranked[0].id]||0)+1;}return Object.entries(wins).map(([id,count])=>({id,count,frequency:count/iterations})).sort((a,b)=>b.count-a.count);}
function ahpWeights(matrix){const n=matrix.length;if(n>15)throw Error('AHP consistency-ratio reference values are supported for 2–15 criteria.');if(n<2||matrix.some(r=>!Array.isArray(r)||r.length!==n))throw Error('AHP matrix must be square with at least two criteria.');for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=Number(matrix[i][j]),y=Number(matrix[j][i]);if(!Number.isFinite(x)||x<1/9||x>9)throw Error('AHP comparisons must use Saaty 1/9–9 scale.');if(i===j&&Math.abs(x-1)>1e-8)throw Error('AHP diagonal entries must equal 1.');if(Math.abs(x*y-1)>0.03)throw Error('AHP matrix must contain positive reciprocal comparisons.');}const gm=matrix.map(r=>Math.pow(r.reduce((p,x)=>p*Number(x),1),1/n));const sum=gm.reduce((a,b)=>a+b,0);const weights=gm.map(x=>x/sum);const Aw=matrix.map(r=>r.reduce((s,x,j)=>s+Number(x)*weights[j],0));const lambda=Aw.reduce((s,x,i)=>s+x/weights[i],0)/n;const CI=n>2?(lambda-n)/(n-1):0;const RI={1:0,2:0,3:.58,4:.90,5:1.12,6:1.24,7:1.32,8:1.41,9:1.45,10:1.49,11:1.51,12:1.48,13:1.56,14:1.57,15:1.59}[n];return{weights,lambdaMax:lambda,CI,CR:RI===undefined?null:(RI?CI/RI:0)};}
function csv(rows,cs){const head=['id','name','family','feasible',...cs.map(c=>c.name),'score','rank'];const out=[head];rows.forEach((r,i)=>out.push([r.id,r.name,r.family,r.feasible?'yes':'no',...r.values,r.score??'',i+1]));return out.map(r=>r.map(x=>'"'+String(x??'').replace(/"/g,'""')+'"').join(',')).join('\n');}
const api={version:'2.0.0',criteria,alternatives,clone,evaluate,pareto,sensitivity,ahpWeights,csv,normalWeights};if(typeof module!=='undefined'&&module.exports)module.exports=api;if(typeof window!=='undefined')window.SDEDecision=api;
})();