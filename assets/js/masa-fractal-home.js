
(()=>{'use strict';
const ROOT='https://m-amin-saleh-ahmadi.github.io/';
const tools={
 main:['Singular Control Hub','Federated site search','Network registry & reference graph','Data / API catalogue','Autonomous Fractal Agent','Research & opportunity intelligence'],
 rd:['HEC-RAS / hydrological modelling','GIS · Earth observation · remote sensing','PINN & physics-based modelling','Statistical / Bayesian learning','Deep learning & spatiotemporal analysis','Reproducible research workflows'],
 risk:['Probabilistic & cascading risk','AAL / loss exceedance / fragility','RiskChanges spatial engine','MCDA · TOPSIS · Pareto','CBA / NPV / BCR','Uncertainty & sensitivity analysis'],
 mhrp:['DRR & resilience planning','Multi-hazard / multi-risk assessment','PDNA · damage & loss pathways','Sendai-aligned planning','Exposure / vulnerability / capacity','Knowledge & impact pathways'],
 qc:['Coating area & geometry take-off','Abrasive blasting / surface preparation','DFT · WFT · coverage & consumption','Salt / profile / climate inspection','Pull-off · MEK · NDT / QA','AMPP-oriented coatings workflows'],
 cee:['Timed multiple-choice examinations','محاسبات · نظارت · اجرا','Building-code and standard references','Formula sheets & calculators','Worked examples & distractor analysis','Progress and performance review'],
 fractal:['Fractal decomposition & recursive WBS','System-of-systems integration','CPM · dependencies · critical path','Singularity / interface governance','River, capillary & feedback patterns','Cross-domain architecture'],
 sde:['Structural system alternatives','Performance-Based Design','MCDM / MCDA decision lab','Multi-objective optimisation','Reliability & uncertainty','Industrial / mining / agro-industry']
};
const $=id=>document.getElementById(id);
const safeRoute=raw=>{try{const u=new URL(raw,ROOT);return u.protocol==='https:'&&u.hostname==='m-amin-saleh-ahmadi.github.io'?u.href:null;}catch{return null;}};
const nodeTotal=n=>1+(n.children||[]).reduce((sum,c)=>sum+nodeTotal(c),0);
const routeTotal=n=>(safeRoute(n.url)?1:0)+(n.children||[]).reduce((sum,c)=>sum+routeTotal(c),0);
function treeNode(n,depth=0){
 const children=Array.isArray(n.children)?n.children:[],kind=String(n.kind||'node').toLowerCase().replace(/[^a-z0-9-]/g,'-'),label=esc(n.label||n.id||'Unnamed node'),url=safeRoute(n.url),repo=esc(n.repository||n.source_repository||''),status=esc(n.status||'registered');
 if(children.length){
  const open=depth===0&&kind==='trunk'?' open':'';
  return '<li class="ft-node ft-kind-'+kind+'" data-node-search="'+esc((n.label||'')+' '+(n.description||'')+' '+repo).toLowerCase()+'"><details'+open+'><summary>'+(url?'<a class="ft-node-label ft-node-label-link" href="'+esc(url)+'">'+label+' ↗</a>':'<span class="ft-node-label">'+label+'</span>')+'<span class="ft-node-kind">'+esc(kind.replace(/-/g,' '))+'</span><span class="ft-node-kind">'+children.length+' branches</span></summary><div class="ft-node-meta">'+(repo?'<small>'+repo+'</small>':'')+(url?'<a class="ft-node-link" href="'+esc(url)+'">Open branch ↗</a>':'')+'<span>'+status+'</span></div><ul class="ft-tree-list">'+children.map(c=>treeNode(c,depth+1)).join('')+'</ul></details></li>';
 }
 return '<li class="ft-node ft-kind-'+kind+'" data-node-search="'+esc((n.label||'')+' '+(n.description||'')+' '+repo).toLowerCase()+'"><div class="ft-leaf-row"><span>'+label+'</span><span class="ft-node-kind">'+esc(kind.replace(/-/g,' '))+'</span>'+(url?'<a class="ft-node-link" href="'+esc(url)+'">Open ↗</a>':'<span class="ft-node-kind">'+status+'</span>')+'</div></li>';
}
function renderTree(tree){
 const host=$('fractal-live-tree');if(!host||!tree?.root)return;
 const root=tree.root,children=root.children||[],rootUrl=safeRoute(root.url);
 host.innerHTML='<div class="ft-root-card"><span class="ft-root-icon">M</span><div class="ft-root-copy"><small>ROOT · CANONICAL IDENTITY</small><strong>'+esc(root.label||'M.A.S.A. Fractal Core')+'</strong><p>'+esc(root.description||'Governance, integration, specialist engineering and research.')+'</p></div>'+(rootUrl?'<a class="ft-root-link" href="'+esc(rootUrl)+'">Open root ↗</a>':'')+'</div><ul class="ft-tree-list ft-root-list">'+children.map(n=>treeNode(n,0)).join('')+'</ul>';
 const nodes=nodeTotal(root),routes=routeTotal(root);
 const note=document.querySelector('.ft-tree-note');if(note)note.textContent=nodes.toLocaleString()+' registered nodes · '+routes.toLocaleString()+' directly linked routes · source: data/network-tree.json. Expand branches to navigate to specialist pages and tools.';
}
function filterTree(q){
 const host=$('fractal-live-tree');if(!host)return;
 const query=q.trim().toLowerCase(),items=[...host.querySelectorAll('.ft-node')];
 if(!query){items.forEach(li=>li.hidden=false);return;}
 for(let i=items.length-1;i>=0;i--){
  const li=items[i],own=(li.dataset.nodeSearch||li.textContent).toLowerCase(),children=[...li.querySelectorAll(':scope > details > ul > li')],childVisible=children.some(c=>!c.hidden);
  li.hidden=!own.includes(query)&&!childVisible;
  if(childVisible){const d=li.querySelector(':scope > details');if(d)d.open=true;}
 }
}

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fallbackRepos=[
 {repository:'m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io',visibility:'public',role:'Canonical GitHub Pages root',site_url:ROOT},
 {repository:'m-amin-saleh-ahmadi/R-D',visibility:'public',role:'Research & Development',site_url:ROOT+'R-D/'},
 {repository:'m-amin-saleh-ahmadi/Risk',visibility:'public',role:'Risk & Decision Science',site_url:ROOT+'Risk/'},
 {repository:'m-amin-saleh-ahmadi/MHRP',visibility:'public',role:'Multi-Hazard Risk Planning',site_url:ROOT+'MHRP/'},
 {repository:'m-amin-saleh-ahmadi/QC',visibility:'public',role:'Coatings & inspection QC',site_url:ROOT+'QC/'},
 {repository:'m-amin-saleh-ahmadi/CEE',visibility:'public',role:'Civil engineering examinations',site_url:ROOT+'CEE/'},
 {repository:'m-amin-saleh-ahmadi/masa-engineering-platform',visibility:'private',role:'Private prototype; not a public website'},
 {repository:'m-amin-saleh-ahmadi/n8n-automation',visibility:'private',role:'Private automation template; not a public website'},
 {repository:'m-amin-saleh-ahmadi/m-amin-saleh-ahmadi',visibility:'public',role:'Reserved empty repository'},
 {repository:'m-amin-saleh-ahmadi/m-amin-saleh-ahmadi-github.io',visibility:'public',role:'Reserved empty legacy-looking repository'}
];
function renderSites(reg){
 const host=$('fractal-sites');const sites=reg.sites||[];
 host.innerHTML=sites.filter(s=>s.id!=='main').map(s=>{
 const t=tools[s.id]||['Registered pages and domain-specific methods','See the recursive route tree'];
 const repo=esc(s.repository||'');const rawUrl=safeRoute(s.url)||ROOT;const url=esc(rawUrl);
 const branch=ROOT+'network/site-fractal.html?site='+encodeURIComponent(s.id);
 return '<article class="fractal-site-card" data-search="'+esc([s.name,s.short,s.scope,...(s.tags||[]),...t].join(' ').toLowerCase())+'"><div class="fractal-site-top"><span class="fractal-site-code">'+esc(s.short||s.id)+'</span><div><h3><a class="fractal-site-title-link" href="'+url+'">'+esc(s.name)+' ↗</a></h3><small>'+repo+'</small></div></div><p>'+esc(s.scope)+'</p><div class="fractal-tool-list">'+t.map(x=>'<a href="'+url+'" title="Open '+esc(s.name)+' to access this tool">'+esc(x)+' ↗</a>').join('')+'</div><div class="fractal-site-links"><a href="'+url+'">Open website ↗</a><a class="secondary" href="'+esc(branch)+'">Explore its fractal tree ↗</a></div></article>';
 }).join('');
 const publicCount=sites.filter(s=>s.id!=='main').length+1;
 $('fractal-stats').innerHTML='<span>'+publicCount+' public website nodes</span><span>'+(reg.capabilities||[]).length+' shared capability leaves</span><span>'+(reg.social_channels||[]).length+' registered social / publishing channels</span><span>Independent specialist repositories · GitHub Pages</span>';
}
function renderCapabilities(reg){
 const host=$('fractal-capabilities');host.innerHTML=(reg.capabilities||[]).map(c=>'<a class="fractal-capability" href="'+esc(c.url)+'"><strong>'+esc(c.name)+'</strong><p>'+esc(c.scope)+'</p><small>'+esc((c.tags||[]).slice(0,5).join(' · '))+' ↗</small></a>').join('');
}
function renderSocial(reg){
 const host=$('fractal-social');host.innerHTML=(reg.social_channels||[]).map(c=>'<a class="fractal-social-card" href="'+esc(c.url)+'" target="_blank" rel="noopener noreferrer" data-search="'+esc([c.name,c.platform,c.brand,c.scope].join(' ').toLowerCase())+'"><strong>'+esc(c.name)+'</strong><span>'+esc(c.scope)+'</span><small>'+esc(c.write_readiness||'Profile link')+'</small></a>').join('');
}
function renderRepos(reg){
 const list=reg.repository_catalog||fallbackRepos;
 $('fractal-repositories').innerHTML=list.map(r=>'<div class="fractal-repo"><strong>'+esc(r.repository)+'</strong><small>'+esc((r.visibility||'unknown').toUpperCase()+' · '+(r.role||r.status||'repository'))+'<br>'+esc(r.note||r.site_url||'Catalogued source repository')+'</small>'+(r.site_url?'<a href="'+esc(r.site_url)+'">Open public site ↗</a>':'<a href="https://github.com/'+esc(r.repository)+'" target="_blank" rel="noopener">Repository access ↗</a>')+'</div>').join('');
}
function filter(q){
 q=q.trim().toLowerCase();
 document.querySelectorAll('.fractal-site-card,.fractal-social-card,.fractal-capability').forEach(el=>{
 const hay=(el.dataset.search||el.textContent).toLowerCase();el.hidden=!!q&&!hay.includes(q);
 });
}
async function init(){
 try{
 const [r,t]=await Promise.all([fetch('data/network-registry.json',{cache:'no-cache'}),fetch('data/network-tree.json',{cache:'no-cache'})]);
 if(!r.ok||!t.ok)throw Error('Network registry or recursive tree unavailable');
 const [reg,tree]=await Promise.all([r.json(),t.json()]);renderSites(reg);renderCapabilities(reg);renderSocial(reg);renderRepos(reg);renderTree(tree);
 }catch(e){console.warn('Fractal registry fallback:',e);renderSites({sites:[{id:'rd',name:'R&D',short:'R&D',repository:'m-amin-saleh-ahmadi/R-D',url:ROOT+'R-D/',scope:'Research, hydrology, geospatial science and computational modelling',tags:[]},{id:'risk',name:'Risk',short:'Risk',repository:'m-amin-saleh-ahmadi/Risk',url:ROOT+'Risk/',scope:'Probabilistic risk, uncertainty and decision support',tags:[]},{id:'mhrp',name:'MHRP',short:'MHRP',repository:'m-amin-saleh-ahmadi/MHRP',url:ROOT+'MHRP/',scope:'Multi-hazard risk planning and resilience',tags:[]},{id:'qc',name:'QC',short:'QC',repository:'m-amin-saleh-ahmadi/QC',url:ROOT+'QC/',scope:'Coatings, blasting and inspection',tags:[]},{id:'cee',name:'CEE',short:'CEE',repository:'m-amin-saleh-ahmadi/CEE',url:ROOT+'CEE/',scope:'Civil engineering exams',tags:[]},{id:'fractal',name:'Fractal',short:'Fractal',repository:'m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io',url:ROOT+'Fractal/',scope:'Fractal systems engineering',tags:[]},{id:'sde',name:'Structural Design & Engineering Intelligence',short:'SDE',repository:'m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io',url:ROOT+'SDE/',scope:'Performance-based structural design, industrial and mining systems, project workflow, PBD acceptance, load take-off and multi-criteria decision intelligence',tags:[]}]});renderTree({root:{label:'M.A.S.A. Fractal Core',description:'Canonical engineering and research network',url:ROOT,children:[{id:'trunk',kind:'trunk',label:'Integration trunk',children:[{id:'identity',kind:'stem',label:'Shared identity and navigation'},{id:'contracts',kind:'stem',label:'Interoperability and data contracts'}]},{id:'research',kind:'domain',label:'Science and research',children:[{id:'rd',kind:'site',label:'R&D',url:ROOT+'R-D/'},{id:'risk',kind:'site',label:'Risk',url:ROOT+'Risk/'},{id:'mhrp',kind:'site',label:'MHRP',url:ROOT+'MHRP/'}]},{id:'engineering',kind:'domain',label:'Engineering and professional tools',children:[{id:'qc',kind:'site',label:'QC',url:ROOT+'QC/'},{id:'cee',kind:'site',label:'CEE',url:ROOT+'CEE/'},{id:'sde',kind:'site',label:'SDE',url:ROOT+'SDE/'},{id:'fractal',kind:'workspace',label:'Fractal Systems',url:ROOT+'Fractal/'}]}]}});}
}
document.addEventListener('DOMContentLoaded',()=>{init();const f=$('fractal-filter');if(f)f.addEventListener('input',()=>{filter(f.value);filterTree(f.value);});
 document.querySelectorAll('[data-tree-action]').forEach(button=>button.addEventListener('click',()=>{const open=button.dataset.treeAction==='expand';document.querySelectorAll('#fractal-live-tree details').forEach(d=>d.open=open);}));});
})();