(()=>{"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],num=id=>Number($("#"+id).value)||0,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,Number(x)||0)),fmt=(x,d=2)=>Number(x).toLocaleString("en-US",{maximumFractionDigits:d,minimumFractionDigits:d});
const names=["Built environment","Lifeline infrastructure","Population & livelihoods","Ecosystems & natural buffers","Governance & emergency response"];
let latest=null;
function read(){let hazards=$$("#hazardTable tbody tr").map(r=>({name:r.dataset.h,intensity:clamp(r.querySelector(".hi").value),aep:clamp(r.querySelector(".hp").value,.001,1),compound:clamp(r.querySelector(".hc").value),trend:Number(r.querySelector(".ht").value)||0}));
let subs=$$("#subTable tbody tr").map(r=>({name:r.dataset.s,share:Math.max(0,Number(r.querySelector(".sv").value)||0),exposure:clamp(r.querySelector(".se").value),vulnerability:clamp(r.querySelector(".su").value),criticality:clamp(r.querySelector(".sc").value),capacity:clamp(r.querySelector(".sa").value),growth:Number(r.querySelector(".sg").value)||0}));
let dep=$("#depTable tbody tr").map(r=>[...r.cells].slice(1).map(td=>{const x=td.querySelector("input");return x?Math.max(-1,Math.min(1,Number(x.value)||0)):0;}));
let loops=$$("#loopTable tbody tr").map(r=>({type:r.children[2].textContent.trim(),strength:clamp(r.querySelector(".ls").value)}));
return {hazards,subs,dep,loops}}
function hazardPressure(data,year=0){let scenario=num("climateScenario"),compound=num("compound"),sum=0;let detail=data.hazards.map(h=>{let I=clamp(h.intensity*(1+h.trend*year*scenario)),p=clamp(h.aep*(1+h.trend*year*scenario),.0001,1);let pressure=I*Math.sqrt(p)*Math.pow(1+compound*h.compound,1);sum+=pressure;return {...h,I,p,pressure}});return {total:clamp(sum/Math.max(1,Math.sqrt(data.hazards.length)),0,1.5),detail}}
function propagate(direct,dep,trace=null){let r=direct.slice();if(trace)trace.push({iteration:0,values:r.slice()});for(let k=0;k<40;k++){let next=direct.map((v,i)=>{let inflow=dep[i].reduce((s,w,j)=>s+w*r[j],0);return clamp(v+inflow*.42,0,1)});let delta=Math.max(...next.map((x,i)=>Math.abs(x-r[i])));r=next;if(trace)trace.push({iteration:k+1,values:r.slice(),maxDelta:delta});if(delta<1e-6)break}return r}
function portfolioTarget(subs){let e=num("effectiveness"),p=$("#portfolio").value;return subs.map((s,i)=>{let t=0;if(p==="integrated")t=[.55,.65,.5,.65,.7][i];if(p==="infrastructure")t=[.25,1,.2,.1,.25][i];if(p==="ecosystem")t=[.15,.2,.2,1,.3][i];if(p==="preparedness")t=[.25,.4,.7,.25,1][i];if(p==="landuse")t=[.75,.35,.55,.65,.25][i];return e*t})}
function simulate(intervention=false){let d=read(),shareSum=d.subs.reduce((s,x)=>s+x.share,0)||100;d.subs.forEach(x=>x.share/=shareSum);
let baseHaz=hazardPressure(d,0),hRisk=baseHaz.total,targets=portfolioTarget(d.subs),dep=d.dep.map(x=>x.slice());
let direct=d.subs.map((s,i)=>clamp(hRisk*s.exposure*s.vulnerability*(1-s.capacity)*(.55+.45*s.criticality)));
let reduction=intervention?targets:[0,0,0,0,0];
let reducedDirect=direct.map((v,i)=>v*(1-reduction[i]));
if(intervention){for(let i=0;i<dep.length;i++)for(let j=0;j<dep[i].length;j++)if(dep[i][j]>0)dep[i][j]*=(1-num("effectiveness")*.18)}
let propagationTrace=[];let propagated=propagate(reducedDirect,dep,intervention?null:propagationTrace);
let loopsR=d.loops.filter(x=>x.type.toLowerCase().includes("reinforcing")).reduce((s,x)=>s+x.strength,0),loopsB=d.loops.filter(x=>x.type.toLowerCase().includes("balancing")).reduce((s,x)=>s+x.strength,0);
let loopFactor=clamp(1+loopsR*.22-loopsB*.18,.7,1.4);
let systemic=propagated.reduce((s,x,i)=>s+x*d.subs[i].share*d.subs[i].criticality,0)*loopFactor;
let resilience=d.subs.reduce((s,x)=>s+x.capacity*x.share,0)*100;
let years=Math.max(1,Math.min(100,num("horizon")||30)),recovery=num("recoveryRate"),adapt=num("adaptRate"),trajectory=[],risk=systemic,uncertainty=clamp(num("uncertainty")/100,0,1);
for(let y=0;y<=years;y++){let hp=hazardPressure(d,y),growth=d.subs.reduce((s,x)=>s+x.growth*x.share,0),yrRisk=clamp(risk*(hp.total/Math.max(.0001,hRisk))*(1+growth)*(1+loopsR*.004),0,1.5);trajectory.push({year:num("startYear")+y,risk:yrRisk*100,low:clamp(yrRisk*(1-uncertainty),0,1.5)*100,high:clamp(yrRisk*(1+uncertainty),0,1.5)*100});risk=clamp(yrRisk*(1-recovery*.08-adapt*.2+loopsR*.002),0,1.5)}
let raw=direct.slice(),rawIndex=direct.reduce((s,x,i)=>s+x*d.subs[i].share*d.subs[i].criticality,0)*loopFactor;
return {d,direct,propagated,raw,systemic,rawIndex,resilience,trajectory,baseHaz,hRisk,targets,loopsR,loopsB,loopFactor,dep,propagationTrace}}
function canvasBar(id,items,max){let c=$("#"+id),ctx=c.getContext("2d"),w=c.clientWidth||550,h=c.height;c.width=w*devicePixelRatio;c.height=h*devicePixelRatio;ctx.scale(devicePixelRatio,devicePixelRatio);ctx.clearRect(0,0,w,h);let p={l:165,r:35,t:20,b:20},pw=w-p.l-p.r,ph=h-p.t-p.b;ctx.font="10px system-ui";items.forEach((v,i)=>{let y=p.t+i*ph/items.length,bar=Math.max(0,v.value)/(max||1)*pw;ctx.fillStyle="#91a8b8";ctx.textAlign="right";ctx.fillText(v.label,p.l-10,y+13);ctx.fillStyle=["#63c4d1","#76d1b3","#e4bd79","#9c9de0","#d18fae"][i%5];ctx.fillRect(p.l,y+2,bar,13);ctx.textAlign="left";ctx.fillStyle="#dce8ee";ctx.fillText(fmt(v.value,1),p.l+bar+6,y+13)})}
function canvasLine(id,points){let c=$("#"+id),ctx=c.getContext("2d"),w=c.clientWidth||550,h=c.height;c.width=w*devicePixelRatio;c.height=h*devicePixelRatio;ctx.scale(devicePixelRatio,devicePixelRatio);ctx.clearRect(0,0,w,h);let p={l:48,r:14,t:18,b:32},pw=w-p.l-p.r,ph=h-p.t-p.b,max=Math.max(10,...points.map(x=>x.high??x.risk));ctx.strokeStyle="#2a4357";ctx.fillStyle="#91a8b8";ctx.font="9px ui-monospace";for(let i=0;i<=4;i++){let y=p.t+i*ph/4;ctx.beginPath();ctx.moveTo(p.l,y);ctx.lineTo(w-p.r,y);ctx.stroke();ctx.fillText(fmt(max*(1-i/4),0),3,y+3)}ctx.beginPath();points.forEach((q,i)=>{let x=p.l+i/Math.max(1,points.length-1)*pw,y=p.t+ph-(q.high??q.risk)/max*ph;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});for(let i=points.length-1;i>=0;i--){let q=points[i],x=p.l+i/Math.max(1,points.length-1)*pw,y=p.t+ph-(q.low??q.risk)/max*ph;ctx.lineTo(x,y)}ctx.closePath();ctx.fillStyle="rgba(112,209,201,.13)";ctx.fill();ctx.beginPath();points.forEach((q,i)=>{let x=p.l+i/Math.max(1,points.length-1)*pw,y=p.t+ph-q.risk/max*ph;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.strokeStyle="#70d1c9";ctx.lineWidth=2;ctx.stroke();ctx.fillStyle="#a9bfcc";ctx.fillText("Year →",p.l,h-8)}

function siteAssessment(){
 const vs=num("vs30"),pga=num("sitePga"),pgv=num("sitePgv"),water=num("waterDepth"),slope=num("slopeAngle"),bearing=num("bearing"),settle=num("settlement"),amp=num("siteAmp"),t0=Math.max(.05,num("cornerT0")),ts=Math.max(t0,num("cornerTs")),H=Math.max(2,num("buildingHeight")),type=$("#structType").value;
 const className=vs>=1500?"A · Hard rock":vs>=760?"B · Rock":vs>=360?"C · Very dense soil / soft rock":vs>=180?"D · Stiff soil":"E · Soft soil";
 const coeff={rc:[.075,.75],steel:[.085,.75],braced:[.048,.75],wall:[.05,.75],masonry:[.05,.75],custom:[.075,.75]}[type];
 const T=num("periodOverride")>0?num("periodOverride"):coeff[0]*Math.pow(H,coeff[1]);
 const ag=Math.max(0,pga)*Math.max(.5,amp)*Math.max(.5,num("importance"));
 const spectrum=T<=t0?ag*(.4+.6*T/t0):T<=ts?ag:ag*ts/Math.max(T,.001);
 const sd=spectrum*9.80665*T*T/(4*Math.PI*Math.PI),drift=sd/H*100;
 const dy=Math.max(.05,num("yieldDrift")),du=Math.max(dy+.01,num("ultimateDrift")),vy=Math.max(.01,num("yieldShear"));
 const demandRatio=drift/du,siteFlags=[];
 if(bearing>0&&bearing<100)siteFlags.push("low allowable bearing pressure");
 if(settle>50)siteFlags.push("settlement above 50 mm");
 if(water<=2)siteFlags.push("shallow groundwater; investigate liquefaction and construction effects");
 if(slope>=15)siteFlags.push("steep slope; assess slope instability");
 if(vs<180)siteFlags.push("very soft site conditions");
 const status=demandRatio>=1?"Beyond entered ultimate-drift limit":drift>=dy?"Yield-drift threshold exceeded":"Below entered yield-drift threshold";
 return {vs,pga,pgv,water,slope,bearing,settle,amp,t0,ts,H,type,T,ag,spectrum,sd,drift,dy,du,vy,demandRatio,status,className,siteFlags};
}
function drawSpectrum(id,s){
 const c=$("#"+id),ctx=c.getContext("2d"),w=c.clientWidth||560,h=c.height;c.width=w*devicePixelRatio;c.height=h*devicePixelRatio;ctx.scale(devicePixelRatio,devicePixelRatio);ctx.clearRect(0,0,w,h);
 const p={l:48,r:16,t:18,b:34},pw=w-p.l-p.r,ph=h-p.t-p.b,xmax=4,ymax=Math.max(.2,s.ag*1.35);
 ctx.font="9px ui-monospace";ctx.fillStyle="#91a8b8";ctx.strokeStyle="#294257";
 for(let k=0;k<=4;k++){let y=p.t+ph*k/4;ctx.beginPath();ctx.moveTo(p.l,y);ctx.lineTo(w-p.r,y);ctx.stroke();ctx.fillText(fmt(ymax*(1-k/4),2),4,y+3)}
 ctx.beginPath();for(let i=0;i<=80;i++){let T=xmax*i/80,sa=T<=s.t0?s.ag*(.4+.6*T/s.t0):T<=s.ts?s.ag:s.ag*s.ts/Math.max(T,.001),x=p.l+T/xmax*pw,y=p.t+ph-sa/ymax*ph;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}
 ctx.strokeStyle="#70d1c9";ctx.lineWidth=2.4;ctx.stroke();
 let x=p.l+s.T/xmax*pw,y=p.t+ph-s.spectrum/ymax*ph;ctx.fillStyle="#e6bc75";ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();ctx.fillStyle="#dce8ee";ctx.fillText("T (s) →",w/2,h-8);ctx.fillText("Sa (g)",p.l+5,p.t+10);
}
function drawCapacity(id,s){
 const c=$("#"+id),ctx=c.getContext("2d"),w=c.clientWidth||560,h=c.height;c.width=w*devicePixelRatio;c.height=h*devicePixelRatio;ctx.scale(devicePixelRatio,devicePixelRatio);ctx.clearRect(0,0,w,h);
 const p={l:50,r:18,t:18,b:36},pw=w-p.l-p.r,ph=h-p.t-p.b,xmax=Math.max(s.du*1.25,s.drift*1.2,.5),ymax=Math.max(s.vy*1.3,.2);
 ctx.font="9px ui-monospace";ctx.fillStyle="#91a8b8";ctx.strokeStyle="#294257";
 for(let k=0;k<=4;k++){let y=p.t+ph*k/4;ctx.beginPath();ctx.moveTo(p.l,y);ctx.lineTo(w-p.r,y);ctx.stroke();ctx.fillText(fmt(ymax*(1-k/4),2),4,y+3)}
 const X=d=>p.l+d/xmax*pw,Y=v=>p.t+ph-v/ymax*ph;
 ctx.beginPath();ctx.moveTo(X(0),Y(0));ctx.lineTo(X(s.dy),Y(s.vy));ctx.lineTo(X(s.du),Y(s.vy));ctx.strokeStyle="#70d1c9";ctx.lineWidth=2.5;ctx.stroke();
 ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(X(s.drift),p.t);ctx.lineTo(X(s.drift),p.t+ph);ctx.strokeStyle="#e6bc75";ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle="#e6bc75";ctx.beginPath();ctx.arc(X(s.drift),Y(s.vy),4,0,Math.PI*2);ctx.fill();ctx.fillStyle="#dce8ee";ctx.fillText("Drift demand (%) →",w/2,h-8);ctx.fillText("V/W",p.l+5,p.t+10);
}


function erfPB(x){const sign=x<0?-1:1,a=Math.abs(x),t=1/(1+.3275911*a),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-a*a);return sign*y}
function normPB(z){return .5*(1+erfPB(z/Math.sqrt(2)))}
function performanceMultiHazard(){
 const beta=Math.max(.1,num("pbBeta")),strategy=Math.max(.1,num("pbStrategy")),med={IO:num("pbIO"),LS:num("pbLS"),CP:num("pbCP")};
 if(!(med.IO>0&&med.LS>med.IO&&med.CP>med.LS))throw new Error("Fragility medians must satisfy IO < LS < CP and be greater than zero.");
 const hazards=$("#pbHazardTable tbody tr").map(r=>({name:r.dataset.hazard,rate:Math.max(0,Number(r.querySelector(".ph-rate").value)||0),demand:Math.max(.001,Number(r.querySelector(".ph-demand").value)||.001),sequence:Math.max(.5,Number(r.querySelector(".ph-seq").value)||1)}));
 const results=hazards.map(h=>{let ratio=h.demand*h.sequence/strategy;let p={};Object.keys(med).forEach(k=>p[k]=normPB(Math.log(ratio/med[k])/beta));return {...h,ratio,p,annualLS:h.rate*p.LS,annualCP:h.rate*p.CP,annualIO:h.rate*p.IO}});
 const rates={IO:results.reduce((a,h)=>a+h.annualIO,0),LS:results.reduce((a,h)=>a+h.annualLS,0),CP:results.reduce((a,h)=>a+h.annualCP,0)};
 const annualProb=Object.fromEntries(Object.entries(rates).map(([k,v])=>[k,1-Math.exp(-v)]));
 const target=Math.max(.00001,num("pbTarget")),life=Math.max(1,num("pbLife")),disc=num("pbDiscount")/100,capital=num("pbCost"),om=num("pbOM");
 const pvOM=disc?om*(1-Math.pow(1+disc,-life))/disc:om*life,pvCost=capital+pvOM;
 const governing=results.slice().sort((a,b)=>b.annualLS-a.annualLS)[0];
 return {hazards:results,rates,annualProb,target,life,pvCost,governing,strategy,beta,med};
}
function drawPBHazards(id,pb){
 const c=$("#"+id),ctx=c.getContext("2d"),w=c.clientWidth||560,h=c.height;c.width=w*devicePixelRatio;c.height=h*devicePixelRatio;ctx.scale(devicePixelRatio,devicePixelRatio);ctx.clearRect(0,0,w,h);
 const p={l:48,r:16,t:18,b:42},pw=w-p.l-p.r,ph=h-p.t-p.b,max=Math.max(.0001,...pb.hazards.map(x=>x.annualLS))*1.2;
 ctx.font="9px ui-monospace";ctx.fillStyle="#91a8b8";ctx.strokeStyle="#294257";
 for(let k=0;k<=4;k++){let y=p.t+ph*k/4;ctx.beginPath();ctx.moveTo(p.l,y);ctx.lineTo(w-p.r,y);ctx.stroke();ctx.fillText(fmt(max*(1-k/4),3),2,y+3)}
 const bw=pw/pb.hazards.length*.52;pb.hazards.forEach((x,i)=>{let bh=x.annualLS/max*ph,xx=p.l+(i+.5)*pw/pb.hazards.length-bw/2,yy=p.t+ph-bh;ctx.fillStyle=["#70d1c9","#e6bc75","#9c9de0","#d18fae"][i%4];ctx.fillRect(xx,yy,bw,bh);ctx.fillStyle="#dce8ee";ctx.textAlign="center";ctx.fillText(x.name,xx+bw/2,h-20);ctx.fillText(fmt(x.annualLS,4),xx+bw/2,Math.max(12,yy-5))});
}
function drawPBFragility(id,pb){
 const c=$("#"+id),ctx=c.getContext("2d"),w=c.clientWidth||560,h=c.height;c.width=w*devicePixelRatio;c.height=h*devicePixelRatio;ctx.scale(devicePixelRatio,devicePixelRatio);ctx.clearRect(0,0,w,h);
 const p={l:48,r:16,t:18,b:34},pw=w-p.l-p.r,ph=h-p.t-p.b,xmax=3.5;
 ctx.font="9px ui-monospace";ctx.fillStyle="#91a8b8";ctx.strokeStyle="#294257";
 for(let k=0;k<=4;k++){let y=p.t+ph*k/4;ctx.beginPath();ctx.moveTo(p.l,y);ctx.lineTo(w-p.r,y);ctx.stroke();ctx.fillText((1-k/4).toFixed(2),5,y+3)}
 const colors=["#70d1c9","#e6bc75","#d18fae"],keys=["IO","LS","CP"];
 keys.forEach((key,n)=>{ctx.beginPath();for(let i=0;i<=100;i++){let x=.05+i/100*xmax,z=Math.log(x/(pb.med[key]*pb.strategy))/pb.beta,y=normPB(z),xx=p.l+x/xmax*pw,yy=p.t+ph-y*ph;i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)}ctx.strokeStyle=colors[n];ctx.lineWidth=2;ctx.stroke();ctx.fillStyle=colors[n];ctx.fillText(key,w-92,p.t+12+n*13)});
 ctx.fillStyle="#dce8ee";ctx.fillText("Demand / adjusted capacity →",w/2,h-7);
}
function renderPBMH(pb){
 drawPBHazards("pbHazardChart",pb);drawPBFragility("pbFragilityChart",pb);
 $("#pbAnnualLS").textContent=fmt(pb.annualProb.LS*100,3)+"% / yr";
 $("#pbAnnualCP").textContent=fmt(pb.annualProb.CP*100,3)+"% / yr";
 $("#pbTargetStatus").textContent=pb.rates.LS<=pb.target?"WITHIN TARGET":"TARGET EXCEEDED";
 $("#pbPVcost").textContent=fmt(pb.pvCost,3);
 $("#pbHazardSummary").textContent="Aggregated annual LS exceedance rate: "+fmt(pb.rates.LS,5)+"; corresponding Poisson annual probability: "+fmt(pb.annualProb.LS*100,3)+"%. Governing contribution: "+pb.governing.name+".";
 $("#pbFragilitySummary").textContent="Lognormal fragility: P(DS ≥ limit state | demand) = Φ[ln(Demand / median capacity) / β]. Median capacity is multiplied by the selected illustrative solution factor "+fmt(pb.strategy,2)+".";
 $("#pbDecision").textContent=(pb.rates.LS<=pb.target?"The selected strategy meets the entered annual LS rate target under these scenario assumptions.":"The selected strategy does not meet the entered annual LS rate target. Increase verified capacity, reduce demand, or revise the design strategy and rerun.")+" This is a scenario screening decision, not a code-compliance finding.";
 $("#pbSolution").innerHTML="<div class='rankrow'><span>Governing hazard</span><b>"+pb.governing.name+"</b></div><div class='rankrow'><span>Governing annual LS contribution</span><b>"+fmt(pb.governing.annualLS,5)+"</b></div><div class='rankrow'><span>Selected solution</span><b>"+$("#pbStrategy").selectedOptions[0].textContent+"</b></div><div class='rankrow'><span>Capital + discounted O&M</span><b>"+fmt(pb.pvCost,3)+" M USD</b></div><p class='hint'>Prioritize hazard-specific load paths, ductility, robustness, redundancy, connection detailing, nonstructural restraint, flood-proofing, fire protection and recovery provisions according to the governing failure mechanism. Validate each measure with applicable design standards and analysis.</p>";
 $("#pbResults tbody").innerHTML=pb.hazards.map(x=>"<tr><td>"+x.name+"</td><td>"+fmt(x.ratio,2)+"</td><td>"+fmt(x.p.IO*100,1)+"%</td><td>"+fmt(x.p.LS*100,1)+"%</td><td>"+fmt(x.p.CP*100,1)+"%</td><td>"+fmt(x.annualLS,5)+"</td></tr>").join("");
}



function drawStageFlow(id,labels){
 const c=$("#"+id);if(!c)return;
 const w=c.clientWidth||600,h=c.height;c.width=w*devicePixelRatio;c.height=h*devicePixelRatio;
 const ctx=c.getContext("2d");ctx.scale(devicePixelRatio,devicePixelRatio);ctx.clearRect(0,0,w,h);
 const n=labels.length,pad=14,gap=24,bw=(w-pad*2-gap*(n-1))/n,bh=52,y=(h-bh)/2;
 ctx.font="10px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";
 labels.forEach((label,i)=>{
  const x=pad+i*(bw+gap),grad=ctx.createLinearGradient(x,y,x+bw,y+bh);
  grad.addColorStop(0,"#173e52");grad.addColorStop(1,"#102638");ctx.fillStyle=grad;ctx.strokeStyle=i===n-1?"#72cdbf":"#477d8d";ctx.lineWidth=1.2;
  const r=7;ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+bw-r,y);ctx.quadraticCurveTo(x+bw,y,x+bw,y+r);ctx.lineTo(x+bw,y+bh-r);ctx.quadraticCurveTo(x+bw,y+bh,x+bw-r,y+bh);ctx.lineTo(x+r,y+bh);ctx.quadraticCurveTo(x,y+bh,x,y+bh-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle="#e5f3f6";const words=label.split(" ");let lines=[""];
  words.forEach(word=>{let last=lines.length-1,trial=(lines[last]+" "+word).trim();if(ctx.measureText(trial).width>bw-14)lines.push(word);else lines[last]=trial});
  lines.slice(0,3).forEach((line,j)=>ctx.fillText(line,x+bw/2,y+bh/2+(j-(Math.min(lines.length,3)-1)/2)*13));
  if(i<n-1){ctx.strokeStyle="#e6bc75";ctx.lineWidth=1.5;let sx=x+bw+4,ex=x+bw+gap-5,cy=y+bh/2;ctx.beginPath();ctx.moveTo(sx,cy);ctx.lineTo(ex,cy);ctx.stroke();ctx.beginPath();ctx.moveTo(ex-5,cy-4);ctx.lineTo(ex,cy);ctx.lineTo(ex-5,cy+4);ctx.stroke()}
 });
}

function stageMetrics(id,items,note,status="CALCULATED"){
 const root=$("#"+id);if(!root)return;
 $("#"+id+"Status").textContent=status;
 $("#"+id+"Metrics").innerHTML=items.map(x=>"<div><small>"+x[0]+"</small><b>"+x[1]+"</b></div>").join("");
 $("#"+id+"Note").textContent=note;
}
function renderStageOutputs(base,alt,site,pb,avoided,sorted,bcr,npv){
 const d=base.d,shareTotal=d.subs.reduce((a,x)=>a+x.share,0);
 $("#boundaryStageFlow").innerHTML="<span>Study boundary</span><i>→</i><span>"+$("#scale").value+"</span><i>→</i><span>"+num("horizon")+"-year objective</span>";
 drawStageFlow("boundaryFlowchart",["System boundary","Scale & horizon","Decision objective"]);
 stageMetrics("boundaryStage",[["POPULATION",fmt(num("population"),0)],["ASSET VALUE",fmt(num("totalValue"),1)+" M USD"],["HORIZON",num("horizon")+" years"]],"Boundary inputs define the system-of-interest, planning horizon and economic/social context. Confirm exclusions and the intended decision users before interpreting risk outputs.");
 const hz=base.baseHaz.detail;
 canvasBar("hazardStageChart",hz.map(x=>({label:x.name,value:x.pressure})),Math.max(.01,...hz.map(x=>x.pressure))*1.15);
 $("#hazardStageFlow").innerHTML="<span>Hazard drivers</span><i>→</i><span>Intensity × √AEP</span><i>→</i><span>Compound pressure</span>";
 drawStageFlow("hazardFlowchart",["Hazard inputs","Intensity / AEP","Compound pressure"]);
 stageMetrics("hazardStage",[["AGGREGATE PRESSURE",fmt(base.hRisk,3)],["HAZARD COUNT",hz.length],["CLIMATE SCENARIO",$("#climateScenario").selectedOptions[0].textContent]],"Hazard pressure is a normalized screening indicator. Physical intensity measures and annual occurrence models must be calibrated for the site and each hazard.");
 canvasBar("subsystemStageChart",d.subs.map((s,i)=>({label:s.name,value:base.direct[i]*100})),100);
 $("#subsystemStageFlow").innerHTML="<span>Hazard pressure</span><i>→</i><span>Exposure × vulnerability</span><i>→</i><span>Direct subsystem risk</span>";
 drawStageFlow("subsystemFlowchart",["Exposure","Vulnerability","Adaptive capacity","Direct risk"]);
 stageMetrics("subsystemStage",[["SUBSYSTEMS",d.subs.length],["WEIGHT SUM",fmt(shareTotal*100,1)+"%"],["MAX DIRECT RISK",fmt(Math.max(...base.direct)*100,2)]],"Direct risk combines hazard pressure, exposure, vulnerability, adaptive capacity and criticality. The entered subsystem shares are normalized in the simulation.");
 const depStrength=d.dep.map((r,i)=>({label:d.subs[i].name,value:r.reduce((a,x)=>a+Math.abs(x),0)}));
 canvasBar("dependencyStageChart",depStrength,Math.max(1,...depStrength.map(x=>x.value))*1.1);
 $("#dependencyStageFlow").innerHTML="<span>Direct risk vector</span><i>→</i><span>Signed dependency matrix</span><i>→</i><span>40-step damped propagation</span>";
 drawStageFlow("dependencyFlowchart",["Subsystem risks","Signed links","Iterative propagation","Network risk"]);
 stageMetrics("dependencyStage",[["NETWORK RISK",fmt(base.systemic*100,2)],["PROPAGATION GAP",(fmt((base.systemic-base.rawIndex)*100,2))+" pts"],["MAX ROW SUM",fmt(Math.max(...depStrength.map(x=>x.value)),2)]],"Rows are receiving subsystems and columns are upstream drivers. Negative links represent protective effects. The iterative linear propagation is a screening approximation, not a validated cascading-failure model.");
 canvasBar("feedbackStageChart",[{label:"Reinforcing loops",value:base.loopsR},{label:"Balancing loops",value:base.loopsB},{label:"Net feedback factor",value:base.loopFactor}],Math.max(1,base.loopsR,base.loopsB,base.loopFactor)*1.15);
 $("#feedbackStageFlow").innerHTML="<span>R loops</span><i>↔</i><span>System state</span><i>↔</i><span>B loops & adaptation</span>";
 drawStageFlow("feedbackFlowchart",["Reinforcing loops","System state","Balancing loops","Adaptation"]);
 stageMetrics("feedbackStage",[["REINFORCING",fmt(base.loopsR,2)],["BALANCING",fmt(base.loopsB,2)],["MULTIPLIER",fmt(base.loopFactor,3)]],"Reinforcing loops can amplify deterioration; balancing loops can reduce it through response and adaptation. Loop strengths and coefficients are user-defined sensitivity parameters.");
 canvasLine("dynamicsStageChart",base.trajectory);
 $("#dynamicsStageFlow").innerHTML="<span>Initial systemic risk</span><i>→</i><span>Annual hazard & growth</span><i>→</i><span>Recovery / adaptation</span>";
 drawStageFlow("dynamicsFlowchart",["Initial state","Hazard & growth","Recovery","Risk trajectory"]);
 stageMetrics("dynamicsStage",[["START RISK",fmt(base.trajectory[0]?.risk||0,2)+"%"],["FINAL RISK",fmt(base.trajectory.at(-1)?.risk||0,2)+"%"],["TIME STEPS",base.trajectory.length]],"The trajectory is a deterministic annual scenario path. It is not a forecast distribution or Monte Carlo confidence interval.");
 canvasBar("interventionStageChart",d.subs.map((s,i)=>({label:s.name,value:Math.max(0,base.propagated[i]-alt.propagated[i])*100})),Math.max(.01,...d.subs.map((s,i)=>Math.max(0,base.propagated[i]-alt.propagated[i])*100))*1.15);
 $("#interventionStageFlow").innerHTML="<span>Baseline risk</span><i>→</i><span>Portfolio effectiveness</span><i>→</i><span>Residual risk & economics</span>";
 drawStageFlow("interventionFlowchart",["Baseline risk","Portfolio effects","Residual risk","BCR / NPV"]);
 stageMetrics("interventionStage",[["AVOIDED RISK",fmt(avoided,2)+" pts"],["BCR",fmt(bcr,2)],["NPV",fmt(npv,2)+" M USD"]],"Portfolio effects are modelled through user-entered effectiveness factors and subsystem targeting. Verify intervention effectiveness, cost, implementation delay and risk transfer before investment decisions.");
 drawSpectrum("siteStageChart",site);
 $("#siteStageFlow").innerHTML="<span>Vs30 / PGA / site data</span><i>→</i><span>Sa(T) & Sd</span><i>→</i><span>Drift proxy / capacity</span>";
 drawStageFlow("siteFlowchart",["Site parameters","Response spectrum","Spectral displacement","Drift screen"]);
 stageMetrics("siteStage",[["SITE CLASS",site.className],["Sa(T)",fmt(site.spectrum,3)+" g"],["DRIFT PROXY",fmt(site.drift,3)+"%"]],site.status+". This stage is a preliminary site and global-drift screen, not geotechnical design, code spectrum verification or nonlinear structural analysis.");
 drawPBHazards("pbmhStageChart",pb);
 $("#pbmhStageFlow").innerHTML="<span>Hazard demand ratios</span><i>→</i><span>IO / LS / CP fragility</span><i>→</i><span>Annual exceedance & decision</span>";
 drawStageFlow("pbmhFlowchart",["Hazard demand","Fragility IO / LS / CP","Annual exceedance","Design decision"]);
 stageMetrics("pbmhStage",[["ANNUAL LS PROB.",fmt(pb.annualProb.LS*100,3)+"%"],["TARGET RATE",fmt(pb.target,5)],["GOVERNING HAZARD",pb.governing.name]],"PB-MH fragility uses user-defined lognormal medians and dispersion. Annual-rate aggregation assumes independent Poisson occurrence; sequence multipliers do not represent joint/cascading event probability.");
}


function validateInputs(){
 const issues=[];
 if(completedStages.size!==9)issues.push("Complete and validate all nine input stages in sequence before running the model. Current progress: "+completedStages.size+"/9.");
 if(!$("#confirmInputs")?.checked)issues.push("Confirm that you have reviewed all project inputs and replaced or accepted every illustrative default.");
 const controls=$("input,select,textarea").filter(el=>el.id!=="confirmInputs"&&el.type!=="button"&&el.type!=="submit");
 controls.forEach((el,i)=>{
  if(el.value===null||String(el.value).trim()==="")issues.push((el.id||el.className||"Input "+(i+1))+" is blank.");
  else if(el.type==="number"&&!el.validity.valid)issues.push((el.id||el.className||"Numeric input")+" is outside its permitted range or invalid.");
 });
 if(!$("#sysName").value.trim())issues.push("Study / system name is required.");
 if(!$("#studyLocation").value.trim())issues.push("Study location / jurisdiction is required.");
 if(!$("#dataReference").value.trim())issues.push("Data source / reference period is required.");
 if(!$("#analystName").value.trim())issues.push("Analyst / organization is required.");
 const hz=$("#hazardTable tbody tr"),subs=$("#subTable tbody tr"),pb=$("#pbHazardTable tbody tr");
 if(!hz.length)issues.push("At least one hazard scenario is required.");
 if(subs.length!==5)issues.push("This RiskChanges model currently requires exactly five defined subsystems.");
 if(pb.length<1)issues.push("At least one PB-MH engineering demand scenario is required.");
 const shares=subs.reduce((a,r)=>a+(Number(r.querySelector(".sv")?.value)||0),0);
 if(!(shares>0))issues.push("Subsystem value shares must sum to a positive value.");
 const io=num("pbIO"),ls=num("pbLS"),cp=num("pbCP");
 if(!(io>0&&ls>io&&cp>ls))issues.push("PB-MH fragility medians must satisfy 0 < IO < LS < CP.");
 if(num("horizon")<1||num("horizon")>100)issues.push("Planning horizon must be between 1 and 100 years.");
 if(num("pbLife")<1||num("pbLife")>100)issues.push("PB-MH analysis life must be between 1 and 100 years.");
 if(issues.length)throw new Error("INPUT VALIDATION FAILED:\n• "+issues.slice(0,14).join("\n• ")+(issues.length>14?"\n• And "+(issues.length-14)+" additional issue(s).":""));
 return true;
}

function run(){validateInputs();let base=simulate(false),alt=simulate(true),subs=base.d.subs,unc=num("uncertainty")/100,avoided=Math.max(0,base.systemic-alt.systemic)*100,site=siteAssessment(),pb=performanceMultiHazard();
$("#sysRisk").textContent=fmt(base.systemic*100,1);$("#propRisk").textContent=fmt((base.systemic-base.rawIndex)*100,1);$("#resilience").textContent=fmt(base.resilience,1);$("#yearsLabel").textContent=num("horizon")+" years";
canvasBar("subChart",subs.map((s,i)=>({label:s.name,value:base.propagated[i]*100})),100);
drawSpectrum("spectrumChart",site);drawCapacity("capacityChart",site);renderPBMH(pb);
$("#siteSummary").textContent="Vs30 "+fmt(site.vs,0)+" m/s · "+site.className+" · PGA "+fmt(site.pga,2)+" g · PGV "+fmt(site.pgv,0)+" cm/s · design-period proxy "+fmt(site.T,2)+" s · Sa(T) "+fmt(site.spectrum,3)+" g · spectral displacement "+fmt(site.sd*100,1)+" cm. "+(site.siteFlags.length?"Investigate: "+site.siteFlags.join("; "):"No threshold flags from entered screening values.");
$("#structSummary").textContent=site.status+" · estimated global drift proxy "+fmt(site.drift,3)+"% · yield "+fmt(site.dy,2)+"% · ultimate "+fmt(site.du,2)+"% · demand/ultimate "+fmt(site.demandRatio,2)+" · structural system "+$("#structType").selectedOptions[0].textContent+".";
canvasLine("timeChart",base.trajectory);
let sorted=subs.map((s,i)=>({name:s.name,score:base.propagated[i]*s.criticality*(.5+base.d.dep[i].reduce((a,b)=>a+Math.max(0,b),0))})).sort((a,b)=>b.score-a.score);
$("#leverageList").innerHTML=sorted.map((x,i)=>'<div class="rankrow"><span>'+x.name+'</span><span class="rankbar"><i style="width:'+Math.min(100,x.score/Math.max(.001,sorted[0].score)*100)+'%"></i></span><b>'+fmt(x.score*100,1)+'</b></div>').join("");
$("#avoidedRisk").textContent=fmt(avoided,2)+" pts";
let annualBenefit=avoided/100*num("totalValue"),years=Math.max(1,num("horizon")-num("delay")),rate=num("discount")/100,pvB=rate?annualBenefit*(1-Math.pow(1+rate,-years))/rate/(1+rate)**num("delay"):annualBenefit*years,pvC=num("investment")+(rate?num("annualOM")*(1-Math.pow(1+rate,-years))/rate/(1+rate)**num("delay"):num("annualOM")*years),bcr=pvC?pvB/pvC:0;
$("#bcr").textContent=fmt(bcr,2);$("#npv").textContent=fmt(pvB-pvC,2);$("#toleranceStatus").textContent=base.systemic*100<=num("tolerance")?"WITHIN TOLERANCE":"ABOVE TOLERANCE";
$("#subResults tbody").innerHTML=subs.map((s,i)=>{let amp=base.propagated[i]-base.direct[i],priority=base.propagated[i]*s.criticality;return '<tr><td>'+s.name+'</td><td>'+fmt(base.direct[i]*100,1)+'</td><td>'+fmt(base.propagated[i]*100,1)+'</td><td>'+fmt(amp*100,1)+'</td><td>'+fmt(s.criticality,2)+'</td><td>'+fmt(alt.propagated[i]*100,1)+'</td><td class="'+(priority>.35?'priority-high':priority>.18?'priority-medium':'priority-low')+'">'+(priority>.35?"HIGH":priority>.18?"MEDIUM":"LOW")+'</td></tr>'}).join("");
let rowSum=base.d.dep.map(r=>r.reduce((s,x)=>s+Math.abs(x),0)),maxRow=Math.max(...rowSum),negative=base.d.dep.flat().some(x=>x<0);
$("#modelWarnings").textContent="MODEL CHECKS · "+(maxRow<1?"Dependency matrix is within the suggested contraction bound.":"Warning: at least one dependency row has absolute coefficient sum ≥ 1; propagation is capped and may be unstable.")+" Value shares were normalized. "+(negative?"Protective negative links are included.":"No protective negative dependency links are defined.")+" Results are screening indicators, not calibrated annual probabilities.";
$("#boundaryDiag").textContent=$("#scale").value+" boundary over "+num("horizon")+" annual steps; "+fmt(num("population"),0)+" people and "+fmt(num("totalValue"),1)+" million USD baseline value.";
let top=sorted[0];$("#pathDiag").textContent="Highest leverage subsystem is "+top.name+" (network-weighted priority score "+fmt(top.score*100,1)+"). Inspect incoming dependencies and criticality before selecting an intervention.";
$("#loopDiag").textContent="Reinforcing loop strength = "+fmt(base.loopsR,2)+"; balancing loop strength = "+fmt(base.loopsB,2)+". Net feedback multiplier = "+fmt(base.loopFactor,2)+". Strengths are user-defined sensitivity parameters.";
$("#resDiag").textContent="Weighted adaptive capacity is "+fmt(base.resilience,1)+"/100. "+(base.systemic*100>num("tolerance")?"Systemic risk exceeds the configured tolerance.":"Systemic risk is within the configured tolerance.")+" Strengthen high-criticality subsystems and reduce failure transmission.";
renderStageOutputs(base,alt,site,pb,avoided,sorted,bcr,pvB-pvC);latest={base,alt,avoided,bcr,npv:pvB-pvC,sorted,site,pb};return latest}

async function exportExcel(){
 validateInputs();
 if(!latest)run();
 if(!window.ExcelJS){throw new Error("Excel export library is not available. Check your connection and reload the page.");}
 const wb=new ExcelJS.Workbook();
 wb.creator="M.A.S.A. Engineering Intelligence";
 wb.subject="Integrated systemic multi-hazard and performance-based engineering assessment";
 wb.title="M.A.S.A. Full RiskChanges Assessment";
 wb.created=new Date();
 wb.modified=new Date();
 wb.properties={title:"M.A.S.A. Full RiskChanges Assessment",subject:"Systemic multi-hazard risk, resilience and PB-MH screening",keywords:"M.A.S.A., RiskChanges, systems thinking, multi-hazard, resilience, performance-based design"};
 const navy="102438",cyan="66C7D2",pale="E8F4F6",white="FFFFFF",gold="E6BC75",teal="1E7C78";
 const b=latest.base,alt=latest.alt,pb=latest.pb,s=latest.site,d=b.d;
 const study=$("#sysName").value.trim(),location=$("#studyLocation").value.trim(),analyst=$("#analystName").value.trim(),sourceRef=$("#dataReference").value.trim();
 function styleSheet(ws,widths){
  ws.views=[{state:"frozen",ySplit:1}];
  ws.getRow(1).height=28;
  ws.getRow(1).font={bold:true,color:{argb:white},size:10};
  ws.getRow(1).fill={type:"pattern",pattern:"solid",fgColor:{argb:navy}};
  ws.getRow(1).alignment={vertical:"middle",wrapText:true};
  widths.forEach((w,i)=>ws.getColumn(i+1).width=w);
  ws.eachRow((row,n)=>{if(n>1){row.alignment={vertical:"center",wrapText:true};if(n%2===0)row.eachCell(c=>c.fill={type:"pattern",pattern:"solid",fgColor:{argb:"F1F6F8"}})}});
  ws.autoFilter={from:{row:1,column:1},to:{row:Math.max(1,ws.rowCount),column:Math.max(1,widths.length)}};
 }
 function addTable(name,headers,rows,widths){
  const ws=wb.addWorksheet(name);ws.addRow(headers);rows.forEach(r=>ws.addRow(r));styleSheet(ws,widths||headers.map(()=>20));return ws;
 }
 function labelOf(el){
  const tr=el.closest("tr");
  if(tr){
   const key=tr.dataset.h||tr.dataset.s||tr.dataset.hazard||tr.dataset.r;
   const cell=[...tr.cells].findIndex(td=>td.contains(el));
   const table=tr.closest("table"),head=table?.tHead?.rows?.[0]?.cells?.[cell]?.textContent?.trim()||"Input";
   return (key?key+" · ":"")+head;
  }
  const lab=el.closest("label");
  if(lab)return [...lab.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(" ").trim()||el.id||el.className;
  return el.id||el.name||el.className||"Input";
 }
 const controls=$$("input,select,textarea").filter(el=>el.type!=="checkbox"&&el.type!=="button"&&el.type!=="submit");
 const inputRows=controls.map((el,i)=>[i+1,el.id||el.name||el.className,labelOf(el),el.value,el.type||el.tagName.toLowerCase(),el.closest(".pane")?.querySelector("h3")?.textContent?.trim()||"Project metadata",el.getAttribute("min")||"",el.getAttribute("max")||"",el.getAttribute("step")||""]);
 const inputSheet=addTable("User Input Register",["No.","Input ID / Class","Parameter / table field","User-entered value","Control type","Workflow stage","Minimum","Maximum","Step"],inputRows,[8,26,42,24,16,34,12,12,12]);
 inputSheet.getColumn(4).font={bold:true,color:{argb:"1E6472"}};
 const executive=wb.addWorksheet("Executive Summary");
 executive.addRows([
  ["M.A.S.A. · FULL RISKCHANGES ENGINEERING ASSESSMENT"],
  ["Study / system",study],["Study location / jurisdiction",location],["Analyst / organization",analyst],["Data source / reference period",sourceRef],
  ["Assessment date",new Date().toISOString()],["System scale",$("#scale").value],["System objective",$("#objective").value],["Start year",num("startYear")],["Planning horizon (years)",num("horizon")],
  ["Systemic risk index (0–100)",b.systemic*100],["Network propagation increment (index points)",(b.systemic-b.rawIndex)*100],["Resilience capacity (0–100)",b.resilience],
  ["Risk tolerance (0–100)",num("tolerance")],["Tolerance status",b.systemic*100<=num("tolerance")?"WITHIN TOLERANCE":"ABOVE TOLERANCE"],
  ["Risk reduction from selected portfolio (index points)",latest.avoided],["Benefit-cost ratio",latest.bcr],["Net present value (M USD)",latest.npv],
  ["PB-MH annual LS probability",pb.annualProb.LS],["PB-MH target annual LS rate",pb.target],["PB-MH target status",pb.rates.LS<=pb.target?"WITHIN TARGET":"TARGET EXCEEDED"],
  ["Governing PB-MH hazard",pb.governing.name],["Site class (preliminary)",s.className],["Structural drift screening status",s.status],
  ["Workbook scope","All entered inputs, stage-by-stage calculations, intermediate tables, assumptions, explanatory notes, chart snapshots and process-flow diagrams."],
  ["Scientific status","Transparent deterministic screening model. It is not a validated code-compliant design or a substitute for site-specific hazard, geotechnical, nonlinear structural or probabilistic cascading-hazard analysis."]
 ]);
 executive.getColumn(1).width=44;executive.getColumn(2).width=100;executive.getRow(1).height=32;executive.getRow(1).font={bold:true,size:16,color:{argb:white}};executive.getRow(1).fill={type:"pattern",pattern:"solid",fgColor:{argb:navy}};
 executive.eachRow((r,i)=>{if(i>1){r.alignment={vertical:"center",wrapText:true};if(i%2===0)r.eachCell(c=>c.fill={type:"pattern",pattern:"solid",fgColor:{argb:pale}})}});

 addTable("Hazard Scenario Inputs",["Hazard","Intensity (normalized)","AEP","Compound trigger","Climate trend / year"],d.hazards.map(x=>[x.name,x.intensity,x.aep,x.compound,x.trend]),[30,22,16,20,24]);
 addTable("Hazard Calculations",["Hazard","Adjusted intensity (year 0)","Adjusted AEP","Compound multiplier","Hazard pressure contribution","Formula / interpretation"],b.baseHaz.detail.map(x=>[x.name,x.I,x.p,1+num("compound")*x.compound,x.pressure,"I_adj × sqrt(AEP_adj) × (1 + compound_factor × trigger)"]),[28,22,18,22,24,68]);
 addTable("Subsystem Input Data",["Subsystem","Share (normalized)","Exposure","Vulnerability","Criticality","Adaptive capacity","Growth / year"],d.subs.map(x=>[x.name,x.share,x.exposure,x.vulnerability,x.criticality,x.capacity,x.growth]),[34,20,16,18,16,20,18]);
 addTable("Subsystem Calculations",["Subsystem","Hazard pressure","Exposure","Vulnerability","Adaptive capacity","Criticality factor","Direct risk","Network propagated risk","Portfolio residual risk","Network amplification","Leverage score","Priority"],d.subs.map((x,i)=>[x.name,b.hRisk,x.exposure,x.vulnerability,x.capacity,.55+.45*x.criticality,b.direct[i],b.propagated[i],alt.propagated[i],b.propagated[i]-b.direct[i],latest.sorted.find(z=>z.name===x.name)?.score||0,(b.propagated[i]*x.criticality)>.35?"HIGH":(b.propagated[i]*x.criticality)>.18?"MEDIUM":"LOW"]),[34,18,14,16,18,18,16,22,22,20,18,16]);
 const depHeaders=["Receiver / driver",...d.subs.map(x=>x.name)];
 const depSheet=addTable("Dependency Matrix",depHeaders,d.dep.map((r,i)=>[d.subs[i].name,...r]),[34,...d.subs.map(()=>22)]);
 depSheet.eachRow((row,i)=>{if(i>1)row.eachCell((cell,j)=>{if(j>1){const v=Number(cell.value)||0;cell.fill={type:"pattern",pattern:"solid",fgColor:{argb:v<0?"FCE4D6":v>.25?"F8CBAD":v>0?"FFF2CC":"E8F4F6"}};cell.numFmt="0.00"}})});
 addTable("Network Iterations",["Iteration",...d.subs.map(x=>x.name),"Maximum absolute change"],b.propagationTrace.map(x=>[x.iteration,...x.values,x.maxDelta??0]),[14,...d.subs.map(()=>22),24]);
 addTable("Feedback Loops",["Loop ID","Causal sequence","Polarity","Strength","Model implication"],d.loops.map((x,i)=>[["R1","B1","B2"][i]||"Loop "+(i+1),["Service disruption → economic loss → maintenance deficit → infrastructure fragility → service disruption","Risk awareness → preparedness investment → vulnerability reduction → lower impacts","Ecosystem restoration → natural buffering → lower flood impact → ecosystem recovery"][i]||"User-defined feedback sequence",x.type,x.strength,x.type.toLowerCase().includes("reinforcing")?"Amplifies deterioration":"Counteracts change through balancing response"]),[14,80,18,14,52]);
 addTable("System KPIs",["Metric","Value","Unit / interpretation"],[
  ["Systemic risk index",b.systemic*100,"Normalized index, 0–100"],["Raw risk index before feedback",b.rawIndex*100,"Normalized index, 0–100"],["Network propagation increment",(b.systemic-b.rawIndex)*100,"Index points; includes feedback-adjusted systemic score"],["Resilience capacity",b.resilience,"Weighted adaptive capacity, 0–100"],["Risk reduction",latest.avoided,"Index points, baseline minus portfolio scenario"],["Benefit-cost ratio",latest.bcr,"Present value benefits / present value costs"],["Net present value",latest.npv,"Million USD"],["Risk tolerance",num("tolerance"),"User-defined threshold"],["Horizon",num("horizon"),"Years"],["Reinforcing loop strength",b.loopsR,"Sum of entered reinforcing strengths"],["Balancing loop strength",b.loopsB,"Sum of entered balancing strengths"],["Feedback multiplier",b.loopFactor,"Bounded sensitivity multiplier"],["Uncertainty band",num("uncertainty"),"Deterministic ±% sensitivity envelope, not probability interval"]
 ],[38,24,72]);
 addTable("Time Dynamics",["Year","Central systemic risk (%)","Lower sensitivity bound (%)","Upper sensitivity bound (%)"],b.trajectory.map(x=>[x.year,x.risk,x.low,x.high]),[16,30,30,30]);
 addTable("Intervention Economics",["Subsystem","Target effectiveness","Baseline propagated risk","Residual risk after portfolio","Avoided risk","Portfolio","Global effectiveness"],d.subs.map((x,i)=>[x.name,b.targets[i],b.propagated[i],alt.propagated[i],b.propagated[i]-alt.propagated[i],$("#portfolio").value,num("effectiveness")]),[34,22,24,24,20,20,22]);
 addTable("Economic Analysis",["Metric","Value","Unit / calculation basis"],[
  ["Baseline asset value",num("totalValue"),"Million USD"],["Portfolio investment",num("investment"),"Million USD"],["Annual O&M",num("annualOM"),"Million USD/year"],["Implementation delay",num("delay"),"Years"],["Discount rate",num("discount"),"Percent"],["Planning horizon",num("horizon"),"Years"],["Avoided risk index",latest.avoided,"Index points"],["Annual avoided-loss proxy",latest.avoided/100*num("totalValue"),"Million USD/year; simplified proxy"],["Present value of benefits",latest.npv+((num("investment")+(num("discount")?num("annualOM")*(1-Math.pow(1+num("discount")/100,-Math.max(1,num("horizon")-num("delay"))))/(num("discount")/100)/(1+num("discount")/100)**num("delay"):num("annualOM")*Math.max(1,num("horizon")-num("delay"))))),"Million USD"],["Benefit-cost ratio",latest.bcr,"Dimensionless"],["Net present value",latest.npv,"Million USD"]
 ],[38,26,90]);
 addTable("Site & Structural Inputs",["Parameter","Entered value","Unit"],[
  ["Vs30",s.vs,"m/s"],["PGA",s.pga,"g"],["PGV",s.pgv,"cm/s"],["Groundwater depth",s.water,"m"],["Slope",s.slope,"degrees"],["Allowable bearing pressure",s.bearing,"kPa"],["Settlement",s.settle,"mm"],["Site amplification",s.amp,"Factor"],["Corner period T0",s.t0,"s"],["Corner period Ts",s.ts,"s"],["Building height",s.H,"m"],["Structural type",s.type,"Selected typology"],["Storeys",num("storeys"),"count"],["Period override",num("periodOverride"),"s"],["Importance factor",num("importance"),"Factor"],["Yield drift",s.dy,"%"],["Ultimate drift",s.du,"%"],["Yield shear coefficient",s.vy,"V/W"]
 ],[36,28,34]);
 addTable("Site & Structural Results",["Indicator","Value","Interpretation / unit"],[
  ["Preliminary site class",s.className,"Vs30 screening bin"],["Fundamental period",s.T,"s; empirical proxy unless overridden"],["Effective spectral acceleration",s.ag,"g"],["Spectral acceleration at T",s.spectrum,"g"],["Spectral displacement",s.sd,"m"],["Global drift proxy",s.drift,"%"],["Demand / ultimate drift",s.demandRatio,"Screening ratio"],["Screening status",s.status,"Not code compliance"],["Site investigation flags",s.siteFlags.join("; ")||"No threshold flags","Follow-up geotechnical checks may still be required"]
 ],[38,30,90]);
 const spectrumRows=[];for(let i=0;i<=80;i++){const T=4*i/80,Sa=T<=s.t0?s.ag*(.4+.6*T/s.t0):T<=s.ts?s.ag:s.ag*s.ts/Math.max(T,.001);spectrumRows.push([T,Sa,Sa*9.80665*T*T/(4*Math.PI*Math.PI)])}
 addTable("Site Spectrum Data",["Period T (s)","Sa (g)","Sd (m)"],spectrumRows,[22,22,22]);
 addTable("PBMH Hazard Results",["Hazard","Annual event rate λ","Demand / reference capacity","Sequence multiplier","Adjusted ratio","P(IO)","P(LS)","P(CP)","Annual IO rate","Annual LS rate","Annual CP rate"],pb.hazards.map(x=>[x.name,x.rate,x.demand,x.sequence,x.ratio,x.p.IO,x.p.LS,x.p.CP,x.annualIO,x.annualLS,x.annualCP]),[28,18,24,20,18,16,16,16,20,20,20]);
 addTable("PBMH Summary",["Metric","Value","Unit / interpretation"],[
  ["Aggregated IO annual rate",pb.rates.IO,"Rate / year"],["Aggregated LS annual rate",pb.rates.LS,"Rate / year"],["Aggregated CP annual rate",pb.rates.CP,"Rate / year"],["Poisson annual IO probability",pb.annualProb.IO,"Probability; 1 − exp(−rate)"],["Poisson annual LS probability",pb.annualProb.LS,"Probability; 1 − exp(−rate)"],["Poisson annual CP probability",pb.annualProb.CP,"Probability; 1 − exp(−rate)"],["Target LS annual rate",pb.target,"User-defined threshold"],["Governing hazard",pb.governing.name,"Largest annual LS contribution"],["Retrofit present value",pb.pvCost,"Million USD"],["Fragility dispersion beta",pb.beta,"Lognormal dispersion"],["Strategy multiplier",pb.strategy,"Illustrative sensitivity factor"],["Median IO",pb.med.IO,"User-entered median ratio"],["Median LS",pb.med.LS,"User-entered median ratio"],["Median CP",pb.med.CP,"User-entered median ratio"]
 ],[40,28,88]);
 const fragRows=[];for(let i=0;i<=100;i++){const ratio=.05+i*.035,row=[ratio];["IO","LS","CP"].forEach(k=>row.push(normPB(Math.log(ratio/(pb.med[k]*pb.strategy))/pb.beta)));fragRows.push(row)}
 addTable("Fragility Curve Data",["Demand / adjusted capacity","P(IO exceedance)","P(LS exceedance)","P(CP exceedance)"],fragRows,[30,24,24,24]);
 const stageRows=[
  ["01 · System boundary","Study metadata, spatial/functional scale, objective, time horizon, population and asset value.","Defines the system-of-interest and the decision context.",study+" · "+location],
  ["02 · Hazard scenarios","Normalized intensity, annual exceedance probability, compound trigger and climate trend.","Pressure proxy = adjusted intensity × square-root(adjusted AEP) × compound multiplier.", "Aggregate hazard pressure = "+fmt(b.hRisk,4)],
  ["03 · Subsystem risk","Exposure, vulnerability, adaptive capacity, criticality and normalized value shares.","Direct risk = hazard pressure × exposure × vulnerability × (1 − adaptive capacity) × (0.55 + 0.45 × criticality).","Maximum direct risk = "+fmt(Math.max(...b.direct)*100,2)+"%"],
  ["04 · Network dependencies","Signed directed receiver-by-driver matrix and iterative propagation.","Risk(t+1) = clip[direct risk + 0.42 × Σ(link × upstream risk), 0, 1]; maximum 40 iterations with convergence tolerance 10⁻⁶.","Propagation steps = "+b.propagationTrace.length],
  ["05 · Feedback loops","Reinforcing and balancing causal-loop strengths.","Feedback multiplier = clip[1 + 0.22 × reinforcing − 0.18 × balancing, 0.7, 1.4].","Multiplier = "+fmt(b.loopFactor,3)],
  ["06 · Time dynamics","Planning horizon, hazard trends, subsystem growth, recovery, adaptation and uncertainty sensitivity.","Annual deterministic trajectory; uncertainty envelope = central risk × (1 ± entered uncertainty).","Final central risk = "+fmt(b.trajectory.at(-1)?.risk||0,2)+"%"],
  ["07 · Intervention portfolio","Portfolio type, global effectiveness, subsystem targeting, investment, O&M, delay and discount rate.","Portfolio residual risk is recalculated with targeted direct-risk reductions and reduced positive dependency links; BCR and NPV use a simplified avoided-loss proxy.","Avoided risk = "+fmt(latest.avoided,2)+" index points; BCR = "+fmt(latest.bcr,2)],
  ["08 · Site & structural screen","Vs30, PGA, PGV, groundwater, slope, bearing, settlement, site spectrum, height, structural type and drift thresholds.","Simplified elastic spectrum, Sd = Sa·g·T²/(4π²), drift proxy = Sd/H.",""+s.status],
  ["09 · PB-MH performance","Hazard event rates, demand/capacity ratios, sequence multipliers, IO/LS/CP medians, beta, strategy and cost inputs.","Lognormal fragility P(DS≥LS|D)=Φ[ln(D/θLS)/β]; aggregate annual rate = Σ λᵢPᵢ; annual probability = 1−exp(−rate).",""+(pb.rates.LS<=pb.target?"LS rate target met under entered assumptions":"LS rate target exceeded under entered assumptions")]
 ];
 addTable("Stage Method & Results",["Stage","Required inputs / variables","Calculation method / equation","Calculated outcome"],stageRows,[34,76,94,64]);
 const formulaRows=[
  ["Hazard adjustment","I_adj = I × (1 + trend × year × climate scenario); AEP_adj = AEP × (1 + trend × year × climate scenario).","Year-specific hazard inputs; AEP bounded in model."],
  ["Hazard pressure","H = I_adj × sqrt(AEP_adj) × (1 + compound factor × compound trigger).","Normalized screening pressure, not physical hazard intensity."],
  ["Direct subsystem risk","Rᵢ = H × Eᵢ × Vᵢ × (1 − Aᵢ) × (0.55 + 0.45Cᵢ).","Clipped to [0,1]. Shares are normalized before aggregation."],
  ["Network propagation","Rᵢ(k+1) = clip[Rᵢ,direct + 0.42 Σⱼ WᵢⱼRⱼ(k),0,1].","40 iterations maximum; stop when max absolute change < 10⁻⁶. Network increment = weighted propagated risk − weighted direct risk."],
  ["Feedback adjustment","F = clip[1 + 0.22ΣR − 0.18ΣB,0.7,1.4].","User-defined loop strengths; sensitivity approximation."],
  ["Systemic index","S = Σᵢ Rᵢ,propagated × shareᵢ × criticalityᵢ × F.","Normalized systemic score; multiplied by 100 for display."],
  ["Resilience capacity","RC = 100 × Σᵢ adaptive_capacityᵢ × shareᵢ.","Weighted adaptive capacity proxy."],
  ["Time evolution","Annual demand state = clip[R_state × (H_t/H_0) × (1 + weighted growth) × (1 + 0.004 × reinforcing strength),0,1.5]. Next state = clip[annual demand state × (1 − 0.08 × recovery − 0.20 × adaptation + 0.002 × reinforcing strength),0,1.5].","Deterministic annual scenario path with a separate ±% sensitivity envelope."],
  ["Sensitivity band","R_low/high = clip[R_central × (1 ∓ uncertainty),0,1.5].","Deterministic ±% sensitivity envelope, not statistical confidence bounds."],
  ["Portfolio risk","Targeted reduction by subsystem; positive dependency links reduced by effectiveness × 0.18.","Illustrative effectiveness assumptions; validate intervention performance."],
  ["Economic indicators","Avoided-loss proxy = avoided risk points / 100 × baseline asset value; BCR = PV benefits / PV costs; NPV = PV benefits − PV costs.","Simplified risk-index monetization; not a full catastrophe loss model."],
  ["Site spectrum","Piecewise elastic spectrum from PGA, site amplification, importance and corner periods.","Simplified screening spectrum; not code-compliant spectrum verification."],
  ["Spectral displacement","Sd = Sa × 9.80665 × T² / (4π²); drift proxy = Sd / building height × 100.","Global drift proxy only; no modal analysis or nonlinear response."],
  ["PB-MH fragility","P(DS≥LS|D) = Φ[ln(D/θLS)/β].","Lognormal exceedance using user-entered medians and dispersion."],
  ["Annual exceedance","ν_LS = Σᵢ λᵢPᵢ(LS); P_annual = 1 − exp(−ν_LS).","Independent Poisson occurrence assumption; not a joint cascading-hazard probability."]
 ];
 addTable("Equations & Audit Trail",["Calculation stage","Equation / algorithm","Implementation and interpretation"],formulaRows,[32,100,92]);
 const assumptions=[
  ["Systemic model","Deterministic normalized screening model; dependency propagation is bounded and iterative."],
  ["Hazard inputs","Normalized intensities and AEP inputs require site-specific calibration; not physical units."],
  ["Annual rates","PB-MH rates are user-entered; Poisson aggregation assumes independent event occurrence."],
  ["Fragility","Lognormal medians and beta are user-defined; not typology-calibrated fragility functions."],
  ["Strategy factor","Selected strategy multiplier is an illustrative sensitivity factor, not verified retrofit effectiveness."],
  ["Cascading hazards","Sequence multipliers are user assumptions, not a joint probability or cascading event-tree model."],
  ["Structural analysis","Spectrum and global drift are simplified screening proxies; no nonlinear pushover, IDA or response-history analysis."],
  ["Geotechnical","No liquefaction triggering, bearing-capacity design, settlement analysis or soil-structure interaction solver."],
  ["Uncertainty","Only a deterministic ±% sensitivity band is calculated; no Monte Carlo sampling or probability distribution is implemented."],
  ["Decision use","Do not use as construction design, life-safety certification or code-compliance evidence."],
  ["Validation","Calibrate against local hazard data, structural typologies, test evidence, applicable codes and independent review."]
 ];
 addTable("Assumptions & Limitations",["Topic","Qualification"],assumptions,[30,112]);
 const diagRows=[
  ["Dependency matrix row sum maximum",Math.max(...b.dep.map(r=>r.reduce((a,x)=>a+Math.abs(x),0))),"Suggested contraction check < 1"],
  ["Negative protective links",b.dep.flat().filter(x=>x<0).length,"Count of negative coefficients"],
  ["Network propagation iterations",b.propagationTrace.length-1,"Maximum 40; convergence may occur earlier"],
  ["Normalized subsystem share sum",d.subs.reduce((a,x)=>a+x.share,0),"Should equal 1 after normalization"],
  ["Hazard scenarios",d.hazards.length,"User-entered scenarios"],
  ["Subsystem count",d.subs.length,"Expected five in this implementation"],
  ["PB-MH hazard scenarios",pb.hazards.length,"User-entered engineering demand scenarios"],
  ["Site flags",s.siteFlags.join("; ")||"None","Screening triggers requiring review"],
  ["Overall model warnings",$("#modelWarnings").textContent,"Review before interpretation"]
 ];
 addTable("Model Diagnostics",["Diagnostic","Value","Interpretation"],diagRows,[42,50,100]);

 const charts=wb.addWorksheet("Charts & Flowcharts");
 charts.getColumn(1).width=24;charts.getColumn(10).width=24;charts.getRow(1).height=30;
 charts.getCell("A1").value="M.A.S.A. · CHARTS, SCHEMATICS & WORKFLOW FLOWCHARTS";
 charts.getCell("A1").font={bold:true,size:16,color:{argb:white}};
 charts.getCell("A1").fill={type:"pattern",pattern:"solid",fgColor:{argb:navy}};
 const chartIds=[
  ["Systemic causal architecture","systemmap"],["System risk / portfolio chart","subChart"],["System risk trajectory and sensitivity envelope","timeChart"],
  ["Hazard pressure by scenario","hazardStageChart"],["Direct subsystem risk","subsystemStageChart"],["Dependency network propagation","dependencyStageChart"],
  ["Feedback loop strengths","feedbackStageChart"],["Annual system dynamics","dynamicsStageChart"],["Intervention avoided-risk contribution","interventionStageChart"],
  ["Site response spectrum","spectrumChart"],["Structural drift capacity proxy","capacityChart"],["Site-stage spectrum output","siteStageChart"],["PB-MH annual LS exceedance by hazard","pbHazardChart"],["PB-MH stage hazard contribution output","pbmhStageChart"],
  ["PB-MH lognormal fragility curves","pbFragilityChart"],["Boundary stage flowchart","boundaryFlowchart"],["Hazard analysis flowchart","hazardFlowchart"],
  ["Subsystem analysis flowchart","subsystemFlowchart"],["Dependency propagation flowchart","dependencyFlowchart"],["Feedback analysis flowchart","feedbackFlowchart"],
  ["Time dynamics flowchart","dynamicsFlowchart"],["Intervention analysis flowchart","interventionFlowchart"],["Site & structural flowchart","siteFlowchart"],
  ["PB-MH performance design flowchart","pbmhFlowchart"]
 ];
 let imageRow=2;
 for(let i=0;i<chartIds.length;i++){
  const [caption,id]=chartIds[i];let base64=null;
  if(id==="systemmap"){
   const svg=$("#systemArchitecture svg");if(svg){
    const xml=new XMLSerializer().serializeToString(svg.cloneNode(true));
    const blob=new Blob([xml],{type:"image/svg+xml;charset=utf-8"}),url=URL.createObjectURL(blob);
    try{base64=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{const cv=document.createElement("canvas");cv.width=1000;cv.height=410;cv.getContext("2d").drawImage(im,0,0,1000,410);resolve(cv.toDataURL("image/png").split(",")[1]);};im.onerror=reject;im.src=url;});}finally{URL.revokeObjectURL(url);}
   }
  }else{
   const cv=$("#"+id);if(cv&&cv.width>0&&cv.height>0)base64=cv.toDataURL("image/png").split(",")[1];
  }
  const col=i%2===0?0:9,row=imageRow;
  charts.mergeCells(row,col+1,row,col+8);charts.getCell(row,col+1).value=caption;charts.getCell(row,col+1).font={bold:true,color:{argb:teal},size:10};charts.getCell(row,col+1).alignment={wrapText:true};
  if(base64){const imageId=wb.addImage({base64,extension:"png"});charts.addImage(imageId,{tl:{col,row:row+1},br:{col:col+8,row:row+16}});}
  else charts.getCell(row+1,col+1).value="Chart snapshot unavailable in this browser session.";
  imageRow+=17;
 }
 charts.views=[{state:"normal"}];

 const summary=wb.addWorksheet("Report Guide");
 summary.addRows([
  ["REPORT STRUCTURE & USER GUIDE"],
  ["1 · Executive Summary","Key systemic and performance-based multi-hazard indicators."],
  ["2 · User Input Register","All static and table-based values entered in the web interface, with input ID, workflow stage and range metadata."],
  ["3 · Hazard / subsystem / dependency sheets","Scenario inputs, pressure contributions, subsystem risk calculations and the full signed dependency matrix."],
  ["4 · Network Iterations","Every retained iteration of the risk propagation vector and maximum convergence change."],
  ["5 · Feedback / time dynamics / interventions","Loop strengths, central trajectory, deterministic sensitivity envelope and portfolio economics."],
  ["6 · Site & structural analysis","Site parameters, screening outputs and 81-point response-spectrum data."],
  ["7 · PB-MH design","Hazard-specific fragility results, annual exceedance rates, summary and 101-point fragility-curve data."],
  ["8 · Stage Method & Results","Nine-stage methodology, required inputs, equations and calculated stage outcomes."],
  ["9 · Equations & Audit Trail","Equations and implementation notes for each computational block."],
  ["10 · Charts & Flowcharts","Embedded chart snapshots, causal system schematic and stage-by-stage process flowcharts."],
  ["11 · Assumptions & Limitations","Scientific scope, assumptions and conditions requiring calibration / validation."],
  ["Workbook generation","This workbook is generated from the current browser input state and the latest successful calculation run."],
  ["Reproducibility","Keep this workbook with source data, calibration records, model version and independent review notes."]
 ]);
 summary.getColumn(1).width=38;summary.getColumn(2).width=115;summary.getRow(1).height=30;summary.getRow(1).font={bold:true,size:15,color:{argb:white}};summary.getRow(1).fill={type:"pattern",pattern:"solid",fgColor:{argb:navy}};
 summary.eachRow((r,i)=>{if(i>1){r.alignment={vertical:"center",wrapText:true};r.height=30;if(i%2===0)r.eachCell(c=>c.fill={type:"pattern",pattern:"solid",fgColor:{argb:pale}})}});
 wb.worksheets.forEach(ws=>{ws.eachRow(row=>row.eachCell(cell=>{if(cell.value!==null&&cell.value!==undefined)cell.alignment={...(cell.alignment||{}),vertical:"center",wrapText:true}}));});
 const buffer=await wb.xlsx.writeBuffer();
 const blob=new Blob([buffer],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
 const url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;
 const safe=(study||"MASA").replace(/[^a-z0-9-_]+/gi,"_").slice(0,48);
 a.download="MASA_RiskChanges_Full_Assessment_"+safe+"_"+new Date().toISOString().slice(0,10)+".xlsx";
 a.click();
 setTimeout(()=>URL.revokeObjectURL(url),2000);
}

function exportCSV(){if(!latest)run();let rows=[["Subsystem","Share","Exposure","Vulnerability","Criticality","Adaptive capacity","Direct risk","Propagated risk","Intervention residual","Leverage score"],...latest.base.d.subs.map((s,i)=>[s.name,s.share,s.exposure,s.vulnerability,s.criticality,s.capacity,latest.base.direct[i],latest.base.propagated[i],latest.alt.propagated[i],latest.sorted.find(x=>x.name===s.name).score]),[],["Metric","Value"],["Systemic risk index",latest.base.systemic*100],["Network propagated risk", (latest.base.systemic-latest.base.rawIndex)*100],["Resilience capacity",latest.base.resilience],["Risk reduction points",latest.avoided],["BCR",latest.bcr],["NPV million USD",latest.npv]];
let blob=new Blob([rows.map(r=>r.map(x=>'"'+String(x??"").replaceAll('"','""')+'"').join(",")).join("\n")],{type:"text/csv;charset=utf-8"}),u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download="masa-systemic-multihazard-assessment.csv";a.click();URL.revokeObjectURL(u)}

const stageOrder=["boundary","hazards","subsystems","dependencies","feedback","dynamics","interventions","site","pbmh"];
const stageNames=["System boundary & objectives","Multi-hazard scenarios","Subsystem exposure & vulnerability","Interdependency network","Feedback loop analysis","Time dynamics & sensitivity","Intervention portfolio & economics","Site & structural screening","Performance-based multi-hazard design"];
const completedStages=new Set();
function activeStageIndex(){const active=$(".pane.active");return active?stageOrder.indexOf(active.id.replace("pane-","")):0}
function stageLabel(el){
 const label=el.closest("label");if(label){const clone=label.cloneNode(true);clone.querySelectorAll("input,select,textarea").forEach(x=>x.remove());return clone.textContent.trim().replace(/\s+/g," ")||el.id||el.className}
 const row=el.closest("tr");if(row){const table=row.closest("table"),idx=[...el.closest("td").parentElement.children].indexOf(el.closest("td"));const head=table?.tHead?.rows?.[0]?.cells?.[idx]?.textContent?.trim();return [row.cells[0]?.textContent?.trim(),head].filter(Boolean).join(" — ")||el.id||el.className}
 return el.id||el.name||el.className||"Unnamed input";
}
function stageIssues(key){
 const pane=$("#pane-"+key),issues=[];
 if(!pane)return ["Stage panel is missing."];
 if(!pane.querySelector(".stage-review-confirm")?.checked)issues.push("Confirm that you reviewed this stage and replaced or explicitly accepted its illustrative values.");
 const controls=[...pane.querySelectorAll("input,select,textarea")].filter(el=>!["button","submit","reset","hidden"].includes(el.type)&&!el.disabled&&!el.classList.contains("stage-review-confirm"));
 controls.forEach(el=>{
  const name=stageLabel(el);
  if(el.value===null||String(el.value).trim()==="")issues.push(name+" is missing.");
  else if(el.type==="number"&&!el.validity.valid)issues.push(name+" is outside its permitted range or invalid.");
  else if(el.tagName==="SELECT"&&el.selectedIndex<0)issues.push(name+" has no selection.");
 });
 if(key==="boundary"){
  ["sysName","studyLocation","analystName","dataReference"].forEach(id=>{const el=$("#"+id);if(el&&!el.value.trim()&&!issues.some(x=>x.startsWith(stageLabel(el))))issues.push(stageLabel(el)+" is required.");});
  if(num("horizon")<1||num("horizon")>100)issues.push("Planning horizon must be between 1 and 100 years.");
 }
 if(key==="hazards"&&pane.querySelectorAll("#hazardTable tbody tr").length<1)issues.push("Add at least one hazard scenario.");
 if(key==="subsystems"){
  const rows=pane.querySelectorAll("#subTable tbody tr");
  if(rows.length!==5)issues.push("Exactly five defined subsystems are required by this model.");
  if([...rows].reduce((s,row)=>s+(Number(row.querySelector(".sv")?.value)||0),0)<=0)issues.push("Subsystem value shares must sum to a positive value.");
 }
 if(key==="dependencies"){
  const matrix=pane.querySelectorAll("#depTable tbody tr");
  if(matrix.length!==5)issues.push("The dependency matrix must contain five receiver rows.");
  matrix.forEach((row,i)=>{const cells=[...row.cells].slice(1);if(cells.length!==5)issues.push("Dependency row "+(i+1)+" must contain five driver values.");});
 }
 if(key==="pbmh"){
  if(pane.querySelectorAll("#pbHazardTable tbody tr").length<1)issues.push("At least one PB-MH engineering demand scenario is required.");
  const io=num("pbIO"),ls=num("pbLS"),cp=num("pbCP");
  if(!(io>0&&ls>io&&cp>ls))issues.push("Fragility medians must satisfy 0 < IO < LS < CP.");
  if(num("pbLife")<1||num("pbLife")>100)issues.push("PB-MH analysis life must be between 1 and 100 years.");
 }
 return [...new Set(issues)];
}
function showStageMessage(key,issues,success=false){
 const pane=$("#pane-"+key);let box=pane.querySelector(".stage-input-check");
 if(!box){box=document.createElement("section");box.className="stage-input-check";box.style.cssText="margin:18px 0;padding:16px;border:1px solid #36566a;border-radius:12px;background:#102334;color:#dceaf2";pane.appendChild(box);}
 if(success){box.innerHTML='<strong style="color:#77d6b1">STAGE INPUTS COMPLETE</strong><p>All required inputs in this stage are present and valid. Continue to the next stage.</p>';}
 else{box.innerHTML='<strong style="color:#f0b879">INPUTS REQUIRED — '+issues.length+' issue(s)</strong><p>Complete or correct the following before proceeding:</p><ul style="margin:8px 0 0;padding-left:22px">'+issues.map(x=>'<li>'+x.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))+'</li>').join("")+'</ul>';}
}
function switchStage(key){
 $(".tab").forEach(x=>x.classList.toggle("active",x.dataset.pane===key));
 $(".pane").forEach(x=>x.classList.toggle("active",x.id==="pane-"+key));
 $("#pane-"+key)?.scrollIntoView({behavior:"smooth",block:"start"});
}
function syncStageProgress(){
 const done=stageOrder.filter(k=>completedStages.has(k)).length;
 $("#stageProgressText").textContent=done+" / 9 stages validated";
 $("#stageProgressFill").style.width=(done/9*100)+"%";
 $("#runSystem").disabled=done!==9||!$("#confirmInputs").checked;
 $("#runSystem").title=done!==9?"Validate all nine input stages first.":!$("#confirmInputs").checked?"Confirm the final project-wide input review.":"All inputs are ready to run.";
 stageOrder.forEach((k,i)=>{const tab=$('.tab[data-pane="'+k+'"]');if(tab){tab.dataset.validated=completedStages.has(k)?"true":"false";tab.classList.toggle("stage-done",completedStages.has(k));}const next=$("#pane-"+k+" .stage-next");if(next)next.disabled=!completedStages.has(k)||i===8;});
}
function validateAndAdvance(key){
 const issues=stageIssues(key);
 if(issues.length){completedStages.delete(key);showStageMessage(key,issues);syncStageProgress();return;}
 completedStages.add(key);showStageMessage(key,[],true);syncStageProgress();
 const idx=stageOrder.indexOf(key);
 if(idx<stageOrder.length-1){switchStage(stageOrder[idx+1]);}
 else{$("#inputReviewStatus").textContent="ALL NINE INPUT STAGES VALIDATED · FINAL REVIEW REQUIRED";$("#confirmInputs").scrollIntoView({behavior:"smooth",block:"center"});}
}
function invalidateStageProgress(event){
 const pane=event.target.closest(".pane");if(!pane)return;
 if(event.target.classList.contains("stage-review-confirm")){syncStageProgress();return;}
 const key=pane.id.replace("pane-",""),idx=stageOrder.indexOf(key);if(idx<0)return;
 stageOrder.slice(idx).forEach(k=>{completedStages.delete(k);const box=$("#pane-"+k+" .stage-input-check");if(box)box.remove();const review=$("#pane-"+k+" .stage-review-confirm");if(review)review.checked=false;});
 $("#inputReviewStatus").textContent="INPUT CHANGED · REVALIDATE THIS STAGE AND ALL FOLLOWING STAGES";
 syncStageProgress();
}
const progress=document.createElement("section");progress.id="stageProgress";progress.style.cssText="margin:18px 0 22px;padding:16px 18px;border:1px solid #36566a;border-radius:12px;background:#102334;color:#dceaf2";
progress.innerHTML='<div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><strong>SEQUENTIAL INPUT VALIDATION</strong><span id="stageProgressText">0 / 9 stages validated</span></div><div style="height:7px;background:#243b4c;border-radius:8px;margin:12px 0;overflow:hidden"><div id="stageProgressFill" style="height:100%;width:0;background:#77d6b1;transition:width .2s"></div></div><p style="margin:0;color:#a9bfce">Complete each stage in order. Missing, blank or invalid values are listed in that stage; later stages remain locked until the current stage passes validation.</p>';
$("#inputs .heading").after(progress);
stageOrder.forEach((key,i)=>{
 const pane=$("#pane-"+key);if(!pane)return;
 const actions=document.createElement("div");actions.className="stage-step-actions";
 const review=document.createElement("label");review.className="stage-review-label";const reviewBox=document.createElement("input");reviewBox.type="checkbox";reviewBox.className="stage-review-confirm";review.appendChild(reviewBox);review.appendChild(document.createTextNode("I reviewed this stage and replaced or explicitly accepted its illustrative values."));actions.appendChild(review);
 const nav=document.createElement("div");nav.className="stage-step-nav";
 const prev=document.createElement("button");prev.type="button";prev.textContent="← PREVIOUS";prev.disabled=i===0;prev.addEventListener("click",()=>switchStage(stageOrder[Math.max(0,i-1)]));nav.appendChild(prev);
 const check=document.createElement("button");check.type="button";check.className="primary";check.textContent=i===8?"CHECK FINAL STAGE":"CHECK INPUTS & CONTINUE →";check.addEventListener("click",()=>validateAndAdvance(key));nav.appendChild(check);
 const next=document.createElement("button");next.type="button";next.textContent="NEXT →";next.disabled=true;next.className="stage-next";next.addEventListener("click",()=>{if(completedStages.has(key)&&i<8)switchStage(stageOrder[i+1]);else showStageMessage(key,["Validate this stage before moving forward."]);});nav.appendChild(next);
 actions.appendChild(nav);pane.prepend(actions);
});
$(".tab").forEach(b=>b.addEventListener("click",()=>{
 const target=stageOrder.indexOf(b.dataset.pane),firstIncomplete=stageOrder.findIndex(k=>!completedStages.has(k));
 if(firstIncomplete>=0&&target>firstIncomplete){const key=stageOrder[firstIncomplete];showStageMessage(key,["Complete this stage before opening a later stage."]);switchStage(key);return;}
 switchStage(b.dataset.pane);
}));
$(".pane input,.pane select,.pane textarea").forEach(el=>{el.addEventListener("input",invalidateStageProgress);el.addEventListener("change",invalidateStageProgress)});
syncStageProgress();

