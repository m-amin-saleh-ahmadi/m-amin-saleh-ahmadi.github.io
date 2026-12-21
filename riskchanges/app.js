(()=>{"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],num=id=>Number($("#"+id).value)||0,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,Number(x)||0)),fmt=(x,d=2)=>Number(x).toLocaleString("en-US",{maximumFractionDigits:d,minimumFractionDigits:d});
const names=["Built environment","Lifeline infrastructure","Population & livelihoods","Ecosystems & natural buffers","Governance & emergency response"];
let latest=null;
function read(){let hazards=$$("#hazardTable tbody tr").map(r=>({name:r.dataset.h,intensity:clamp(r.querySelector(".hi").value),aep:clamp(r.querySelector(".hp").value,.001,1),compound:clamp(r.querySelector(".hc").value),trend:Number(r.querySelector(".ht").value)||0}));
let subs=$$("#subTable tbody tr").map(r=>({name:r.dataset.s,share:Math.max(0,Number(r.querySelector(".sv").value)||0),exposure:clamp(r.querySelector(".se").value),vulnerability:clamp(r.querySelector(".su").value),criticality:clamp(r.querySelector(".sc").value),capacity:clamp(r.querySelector(".sa").value),growth:Number(r.querySelector(".sg").value)||0}));
let dep=$$("#depTable tbody tr").map(r=>[...r.querySelectorAll("input")].map(x=>Math.max(-1,Math.min(1,Number(x.value)||0))));
let loops=$$("#loopTable tbody tr").map(r=>({type:r.children[2].textContent.trim(),strength:clamp(r.querySelector(".ls").value)}));
return {hazards,subs,dep,loops}}
function hazardPressure(data,year=0){let scenario=num("climateScenario"),compound=num("compound"),sum=0;let detail=data.hazards.map(h=>{let I=clamp(h.intensity*(1+h.trend*year*scenario)),p=clamp(h.aep*(1+h.trend*year*scenario),.0001,1);let pressure=I*Math.sqrt(p)*Math.pow(1+compound*h.compound,1);sum+=pressure;return {...h,I,p,pressure}});return {total:clamp(sum/Math.max(1,Math.sqrt(data.hazards.length)),0,1.5),detail}}
function propagate(direct,dep){let r=direct.slice();for(let k=0;k<40;k++){let next=direct.map((v,i)=>{let inflow=dep[i].reduce((s,w,j)=>s+w*r[j],0);return clamp(v+inflow*.42,0,1)});let delta=Math.max(...next.map((x,i)=>Math.abs(x-r[i])));r=next;if(delta<1e-6)break}return r}
function portfolioTarget(subs){let e=num("effectiveness"),p=$("#portfolio").value;return subs.map((s,i)=>{let t=0;if(p==="integrated")t=[.55,.65,.5,.65,.7][i];if(p==="infrastructure")t=[.25,1,.2,.1,.25][i];if(p==="ecosystem")t=[.15,.2,.2,1,.3][i];if(p==="preparedness")t=[.25,.4,.7,.25,1][i];if(p==="landuse")t=[.75,.35,.55,.65,.25][i];return e*t})}
function simulate(intervention=false){let d=read(),shareSum=d.subs.reduce((s,x)=>s+x.share,0)||100;d.subs.forEach(x=>x.share/=shareSum);
let baseHaz=hazardPressure(d,0),hRisk=baseHaz.total,targets=portfolioTarget(d.subs),dep=d.dep.map(x=>x.slice());
let direct=d.subs.map((s,i)=>clamp(hRisk*s.exposure*s.vulnerability*(1-s.capacity)*(.55+.45*s.criticality)));
let reduction=intervention?targets:[0,0,0,0,0];
let reducedDirect=direct.map((v,i)=>v*(1-reduction[i]));
if(intervention){for(let i=0;i<dep.length;i++)for(let j=0;j<dep[i].length;j++)if(dep[i][j]>0)dep[i][j]*=(1-num("effectiveness")*.18)}
let propagated=propagate(reducedDirect,dep);
let loopsR=d.loops.filter(x=>x.type.toLowerCase().includes("reinforcing")).reduce((s,x)=>s+x.strength,0),loopsB=d.loops.filter(x=>x.type.toLowerCase().includes("balancing")).reduce((s,x)=>s+x.strength,0);
let loopFactor=clamp(1+loopsR*.22-loopsB*.18,.7,1.4);
let systemic=propagated.reduce((s,x,i)=>s+x*d.subs[i].share*d.subs[i].criticality,0)*loopFactor;
let resilience=d.subs.reduce((s,x)=>s+x.capacity*x.share,0)*100;
let years=Math.max(1,Math.min(100,num("horizon")||30)),recovery=num("recoveryRate"),adapt=num("adaptRate"),trajectory=[],risk=systemic;
for(let y=0;y<=years;y++){let hp=hazardPressure(d,y),growth=d.subs.reduce((s,x)=>s+x.growth*x.share,0),yrRisk=clamp(risk*(hp.total/Math.max(.0001,hRisk))*(1+growth)*(1+loopsR*.004),0,1.5);trajectory.push({year:num("startYear")+y,risk:yrRisk*100});risk=clamp(yrRisk*(1-recovery*.08-adapt*.2+loopsR*.002),0,1.5)}
let raw=propagate(direct,d.dep),rawIndex=raw.reduce((s,x,i)=>s+x*d.subs[i].share*d.subs[i].criticality,0)*loopFactor;
return {d,direct,propagated,raw,systemic,rawIndex,resilience,trajectory,baseHaz,hRisk,targets,loopsR,loopsB,loopFactor,dep}}
function canvasBar(id,items,max){let c=$("#"+id),ctx=c.getContext("2d"),w=c.clientWidth||550,h=c.height;c.width=w*devicePixelRatio;c.height=h*devicePixelRatio;ctx.scale(devicePixelRatio,devicePixelRatio);ctx.clearRect(0,0,w,h);let p={l:165,r:35,t:20,b:20},pw=w-p.l-p.r,ph=h-p.t-p.b;ctx.font="10px system-ui";items.forEach((v,i)=>{let y=p.t+i*ph/items.length,bar=Math.max(0,v.value)/(max||1)*pw;ctx.fillStyle="#91a8b8";ctx.textAlign="right";ctx.fillText(v.label,p.l-10,y+13);ctx.fillStyle=["#63c4d1","#76d1b3","#e4bd79","#9c9de0","#d18fae"][i%5];ctx.fillRect(p.l,y+2,bar,13);ctx.textAlign="left";ctx.fillStyle="#dce8ee";ctx.fillText(fmt(v.value,1),p.l+bar+6,y+13)})}
function canvasLine(id,points){let c=$("#"+id),ctx=c.getContext("2d"),w=c.clientWidth||550,h=c.height;c.width=w*devicePixelRatio;c.height=h*devicePixelRatio;ctx.scale(devicePixelRatio,devicePixelRatio);ctx.clearRect(0,0,w,h);let p={l:48,r:14,t:18,b:32},pw=w-p.l-p.r,ph=h-p.t-p.b,max=Math.max(10,...points.map(x=>x.risk));ctx.strokeStyle="#2a4357";ctx.fillStyle="#91a8b8";ctx.font="9px ui-monospace";for(let i=0;i<=4;i++){let y=p.t+i*ph/4;ctx.beginPath();ctx.moveTo(p.l,y);ctx.lineTo(w-p.r,y);ctx.stroke();ctx.fillText(fmt(max*(1-i/4),0),3,y+3)}ctx.beginPath();points.forEach((q,i)=>{let x=p.l+i/Math.max(1,points.length-1)*pw,y=p.t+ph-q.risk/max*ph;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.strokeStyle="#70d1c9";ctx.lineWidth=2;ctx.stroke();ctx.fillStyle="#a9bfcc";ctx.fillText("Year →",p.l,h-8)}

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

function run(){let base=simulate(false),alt=simulate(true),subs=base.d.subs,unc=num("uncertainty")/100,avoided=Math.max(0,base.systemic-alt.systemic)*100,site=siteAssessment(),pb=performanceMultiHazard();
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
 if(!latest)run();
 if(!window.ExcelJS){alert("Excel export library is not available. Check your connection and reload the page.");return}
 const wb=new ExcelJS.Workbook();wb.creator="M.A.S.A. Engineering Intelligence";wb.subject="Systemic multi-hazard and performance-based structural screening";wb.title="M.A.S.A. Multi-Hazard Engineering Assessment";wb.created=new Date();
 const navy="102438",cyan="66C7D2",pale="E8F4F6",white="FFFFFF",gold="E6BC75";
 function styleSheet(ws,widths){ws.views=[{state:"frozen",ySplit:1}];ws.getRow(1).height=25;ws.getRow(1).font={bold:true,color:{argb:white},size:10};ws.getRow(1).fill={type:"pattern",pattern:"solid",fgColor:{argb:navy}};ws.getRow(1).alignment={vertical:"middle",wrapText:true};widths.forEach((w,i)=>ws.getColumn(i+1).width=w);ws.eachRow((row,n)=>{if(n>1){row.alignment={vertical:"center",wrapText:true};if(n%2===0)row.eachCell(c=>c.fill={type:"pattern",pattern:"solid",fgColor:{argb:"F1F6F8"}})}})}
 function addTable(name,headers,rows,widths){const ws=wb.addWorksheet(name);ws.addRow(headers);rows.forEach(r=>ws.addRow(r));styleSheet(ws,widths||headers.map(()=>20));ws.autoFilter={from:{row:1,column:1},to:{row:Math.max(1,rows.length+1),column:headers.length}};return ws}
 const b=latest.base,pb=latest.pb,s=latest.site;
 const inputs=$("input,select").filter(x=>x.id||x.className).map(x=>[x.id||x.name||x.className,x.closest("label")?.childNodes?.[0]?.textContent?.trim()||x.id||x.className,x.value]);
 addTable("Input Register",["Input ID / Class","Parameter","Entered value"],inputs,[32,46,24]);
 addTable("Hazard Scenarios",["Hazard","Intensity (0-1)","AEP","Compound trigger","Climate trend / yr"],b.d.hazards.map(x=>[x.name,x.intensity,x.aep,x.compound,x.trend]),[28,20,16,22,22]);
 addTable("Subsystem Inputs",["Subsystem","Value share","Exposure","Vulnerability","Criticality","Adaptive capacity","Growth / yr"],b.d.subs.map(x=>[x.name,x.share,x.exposure,x.vulnerability,x.criticality,x.capacity,x.growth]),[34,18,16,18,16,20,16]);
 addTable("Dependency Matrix",["Receiver / driver",...["Built environment","Lifeline infrastructure","Population & livelihoods","Ecosystems & natural buffers","Governance & emergency response"]],b.d.dep.map((r,i)=>[b.d.subs[i].name,...r]),[34,20,20,24,24,30]);
 addTable("System Results",["Subsystem","Direct risk (0-1)","Propagated risk (0-1)","Residual risk (0-1)","Criticality","Leverage score"],b.d.subs.map((x,i)=>[x.name,b.direct[i],b.propagated[i],latest.alt.propagated[i],x.criticality,latest.sorted.find(z=>z.name===x.name)?.score||0]),[34,20,22,20,16,20]);
 addTable("System KPIs",["Metric","Value","Unit / interpretation"],[
 ["Systemic risk index",b.systemic*100,"Normalized index, 0-100"],["Network propagated risk",(b.systemic-b.rawIndex)*100,"Risk index points"],["Resilience capacity",b.resilience,"Normalized index, 0-100"],["Risk reduction",latest.avoided,"Risk index points"],["Benefit-cost ratio",latest.bcr,"Dimensionless"],["Net present value",latest.npv,"Million USD"],["Risk tolerance",num("tolerance"),"Configured threshold"],["Horizon",num("horizon"),"Years"]
 ],[34,22,38]);
 addTable("Time Trajectory",["Year","System risk (%)"],b.trajectory.map(x=>[x.year,x.risk]),[18,24]);
 addTable("Site Structural",["Parameter","Value","Unit / interpretation"],[
 ["Vs30",s.vs,"m/s"],["Site class",s.className,"Preliminary screening bin"],["PGA",s.pga,"g"],["PGV",s.pgv,"cm/s"],["Groundwater depth",s.water,"m"],["Slope",s.slope,"degrees"],["Allowable bearing",s.bearing,"kPa"],["Settlement",s.settle,"mm"],["Site amplification",s.amp,"User-entered factor"],["Fundamental period",s.T,"s"],["Spectral acceleration",s.spectrum,"g"],["Spectral displacement",s.sd,"m"],["Global drift proxy",s.drift,"%"],["Yield drift",s.dy,"%"],["Ultimate drift",s.du,"%"],["Demand / ultimate drift",s.demandRatio,"Screening ratio"],["Screening status",s.status,"Not code compliance"]
 ],[32,28,40]);
 addTable("PB-MH Results",["Hazard","Annual event rate λ","Demand / capacity","Sequence multiplier","Adjusted demand ratio","P(IO exceed.)","P(LS exceed.)","P(CP exceed.)","Annual LS rate","Annual CP rate"],pb.hazards.map(x=>[x.name,x.rate,x.demand,x.sequence,x.ratio,x.p.IO,x.p.LS,x.p.CP,x.annualLS,x.annualCP]),[28,18,20,20,22,18,18,18,18,18]);
 addTable("PB-MH Summary",["Metric","Value","Unit / interpretation"],[
 ["Aggregated IO annual rate",pb.rates.IO,"Rate / year"],["Aggregated LS annual rate",pb.rates.LS,"Rate / year"],["Aggregated CP annual rate",pb.rates.CP,"Rate / year"],["Poisson annual IO probability",pb.annualProb.IO,"Probability"],["Poisson annual LS probability",pb.annualProb.LS,"Probability"],["Poisson annual CP probability",pb.annualProb.CP,"Probability"],["Target LS annual rate",pb.target,"User-defined threshold"],["Governing hazard",pb.governing.name,"Largest annual LS contribution"],["Retrofit present value",pb.pvCost,"Million USD"],["Fragility dispersion beta",pb.beta,"Lognormal dispersion"],["Strategy multiplier",pb.strategy,"Illustrative sensitivity factor"],["Median IO",pb.med.IO,"User-entered"],["Median LS",pb.med.LS,"User-entered"],["Median CP",pb.med.CP,"User-entered"]
 ],[36,28,42]);
 const assumptions=[
 ["Systemic model","Deterministic normalized screening model; dependency propagation is iterated and bounded."],
 ["Hazard inputs","Normalized intensities and AEP inputs require site-specific calibration."],
 ["Annual rates","PB-MH rates are user-entered; Poisson aggregation assumes independent event occurrence."],
 ["Fragility","Lognormal exceedance uses user-defined median ratios and beta; not typology-calibrated."],
 ["Strategy factor","Selected solution multiplier is illustrative, not verified retrofit effectiveness."],
 ["Cascading hazards","Sequence multipliers are user assumptions, not a joint probability or cascading event-tree model."],
 ["Structural analysis","Spectrum and global drift are simplified screening proxies; no nonlinear pushover, IDA or response-history analysis."],
 ["Geotechnical","No liquefaction triggering, bearing-capacity design, settlement analysis or soil-structure interaction solver."],
 ["Decision use","Do not use as construction design, life-safety certification or code-compliance evidence."],
 ["Validation","Calibrate against local hazard data, structural typologies, test evidence, applicable codes and independent review."]
 ];
 addTable("Assumptions & Limits",["Topic","Qualification"],assumptions,[28,110]);
 const charts=wb.addWorksheet("Charts");charts.getColumn(1).width=22;charts.getColumn(2).width=22;charts.getCell("A1").value="MODEL CHARTS";charts.getCell("A1").font={bold:true,size:16,color:{argb:navy}};
 const chartIds=["pbHazardChart","pbFragilityChart","spectrumChart","capacityChart","subChart","timeChart","boundaryFlowchart","hazardFlowchart","subsystemFlowchart","dependencyFlowchart","feedbackFlowchart","dynamicsFlowchart","interventionFlowchart","siteFlowchart","pbmhFlowchart","hazardStageChart","subsystemStageChart","dependencyStageChart","feedbackStageChart","dynamicsStageChart","interventionStageChart","siteStageChart","pbmhStageChart"];let positions=["A3","J3","A22","J22","A41","J41","A60","J60","A79","J79","A98","J98","A117","J117","A136","J136","A155","J155","A174","J174","A193","J193","A212"];
 chartIds.forEach((id,i)=>{const canvas=$("#"+id);if(canvas){const imageId=wb.addImage({base64:canvas.toDataURL("image/png"),extension:"png"});charts.addImage(imageId,positions[i]+":"+String.fromCharCode(positions[i].charCodeAt(0)+7)+(Number(positions[i].slice(1))+15));}});
 const summary=wb.addWorksheet("Read Me");summary.addRows([["M.A.S.A. · MULTI-HAZARD ENGINEERING ASSESSMENT"],["Generated",new Date().toISOString()],["Purpose","Transparent screening workbook; review assumptions before engineering use."],["Workbook contents","Inputs, hazard scenarios, subsystem data, dependency matrix, results, site/structural screening, PB-MH fragility results and chart images."],["Important","This workbook reproduces the current browser model outputs; it is not a validated structural design package."],["Method","Review the Assumptions & Limits worksheet before interpreting outputs."]]);summary.getColumn(1).width=24;summary.getColumn(2).width=110;summary.getRow(1).font={bold:true,size:15,color:{argb:navy}};
 const buffer=await wb.xlsx.writeBuffer();const blob=new Blob([buffer],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="MASA_MultiHazard_PerformanceBased_Assessment.xlsx";a.click();URL.revokeObjectURL(url);
}

function exportCSV(){if(!latest)run();let rows=[["Subsystem","Share","Exposure","Vulnerability","Criticality","Adaptive capacity","Direct risk","Propagated risk","Intervention residual","Leverage score"],...latest.base.d.subs.map((s,i)=>[s.name,s.share,s.exposure,s.vulnerability,s.criticality,s.capacity,latest.base.direct[i],latest.base.propagated[i],latest.alt.propagated[i],latest.sorted.find(x=>x.name===s.name).score]),[],["Metric","Value"],["Systemic risk index",latest.base.systemic*100],["Network propagated risk", (latest.base.systemic-latest.base.rawIndex)*100],["Resilience capacity",latest.base.resilience],["Risk reduction points",latest.avoided],["BCR",latest.bcr],["NPV million USD",latest.npv]];
let blob=new Blob([rows.map(r=>r.map(x=>'"'+String(x??"").replaceAll('"','""')+'"').join(",")).join("\n")],{type:"text/csv;charset=utf-8"}),u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download="masa-systemic-multihazard-assessment.csv";a.click();URL.revokeObjectURL(u)}
$$(".tab").forEach(b=>b.addEventListener("click",()=>{$$(".tab").forEach(x=>x.classList.toggle("active",x===b));$(".pane").forEach(x=>x.classList.toggle("active",x.id==="pane-"+b.dataset.pane));if(latest)run()}));
$("#runSystem").addEventListener("click",()=>{try{run();$("#results").scrollIntoView({behavior:"smooth"})}catch(e){alert("Simulation error: "+e.message)}});
$("#loadDemo").addEventListener("click",()=>location.reload());$("#reset").addEventListener("click",()=>location.reload());$("#exportSystem").addEventListener("click",exportCSV);$("#exportExcel").addEventListener("click",()=>exportExcel().catch(e=>alert("Excel export failed: "+e.message)));$("#exportExcelBottom").addEventListener("click",()=>exportExcel().catch(e=>alert("Excel export failed: "+e.message)));
window.addEventListener("resize",()=>{if(latest)run()});run();
})();