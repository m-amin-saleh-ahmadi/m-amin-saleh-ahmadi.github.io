const DEFAULT_LIMITS={maxDepth:4,maxNodes:180,maxChildren:8};
const SPECIALISTS=[
{id:"rd",label:"R&D",terms:["research","paper","article","doi","hydrology","hec-ras","gis","geoai","sentinel","raster","vector","qgis","cesium","leaflet","سیلاب","هیدرولوژی","نقشه","پژوهش","مقاله"]},
{id:"risk",label:"Risk",terms:["risk","hazard","vulnerability","exposure","fragility","aal","loss","resilience","probability","uncertainty","ریسک","مخاطره","تاب‌آوری","زلزله"]},
{id:"mhrp",label:"MHRP",terms:["drr","sendai","recovery","pdna","multi-hazard","resilience","resilience planning","کاهش خطر","بازسازی","مدیریت بحران","تاب‌آوری"]},
{id:"qc",label:"QC",terms:["coating","paint","blast","abrasive","dft","wft","ampp","iso 8501","salt","corrosion","پوشش","رنگ","سندبلاست","بازرسی","خوردگی"]},
{id:"sde",label:"SDE",terms:["structural engineering","structural system","performance-based design","pbd","pbsd","steel frame","concrete frame","foundation","industrial structure","factory","process plant","mining structure","agro-industrial","pareto","topsis","promethee","سازه","طراحی سازه","سازه صنعتی","سازه فولادی","بتنی","فونداسیون","کارخانه","معدن","کشت و صنعت"]},
{id:"cee",label:"CEE",terms:["civil exam","building code","supervision","execution","design","نظارت","محاسبات","اجرا","مبحث","بتن","فولاد","عمران","آزمون"]},
{id:"fractal",label:"Fractal",terms:["integrate","integration","architecture","system","fractal","singular","workflow","project","یکپارچه","معماری","فرکتال","سینگولار","سیستم"]}
];
const clean=v=>String(v??"").trim();
const slug=v=>clean(v).toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g,"-").replace(/^-|-$/g,"").slice(0,40)||"task";
export function classifySpecialists(request,explicit=[]){
 const text=clean(request).toLowerCase();
 const ranked=SPECIALISTS.map(s=>({...s,score:s.terms.reduce((n,t)=>n+(text.includes(t)?Math.max(1,t.length/5):0),0)})).filter(s=>s.score>0).sort((a,b)=>b.score-a.score);
 const chosen=new Set(explicit.filter(id=>SPECIALISTS.some(s=>s.id===id)));
 ranked.slice(0,4).forEach(s=>chosen.add(s.id));
 if(!chosen.size)chosen.add("fractal");
 return [...chosen].map(id=>SPECIALISTS.find(s=>s.id===id));
}
function makeTask(v){return {task_id:v.id,parent_id:v.parentId,level:v.level,title:v.title,objective:v.objective,owner:v.owner,phase:v.phase,inputs:v.inputs||[],outputs:v.outputs||[],acceptance_criteria:v.criteria||[],dependencies:v.dependencies||[],evidence:[],status:"proposed",approval_required:!!v.approval,children:[]};}
function expand(task,depth,budget,limits){
 if(depth>=limits.maxDepth||budget.left<=0)return;
 const patterns=[
 {key:"scope",title:"تعریف دامنه و معیار پذیرش",phase:"define",objective:"تبدیل هدف به دامنه، ورودی‌ها، قیود و معیارهای قابل آزمون.",output:"scope-and-acceptance"},
 {key:"evidence",title:"بازیابی داده و شواهد",phase:"discover",objective:"شناسایی داده، منابع، استانداردها و محدودیت‌های دسترسی با ثبت منشأ.",output:"evidence-register"},
 {key:"method",title:"روش و اجرای تخصصی",phase:"execute",objective:"انتخاب روش و تحویل محاسبه، تحلیل یا نمونه اولیه توسط مالک تخصصی.",output:"method-result"},
 {key:"verify",title:"اعتبارسنجی و تحویل",phase:"verify",objective:"آزمون، تحلیل حساسیت، کنترل واحدها و بازبینی مستقل خروجی.",output:"validated-deliverable"}
 ];
 for(const p of patterns){
  if(budget.left<=0||task.children.length>=limits.maxChildren)break;
  budget.left--;
  const child=makeTask({id:task.task_id+"."+p.key,parentId:task.task_id,level:depth+1,title:p.title,objective:p.objective,owner:task.owner,phase:p.phase,inputs:[task.task_id],outputs:[p.output],dependencies:p.key==="verify"?[task.task_id+".method"]:[],criteria:["خروجی مشخص و قابل بازبینی ثبت شود.","فرض‌ها، واحدها و محدودیت‌ها مستند شوند."]});
  task.children.push(child);
  if(depth+1<limits.maxDepth&&(p.key==="method"||p.key==="verify"||depth===0))expand(child,depth+1,budget,limits);
 }
}
export function buildFractalPlan(request,options={}){
 const text=clean(request);if(!text)throw new Error("درخواست خالی است.");
 const limits={...DEFAULT_LIMITS,...(options.limits||{})};
 limits.maxDepth=Math.max(1,Math.min(6,Number(limits.maxDepth)||4));
 limits.maxNodes=Math.max(8,Math.min(500,Number(limits.maxNodes)||180));
 limits.maxChildren=Math.max(2,Math.min(12,Number(limits.maxChildren)||8));
 const specialists=classifySpecialists(text,options.specialists||[]);
 const budget={left:limits.maxNodes-1};
 const root=makeTask({id:"masa."+slug(text),parentId:null,level:0,title:"M.A.S.A. · "+text.slice(0,100),objective:text,owner:"main",phase:"define",inputs:["user-request","network-registries"],outputs:["integrated-delivery-package"],criteria:["دامنه و مالکیت تخصصی روشن باشد.","شواهد و مفروضات قابل ردیابی باشند.","معیارهای پذیرش آزمون‌پذیر باشند."]});
 const specialistIds=new Set(specialists.map(s=>s.id));
 const dependencyMap={risk:["rd"],mhrp:["rd","risk"],qc:["rd"],sde:["rd","risk","mhrp","qc","cee"],fractal:["rd","risk","mhrp","qc","cee","sde"]};
 for(const specialist of specialists){
  if(budget.left<=0)break;budget.left--;
  const dependencies=(dependencyMap[specialist.id]||[]).filter(id=>specialistIds.has(id)).map(id=>root.task_id+"."+id);
  const node=makeTask({id:root.task_id+"."+specialist.id,parentId:root.task_id,level:1,title:specialist.label+" · workstream",objective:"تحویل بخش تخصصی مرتبط با درخواست اصلی در چارچوب قرارداد مشترک.",owner:specialist.id,phase:"execute",inputs:[root.task_id],outputs:[specialist.id+"-deliverable"],dependencies,criteria:["روش و خروجی تخصصی مستند شود.","خروجی با قرارداد مشترک سازگار باشد.","بازبینی و اعتبارسنجی ثبت شود."]});
  root.children.push(node);expand(node,1,budget,limits);
 }
 const count=n=>1+n.children.reduce((sum,c)=>sum+count(c),0);
 return {contract_version:"1.0.0",system_id:"masa-singular-fractal-agent",created_at:new Date().toISOString(),request:text,limits,node_count:count(root),specialist_ids:specialists.map(s=>s.id),root};
}
export function traverseNetwork(graph,startId="main",targetIds=[]){
 const nodes=new Map((graph?.nodes||[]).map(n=>[n.id,n])),edges=graph?.edges||[],seen=new Set(),queue=[startId],ordered=[];
 while(queue.length&&ordered.length<60){const id=queue.shift();if(seen.has(id))continue;seen.add(id);const node=nodes.get(id);if(node)ordered.push(node);for(const edge of edges)if(edge.from===id&&!seen.has(edge.to))queue.push(edge.to);}
 const targets=new Set(targetIds),selected=ordered.filter(n=>n.id===startId||targets.has(n.id)||n.kind==="orchestration"||n.kind==="control"),keep=new Set(selected.map(n=>n.id));
 return {nodes:selected,edges:edges.filter(e=>keep.has(e.from)&&keep.has(e.to)),reachable_count:ordered.length};
}
export function validateFractalPlan(plan){
 const errors=[],seen=new Set();let count=0;
 const visit=(node,parent,level)=>{if(!node||typeof node!=="object"){errors.push("Invalid task node.");return;}count++;if(!node.task_id||seen.has(node.task_id))errors.push("Missing or duplicate task_id.");seen.add(node.task_id);if(node.parent_id!==parent)errors.push("Parent relationship mismatch: "+node.task_id);if(node.level!==level)errors.push("Level mismatch: "+node.task_id);if(!node.owner||!node.objective||!Array.isArray(node.acceptance_criteria)||!node.acceptance_criteria.length)errors.push("Missing owner/objective/acceptance criteria: "+node.task_id);if(!Array.isArray(node.children))errors.push("Children must be an array: "+node.task_id);else node.children.forEach(c=>visit(c,node.task_id,level+1));};
 visit(plan?.root,null,0);if(count!==plan?.node_count)errors.push("node_count mismatch.");if(count>(plan?.limits?.maxNodes||DEFAULT_LIMITS.maxNodes))errors.push("Node budget exceeded.");
 return {valid:errors.length===0,count,errors};
}
export const FRACTAL_SPECIALISTS=SPECIALISTS.map(({id,label})=>({id,label}));