$("#runSystem").addEventListener("click",()=>{try{if(completedStages.size!==9)throw new Error("Complete all nine input stages in sequence before running the model.");if(!$("#confirmInputs").checked)throw new Error("Confirm the project-wide input review before running the model.");run();$("#inputReviewStatus").textContent="INPUTS VALIDATED · FULL WORKFLOW COMPLETE";$("#inputReviewStatus").classList.remove("invalid");$("#results").scrollIntoView({behavior:"smooth"})}catch(e){alert(e.message);$("#inputReviewStatus").textContent="INPUT VALIDATION REQUIRED";$("#inputReviewStatus").classList.add("invalid")}});
$("#loadDemo").addEventListener("click",()=>location.reload());$("#reset").addEventListener("click",()=>location.reload());$("#exportSystem").addEventListener("click",exportCSV);$("#exportExcel").addEventListener("click",()=>exportExcel().catch(e=>alert("Excel export failed: "+e.message)));$("#exportExcelBottom").addEventListener("click",()=>exportExcel().catch(e=>alert("Excel export failed: "+e.message)));
$("input,select,textarea").filter(el=>el.id!=="confirmInputs").forEach(el=>{el.addEventListener("input",invalidateResults);el.addEventListener("change",invalidateResults)});$("#confirmInputs").addEventListener("change",()=>{syncStageProgress();if($("#confirmInputs").checked){$("#inputReviewStatus").textContent="INPUTS REVIEWED · READY TO VALIDATE";$("#inputReviewStatus").classList.remove("invalid");$(".stage-status").forEach(x=>x.classList.remove("invalid"))}else{$("#inputReviewStatus").textContent="INPUT REVIEW REQUIRED";}});function invalidateResults(){latest=null;$("#confirmInputs").checked=false;$("#inputReviewStatus").textContent="INPUTS CHANGED · REVIEW AND RERUN";$("#inputReviewStatus").classList.add("invalid");$(".stage-status").forEach(x=>{x.textContent="STALE · RERUN REQUIRED";x.classList.add("invalid")});$("#modelWarnings").textContent="Inputs have changed. Previous outputs are stale; validate the updated inputs and rerun all stages before interpretation or Excel export.";$("#sysRisk").textContent="—";$("#propRisk").textContent="—";$("#resilience").textContent="—";$("#yearsLabel").textContent="—";}window.addEventListener("resize",()=>{if(latest){try{run()}catch(e){latest=null}}});$("#inputReviewStatus").textContent="AWAITING INPUT REVIEW";
})();