/* M.A.S.A. Physics-informed Risk & Systems Planning. Browser-side prototype. */
(function(){"use strict";
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const H=[["flood","سیلاب","Flood"],["earthquake","زلزله","Earthquake"],["landslide","زمین‌لغزش","Landslide"],["wildfire","آتش‌سوزی","Wildfire"],["drought","خشکسالی","Drought"],["heat","گرمای حدی","Extreme heat"],["storm","طوفان","Storm"]].map(([id,name,en])=>({id,name,en}));
const STRUCTURES=[
{id:"rc",name:"قاب بتن‌آرمه شکل‌پذیر",short:"RC ductile frame",cost:1,carbon:.72,equity:.72,func:.82,base:[.62,.76,.55,.68,.82,.72,.72]},
{id:"steel",name:"قاب فولادی مهاربندی‌شده",short:"Steel braced frame",cost:1.08,carbon:.65,equity:.75,func:.88,base:[.72,.88,.62,.74,.84,.74,.86]},
{id:"isolated",name:"بتن‌آرمه با جداساز لرزه‌ای",short:"Base-isolated RC",cost:1.32,carbon:.66,equity:.66,func:.94,base:[.62,.96,.58,.72,.8,.73,.75]},
{id:"masonry",name:"بنایی محصورشده مهندسی",short:"Confined masonry",cost:.82,carbon:.52,equity:.86,func:.68,base:[.58,.68,.5,.55,.82,.68,.62]},
{id:"lightsteel",name:"سیستم سبک فولادی",short:"Light-gauge steel",cost:.9,carbon:.48,equity:.8,func:.84,base:[.68,.82,.6,.48,.85,.6,.78]},
{id:"hybrid",name:"سیستم ترکیبی مقاوم چندمخاطره",short:"Hybrid resilient system",cost:1.2,carbon:.7,equity:.78,func:.93,base:[.86,.88,.78,.82,.84,.84,.86]}];
const MIT=[
{id:"flood",name:"مدیریت سیلاب و زهکشی تاب‌آور",desc:"ظرفیت زهکشی، ذخیره موقت، حفاظت تجهیزات و مدیریت رواناب",ids:[0,6],cost:.11,red:.32,equity:.82,env:.78},
{id:"seismic",name:"بهسازی لرزه‌ای و کنترل اجزای غیرسازه‌ای",desc:"ارزیابی عملکرد، مقاوم‌سازی هدفمند و مهار تجهیزات حیاتی",ids:[1,2],cost:.18,red:.38,equity:.76,env:.65},
{id:"slope",name:"پایداری شیب و مدیریت فرسایش",desc:"زهکشی شیب، کنترل آب زیرسطحی و پایدارسازی ژئوتکنیکی",ids:[2,0],cost:.09,red:.3,equity:.7,env:.58},
{id:"heat",name:"کاهش تنش گرمایی و تاب‌آوری انرژی",desc:"سایه‌اندازی، بام سرد، تهویه غیرفعال و پشتیبان انرژی",ids:[5,4],cost:.08,red:.25,equity:.9,env:.9},
{id:"fire",name:"مدیریت سوخت و حفاظت حریق",desc:"حریم ایمن، مصالح مناسب، دسترسی امدادی و هشدار",ids:[3,6],cost:.07,red:.28,equity:.72,env:.7},
{id:"water",name:"امنیت آب و مدیریت تقاضا",desc:"ذخیره، بازچرخانی، کاهش نشت و تداوم خدمات",ids:[4,5],cost:.1,red:.3,equity:.88,env:.86}];
let last=null;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),num=id=>Number($("#"+id).value)||0,fmt=(x,d=2)=>Number(x||0).toLocaleString("fa-IR",{maximumFractionDigits:d,minimumFractionDigits:d});
function hazards(){return H.map((h,i)=>{let tr=$('tr[data-hazard="'+h.id+'"]');return {...h,i,intensity:clamp(+tr.querySelector(".hz-intensity").value),prob:clamp(+tr.querySelector(".hz-prob").value),vuln:clamp(+tr.querySelector(".hz-vuln").value),weight:clamp(+tr.querySelector(".hz-weight").value,0,3)}})}
function matrix(){return H.map((_,i)=>H.map((__,j)=>{let e=$('[data-from="'+i+'"][data-to="'+j+'"]');return e?clamp(+e.value):0}))}
function observations(){return $$("#observationRows .observation-row").map(r=>{let a=r.querySelectorAll("input");return{x:clamp(+a[0].value),y:clamp(+a[1].value)}}).filter(o=>Number.isFinite(o.x)&&Number.isFinite(o.y)&&o.y>=0&&o.y<=1)}
function sigmoid(z){return 1/(1+Math.exp(-Math.max(-30,Math.min(30,z))))}
function prior(x,b,m){return clamp(sigmoid(b*(x-m)))}
function train(){
 const beta=Math.max(.2,num("fragilityBeta")),mid=clamp(num("fragilityMid"),.05,.95),lambda=Math.max(0,num("physicsWeight")),epochs=Math.max(50,Math.min(2000,num("trainEpochs")));
 let obs=observations(),source=obs.length?"user observations":"synthetic physics prior";
 if(!obs.length)for(let i=0;i<=20;i++)obs.push({x:i/20,y:prior(i/20,beta,mid)});
 const N=8,W1=Array.from({length:N},(_,j)=>[Math.sin(j+1)*.7,Math.cos(j+2)*.7]),b1=Array(N).fill(0),W2=Array(N).fill(.15);let b2=-1.2,loss=0;
 function f(x,save){let z=W1.map((w,j)=>Math.tanh(w[0]*x+w[1]*.7+b1[j])),y=sigmoid(z.reduce((s,v,j)=>s+v*W2[j],b2));return save?{y,z}:y}
 const lr=.035;
 for(let ep=0;ep<epochs;ep++){
  let g1=W1.map(()=>[0,0]),gb1=Array(N).fill(0),g2=Array(N).fill(0),gb2=0,total=0;
  function add(x,target,w){let q=f(x,true),err=q.y-target;total+=w*err*err;let d=2*w*err*q.y*(1-q.y);for(let j=0;j<N;j++){g2[j]+=d*q.z[j];let dh=d*W2[j]*(1-q.z[j]*q.z[j]);g1[j][0]+=dh*x;g1[j][1]+=dh*.7;gb1[j]+=dh}gb2+=d}
  obs.forEach(o=>add(o.x,o.y,1/obs.length));
  // Physics penalties: bounded sigmoid output, zero-intensity boundary and monotonic intensity response.
  for(let k=0;k<8;k++){let x=.08+k*.105,lo=f(x),hi=f(x+.06);if(hi<lo){add(x+.06,lo,lambda*.15);add(x,hi,lambda*.15)}}
  add(0,0,lambda*.5);
  for(let j=0;j<N;j++){W2[j]-=lr*g2[j];b1[j]-=lr*gb1[j];W1[j][0]-=lr*g1[j][0];W1[j][1]-=lr*g1[j][1]}b2-=lr*gb2;loss=total;
 }
 let points=Array.from({length:41},(_,i)=>({x:i/40,y:f(i/40)})),mse=obs.reduce((s,o)=>s+(f(o.x)-o.y)**2,0)/obs.length;
 return{predict:f,points,mse,loss,epochs,source,monotonic:points.every((p,i)=>!i||p.y+1e-4>=points[i-1].y),obsCount:observations().length};
}
function weights(){let a=$$(".criterion-weight").map(e=>[e.dataset.criterion,Math.max(0,+e.value||0)]),sum=a.reduce((s,x)=>s+x[1],0)||1;return Object.fromEntries(a.map(([k,v])=>[k,v/sum]))}
function topsis(rows,w){let ks=Object.keys(w),norm={};ks.forEach(k=>{let d=Math.sqrt(rows.reduce((s,r)=>s+(r.criteria[k]||0)**2,0))||1;norm[k]=rows.map(r=>(r.criteria[k]||0)/d*w[k])});let best={},worst={};ks.forEach(k=>{best[k]=Math.max(...norm[k]);worst[k]=Math.min(...norm[k])});rows.forEach((r,i)=>{let a=0,b=0;ks.forEach(k=>{a+=(norm[k][i]-best[k])**2;b+=(norm[k][i]-worst[k])**2});r.topsis=Math.sqrt(b)/(Math.sqrt(a)+Math.sqrt(b)||1);r.pareto=!rows.some(o=>o!==r&&ks.every(k=>o.criteria[k]>=r.criteria[k])&&ks.some(k=>o.criteria[k]>r.criteria[k]))})}
function calculate(){
 let hs=hazards(),mat=matrix(),population=Math.max(0,num("population")),asset=Math.max(0,num("assetValue")),replacement=Math.max(0,num("replacementCost")),years=Math.max(1,num("horizon")),rate=Math.max(0,num("discountRate")/100),criticality=clamp(num("criticality")),model=train();
 let hr=hs.map(h=>{let damage=clamp(model.predict(h.intensity)*h.vuln*h.weight),annual=asset*h.prob*damage;return{...h,damage,annual,people:population*h.prob*h.intensity*h.vuln}});
 let links=[];for(let i=0;i<7;i++)for(let j=0;j<7;j++)if(i!==j&&mat[i][j]>.001){let amp=hr[i].intensity*mat[i][j]*hr[j].prob;links.push({from:hr[i].name,to:hr[j].name,coefficient:mat[i][j],amplification:amp,score:hr[i].annual*amp})}
 let cascade=1+Math.min(.5,links.reduce((s,l)=>s+l.amplification,0)*.15),baseAal=hr.reduce((s,h)=>s+h.annual,0),aal=baseAal*cascade,risk=clamp(aal/Math.max(1,asset)*100,0,100),people=hr.reduce((s,h)=>s+h.people,0)/7;
 let w=weights(),df=rate===0?years:(1-Math.pow(1+rate,-years))/rate;
 let mit=MIT.map(m=>{let baseline=hr.filter(h=>m.ids.includes(h.i)).reduce((s,h)=>s+h.annual,0)*cascade,avoided=baseline*m.red,cost=m.cost*replacement,pvBenefit=avoided*df;return{...m,baseline,avoided,cost,bcr:cost?pvBenefit/cost:0,criteria:{risk:avoided, cost:1/(1+cost),equity:m.equity,function:.65+m.red*.7,environment:m.env}}});
 let maxR=Math.max(...mit.map(m=>m.criteria.risk),.0001);mit.forEach(m=>m.criteria.risk/=maxR);topsis(mit,w);mit.sort((a,b)=>b.topsis-a.topsis);
 let st=STRUCTURES.map(s=>{let den=hr.reduce((a,h)=>a+h.prob*h.intensity*h.weight,0)||1,rr=hr.reduce((a,h)=>a+h.prob*h.intensity*h.weight*s.base[h.i],0)/den;return{...s,resilience:rr,lifecycle:s.cost*(1+years*.008),criteria:{risk:rr,cost:1/(1+s.cost*(1+years*.008)),equity:s.equity,function:s.func,environment:1-s.carbon}}});topsis(st,w);st.sort((a,b)=>b.topsis-a.topsis);
 return{hazards:hr.sort((a,b)=>b.annual-a.annual),links,cascade,baseAal,aal,risk,people,model,weights:w,mitigations:mit,structures:st,years,rate,df,population,asset,replacement,criticality,project:$("#projectName").value};
}
function buildMatrix(){let body=$("#cascadeTable tbody");H.forEach((h,i)=>{let tr=document.createElement("tr");tr.innerHTML="<td><b>"+h.name+"</b></td>"+H.map((_,j)=>{let v=i===j?0:((i===0&&j===2)||(i===1&&j===2)||(i===4&&j===5)||(i===5&&j===4)?.35:0);return '<td><input type="number" min="0" max="1" step=".05" value="'+v+'" data-from="'+i+'" data-to="'+j+'" '+(i===j?"disabled":"")+'></td>'}).join("");body.appendChild(tr)})}
function bar(rows,label,val){let max=Math.max(...rows.map(val),.0001);return rows.map(r=>'<div class="bar-row"><span>'+label(r)+'</span><div class="bar-track"><div class="bar-fill" style="width:'+Math.min(100,val(r)/max*100)+'%"></div></div><span class="bar-value">'+fmt(val(r),3)+'</span></div>').join("")}
function table(headers,rows){return '<table class="data-table"><thead><tr>'+headers.map(x=>"<th>"+x+"</th>").join("")+'</tr></thead><tbody>'+rows.map(r=>"<tr>"+r.map(x=>"<td>"+x+"</td>").join("")+"</tr>").join("")+"</tbody></table>"}
function physicsSvg(m){let W=600,Hh=220,p=35,pts=m.points.map(o=>[p+o.x*(W-2*p),Hh-p-o.y*(Hh-2*p)]),path=pts.map((o,i)=>(i?"L":"M")+o[0].toFixed(1)+" "+o[1].toFixed(1)).join(" ");return '<svg class="physics-svg" viewBox="0 0 '+W+" "+Hh+'"><path d="M'+p+" "+p+" V"+(Hh-p)+" H"+(W-p)+'" fill="none" stroke="#536b83"/><path d="'+path+'" fill="none" stroke="#49d5d0" stroke-width="3"/><text x="'+p+'" y="17" fill="#91a9bf" font-size="10">Damage ratio</text><text x="'+(W-p)+'" y="'+(Hh-5)+'" fill="#91a9bf" font-size="10" text-anchor="end">Intensity →</text></svg>'}
function render(r){
 $("#emptyState").hidden=true;$("#resultsContent").hidden=false;$("#kpiAal").textContent=fmt(r.aal,3);$("#kpiRisk").textContent=fmt(r.risk,1);$("#kpiPeople").textContent=fmt(r.people,0);$("#kpiStructure").textContent=r.structures[0].name;$("#kpiStructureSub").textContent="TOPSIS: "+fmt(r.structures[0].topsis,3);
 $("#hazardChart").innerHTML=bar(r.hazards,h=>h.name,h=>h.annual);$("#hazardTable").innerHTML=table(["مخاطره","شدت","احتمال سالانه","نسبت خسارت","زیان سالانه"],r.hazards.map(h=>[h.name,fmt(h.intensity),fmt(h.prob,3),fmt(h.damage,3),fmt(h.annual,3)]));
 $("#physicsChart").innerHTML=physicsSvg(r.model);$("#physicsMetrics").innerHTML="<span>منبع: "+(r.model.obsCount?"مشاهدات کاربر":"پیشین فیزیکی")+"</span><span>MSE: "+fmt(r.model.mse,4)+"</span><span>Epochs: "+fmt(r.model.epochs,0)+"</span><span>یکنوایی: "+(r.model.monotonic?"تأیید":"بازبینی")+"</span>";
 let links=[...r.links].sort((a,b)=>b.score-a.score).slice(0,6);$("#cascadeOutput").innerHTML=links.length?links.map(l=>'<div class="cascade-item"><span>'+l.from+' <b>←</b> '+l.to+'</span><span>'+fmt(l.coefficient)+' · '+fmt(l.amplification,3)+'</span></div>').join(""):'<div class="info-note">پیوند آبشاری فعالی تعریف نشده است.</div>';
 $("#mitigationTable").innerHTML=table(["رتبه","بسته مداخله","توضیح","هزینه سرمایه‌ای","زیان اجتناب‌شده سالانه","BCR","TOPSIS"],r.mitigations.map((m,i)=>['<span class="rank">'+(i+1)+"</span>",m.name,m.desc,fmt(m.cost,3),fmt(m.avoided,3),fmt(m.bcr,2),fmt(m.topsis,3)]));
 $("#structureChart").innerHTML=bar(r.structures,s=>s.short,s=>s.topsis);$("#structureTable").innerHTML=table(["رتبه","سیستم سازه‌ای","تاب‌آوری وزنی","هزینه نسبی چرخه عمر","TOPSIS","پارتو"],r.structures.map((s,i)=>['<span class="rank">'+(i+1)+"</span>",s.name,fmt(s.resilience,3),fmt(s.lifecycle,2),fmt(s.topsis,3),s.pareto?'<span class="pareto">غیرمغلوب</span>':"مغلوب"]));
 $("#decisionTable").innerHTML=table(["رتبه","گزینه","کاهش ریسک","هزینه","عدالت","عملکرد","محیط‌زیست","TOPSIS","پارتو"],r.mitigations.map((m,i)=>['<span class="rank">'+(i+1)+"</span>",m.name,fmt(m.criteria.risk,2),fmt(m.criteria.cost,2),fmt(m.criteria.equity,2),fmt(m.criteria.function,2),fmt(m.criteria.environment,2),fmt(m.topsis,3),m.pareto?'<span class="pareto">غیرمغلوب</span>':"—"]));
 $("#paretoSummary").textContent="گزینه‌های غیرمغلوب: "+(r.mitigations.filter(m=>m.pareto).map(m=>m.name).join("، ")||"هیچ گزینه‌ای شناسایی نشد.")+" | وزن‌ها: "+Object.entries(r.weights).map(([k,v])=>k+"="+fmt(v*100,1)+"%").join("، ");
 $("#flowOutput").innerHTML=[["01","تعریف سیستم"],["02","محرک‌های خطر"],["03","مدل فیزیک‌مبنا"],["04","ریسک و آبشار"],["05","مداخلات"],["06","تصمیم پارتو"]].map(x=>'<div class="flow-node"><b>'+x[0]+'</b><small>'+x[1]+"</small></div>").join("");
 $("#modelCaveats").innerHTML="<b>تفسیر و محدودیت‌ها:</b> غربالگری سناریویی؛ AAL از احتمال سالانه و تابع خسارت جانشین محاسبه شده است. ضریب آبشاری تقریب سناریویی است، نه مدل احتمالاتی مشترک. منحنی با "+(r.model.obsCount?"مشاهدات واردشده":"پیشین مصنوعی")+" آموزش دیده است. رتبه سیستم سازه‌ای مبتنی بر پروفایل نسبی اولیه است و باید با آیین‌نامه، ژئوتکنیک، تحلیل سازه، شرایط محلی، هزینه واقعی و نظر متخصصان کالیبره شود. برای طراحی اجرایی یا صدور مجوز کافی نیست.";
}
function run(){try{let bad=$$('input[type=number]').find(e=>!e.checkValidity());if(bad){$("#validationText").textContent="ورودی خارج از بازه مجاز است.";bad.focus();return}last=calculate();render(last);$("#validationText").textContent="تحلیل اجرا شد؛ فرضیات را در گزارش کنترل کنید.";$("#results").scrollIntoView({behavior:"smooth"})}catch(e){console.error(e);$("#validationText").textContent="خطای محاسبات: "+e.message}}
function download(name,data,type){let blob=new Blob([data],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
function csv(){if(!last)return alert("ابتدا تحلیل را اجرا کنید.");let rows=[["hazard","intensity","annual_probability","damage_ratio","annual_loss_million_usd"],...last.hazards.map(h=>[h.en,h.intensity,h.prob,h.damage,h.annual])];download("masa-hazard-risk.csv","\uFEFF"+rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\n"),"text/csv;charset=utf-8")}
function json(){if(!last)return alert("ابتدا تحلیل را اجرا کنید.");download("masa-risk-analysis.json",JSON.stringify(last,null,2),"application/json")}
function demo(){let v={projectName:"سناریوی نمونه — منطقه توسعه شهری",population:25000,assetValue:180,replacementCost:180,horizon:30,discountRate:5,criticality:.8,fragilityBeta:2.2,fragilityMid:.55,physicsWeight:2,trainEpochs:350};Object.entries(v).forEach(([k,x])=>$("#"+k).value=x);run()}
function bind(){$$(".side-tab").forEach(b=>b.onclick=()=>{$$(".side-tab").forEach(x=>x.classList.toggle("active",x===b));$$(".tab-panel").forEach(x=>x.classList.toggle("active",x.id==="tab-"+b.dataset.tab))});$("#runAnalysisBtn").onclick=run;$("#loadDemoBtn").onclick=demo;$("#exportCsvBtn").onclick=csv;$("#exportJsonBtn").onclick=json;$("#printBtn").onclick=()=>print();$("#resetBtn").onclick=()=>{if(confirm("همه ورودی‌ها بازنشانی شوند؟"))location.reload()};$("#addObservationBtn").onclick=()=>{let d=document.createElement("div");d.className="observation-row";d.innerHTML='<input type="number" min="0" max="1" step=".01" placeholder="شدت"><input type="number" min="0" max="1" step=".01" placeholder="نسبت خسارت"><button class="remove-row">×</button>';$("#observationRows").append(d)};$("#observationRows").onclick=e=>{if(e.target.classList.contains("remove-row"))e.target.closest(".observation-row").remove()}}
buildMatrix();bind();
})();