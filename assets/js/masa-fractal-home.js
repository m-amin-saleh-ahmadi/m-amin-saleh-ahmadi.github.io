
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
 const repo=esc(s.repository||'');const url=esc(s.url||'#');
 const branch=ROOT+'network/site-fractal.html?site='+encodeURIComponent(s.id);
 return '<article class="fractal-site-card" data-search="'+esc([s.name,s.short,s.scope,...(s.tags||[]),...t].join(' ').toLowerCase())+'"><div class="fractal-site-top"><span class="fractal-site-code">'+esc(s.short||s.id)+'</span><div><h3>'+esc(s.name)+'</h3><small>'+repo+'</small></div></div><p>'+esc(s.scope)+'</p><div class="fractal-tool-list">'+t.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div><div class="fractal-site-links"><a href="'+url+'">Open website ↗</a><a class="secondary" href="'+esc(branch)+'">Explore its fractal tree ↗</a></div></article>';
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
 if(!r.ok||!t.ok)throw Error('Network registry unavailable');
 const reg=await r.json();renderSites(reg);renderCapabilities(reg);renderSocial(reg);renderRepos(reg);
 }catch(e){console.warn('Fractal registry fallback:',e);renderSites({sites:[{id:'rd',name:'R&D',short:'R&D',repository:'m-amin-saleh-ahmadi/R-D',url:ROOT+'R-D/',scope:'Research, hydrology, geospatial science and computational modelling',tags:[]},{id:'risk',name:'Risk',short:'Risk',repository:'m-amin-saleh-ahmadi/Risk',url:ROOT+'Risk/',scope:'Probabilistic risk, uncertainty and decision support',tags:[]},{id:'mhrp',name:'MHRP',short:'MHRP',repository:'m-amin-saleh-ahmadi/MHRP',url:ROOT+'MHRP/',scope:'Multi-hazard risk planning and resilience',tags:[]},{id:'qc',name:'QC',short:'QC',repository:'m-amin-saleh-ahmadi/QC',url:ROOT+'QC/',scope:'Coatings, blasting and inspection',tags:[]},{id:'cee',name:'CEE',short:'CEE',repository:'m-amin-saleh-ahmadi/CEE',url:ROOT+'CEE/',scope:'Civil engineering exams',tags:[]},{id:'fractal',name:'Fractal',short:'Fractal',repository:'m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io',url:ROOT+'Fractal/',scope:'Fractal systems engineering',tags:[]},{id:'sde',name:'Structural Design & Engineering Intelligence',short:'SDE',repository:'m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io',url:ROOT+'SDE/',scope:'Performance-based structural design, industrial and mining systems, project workflow, PBD acceptance, load take-off and multi-criteria decision intelligence',tags:[]}]});}
}
document.addEventListener('DOMContentLoaded',()=>{init();const f=$('fractal-filter');if(f)f.addEventListener('input',()=>filter(f.value));});
})();