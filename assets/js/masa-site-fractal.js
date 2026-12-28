
(()=>{'use strict';
const ROOT='https://m-amin-saleh-ahmadi.github.io/';
const params=new URLSearchParams(location.search);const id=params.get('site')||'rd';
const meta={
 main:{title:'M.A.S.A. Fractal Core',desc:'Canonical identity, governance, orchestration, network directory, shared services and evidence control.',url:ROOT,repo:'m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io'},
 rd:{title:'R&D · Research & Development',desc:'Multi-hazard science, hydrology, GIS/EO, computational methods, physical modelling and reproducible research.',url:ROOT+'R-D/',repo:'m-amin-saleh-ahmadi/R-D'},
 risk:{title:'Risk · Risk & Decision Science',desc:'Probabilistic and cascading risk, uncertainty, mitigation portfolios, loss analysis and decision support.',url:ROOT+'Risk/',repo:'m-amin-saleh-ahmadi/Risk'},
 mhrp:{title:'MHRP · Multi-Hazard Risk Planning',desc:'Multi-hazard risk reduction, impact pathways, resilience planning, knowledge integration and DRR.',url:ROOT+'MHRP/',repo:'m-amin-saleh-ahmadi/MHRP'},
 qc:{title:'QC · Coatings & Inspection Engineering',desc:'Protective coatings, abrasive blasting, corrosion, geometry take-off, inspection and industrial asset integrity.',url:ROOT+'QC/',repo:'m-amin-saleh-ahmadi/QC'},
 cee:{title:'CEE · Civil Engineering Examinations',desc:'Iranian Building Engineering examinations: design (محاسبات), supervision (نظارت) and execution (اجرا).',url:ROOT+'CEE/',repo:'m-amin-saleh-ahmadi/CEE'},
 fractal:{title:'Fractal · Systems Engineering',desc:'Recursive decomposition, WBS, CPM, singularity, integration architecture and interdisciplinary systems planning.',url:ROOT+'Fractal/',repo:'m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io'},
 sde:{title:'SDE · Structural Design & Engineering Intelligence',desc:'Performance-based structural design, building and industrial systems, structural optimisation and multi-criteria decision intelligence.',url:ROOT+'SDE/',repo:'m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io'}
};

const toolCatalog={
 main:[['Singular Control Hub','Federation governance, site status and orchestration','hub/'],['Bilingual Site Search','Cross-site discovery and semantic routing','hub/#search'],['Open Data & API Hub','Public datasets, source registry and API catalogues','data-hub.html'],['Research Intelligence','Papers, news and funded opportunity discovery','intelligence/'],['Autonomous Fractal Agent','Bounded decomposition and specialist routing','agent/'],['Social Intelligence Hub','Channel registry and editorial distribution governance','social/']],
 rd:[['Advanced Research Lab','Reproducible research, modelling and scientific workflows','R-D/advanced-research-lab.html'],['Computational Workbench','Numerical and computational engineering','R-D/computational-workbench.html'],['Geospatial & EO','GIS, satellite data and remote-sensing workflows','R-D/geospatial.html'],['Field Methods','Field data, observation and research protocols','R-D/field-methods.html'],['PINN / Physics-informed learning','PDE-constrained forward and inverse modelling','network/creation-tree.html#pinn'],['Statistical Learning','Regression, probabilistic inference and calibration','network/creation-tree.html#statistical-learning']],
 risk:[['Advanced Risk Lab','Probabilistic and multi-hazard risk analysis','Risk/advanced-risk-lab.html'],['Decision Lab','MCDA, alternatives and decision support','Risk/decision-lab.html'],['Spatial Decision Workbench','Spatial criteria and site suitability','Risk/spatial-decision-workbench.html'],['Van Westen Risk Studio','Hazard, exposure, vulnerability and risk workflow','Risk/van-westen-risk-studio.html'],['RiskChanges','Spatial risk and resilience engine','riskchanges/']],
 mhrp:[['Methodology Lab','Multi-hazard risk planning methodology','MHRP/methodology-lab.html'],['Planning Guide','Risk-informed planning and resilience pathways','MHRP/mhrp-planning-guide.html'],['Advanced Resilience Lab','Resilience assessment and recovery pathways','MHRP/advanced-resilience-lab.html'],['Scientific Tools','Planning and calculation tool collection','MHRP/tools/'],['Knowledge Base','DRR and multi-hazard knowledge integration','MHRP/mhrp-knowledge-base.html']],
 qc:[['Advanced Coatings Lab','Coating system design and technical calculations','QC/advanced-coatings-lab.html'],['Geometry Take-off','Paintable area and component geometry','QC/geometry-coating.html'],['Engineering Calculators','DFT/WFT, consumption and engineering calculations','QC/engineering-calculators.html'],['Inspection Manual','Surface preparation, coating inspection and acceptance','QC/coating-inspection-manual.html'],['Coating Science Lab','Materials, defects and performance','QC/coating-science-lab.html']],
 cee:[['Advanced Civil Lab','Engineering learning and exam practice','CEE/advanced-civil-lab.html'],['Timed Exam & Learning','Design, supervision and execution exam pathways','CEE/'],['Calculators','Civil engineering formula and calculation tools','CEE/calculators.html'],['Worked Examples','Stepwise solutions and engineering reasoning','CEE/worked-examples.html'],['Technical Guide','Codes, standards and equations','CEE/guide.html']],
 fractal:[['Systems Workbench','Recursive WBS, system boundaries and integration','systems-workbench.html'],['Fractal Creation Tree','Tree, river, capillary and feedback architecture','network/creation-tree.html'],['Repository & Network Tree','Repository and website topology','network/tree.html'],['Network Map','Interactive site and social network map','network/'],['Singular Control Hub','Governed cross-domain coordination','hub/']],
 sde:[['Structural Design Portal','Performance-based structural design and lifecycle workflow','SDE/'],['Stage-gated Project Workflow','Project brief, design basis, site hazards, analysis, delivery and lifecycle record','SDE/project-workflow.html'],['Advanced Structural Decision Laboratory','Nine MCDA methods, AHP, feasibility gates, Pareto and sensitivity','SDE/decision-lab.html'],['PBD Acceptance Matrix','Performance states, EDPs, numeric limits and evidence register','SDE/performance-matrix.html'],['Preliminary Load Take-off','Tributary area, characteristic actions and user-defined factors','SDE/load-takeoff.html'],['Structural Mechanics Laboratory','Beam response, Euler column buckling and section properties','SDE/mechanics-lab.html'],['SDE Learning Profile','Structural response, reliability, durability and lifecycle physics-plugin routing','SDE/data/learning-profile.json'],['Fractal Engineering Agent','Route structural engineering tasks to the SDE specialist skill','agent/'],['Research & Standards Intelligence','Research, standards and opportunity discovery','daily-research-news.html'],['Scientific Data & API Hub','Open scientific datasets and public API catalogue','data-hub.html'],['Integrated Engineering Calculation Lab','Shared engineering equations, calculations and worked examples','engineering-lab.html'],['Open Scientific API Lab','Reproducible public API integrations and data workflows','open-data-api-lab.html'],['Structural System Catalogue','Building, industrial, mining and agro-industrial systems','SDE/structural-systems.html'],['Performance-Based Design','Performance objectives, response metrics and acceptance','SDE/performance-based-design.html'],['MCDA & Multi-objective Methods','Preference modelling, ranking, optimisation and robustness','SDE/decision-methods.html'],['Industrial Structures','Factories, process plants, mines and agro-industry','SDE/industrial-structures.html'],['Lifecycle Engineering','Durability, inspection, QA/QC and asset operation','SDE/lifecycle-engineering.html']]
};

const fallback={
 fractal:[{id:'systems-workbench',label:'Systems Workbench',kind:'page',description:'System decomposition, interfaces, work packages and planning.',url:ROOT+'systems-workbench.html'},{id:'fractal-create',label:'Fractal Creation Tree',kind:'page',description:'Recursive network topology, river and capillary patterns.',url:ROOT+'network/creation-tree.html'},{id:'network-map',label:'Fractal Network Map',kind:'page',description:'Sites, repositories and social channels.',url:ROOT+'network/'},{id:'singular-hub',label:'Singular Control Hub',kind:'page',description:'Governed orchestration, registry and cross-domain search.',url:ROOT+'hub/'}]
};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const title=document.getElementById('sf-title'),desc=document.getElementById('sf-description'),treeHost=document.getElementById('sf-tree');
function find(n,key){if(!n)return null;if(n.id===key)return n;for(const c of n.children||[]){const x=find(c,key);if(x)return x;}return null;}
function baseFor(repo){
 if(!repo)return ROOT;
 const slug=repo.split('/').pop();
 if(slug==='m-amin-saleh-ahmadi.github.io')return ROOT;
 return ROOT+slug+'/';
}
function urlFor(n,repo){
 if(n.url&&/^https?:\/\//.test(n.url)&&!n.path)return n.url;
 if(n.path)return baseFor(n.source_repository||repo)+n.path.replace(/^\/+/,'');
 return n.url||'';
}
function nodeHtml(n,repo,depth){
 const children=n.children||[];const href=urlFor(n,repo);const isPage=n.kind==='page'||(!children.length&&href);
 if(isPage)return '<div class="sf-leaf"><div><strong>'+esc(n.label||n.id)+'</strong><p>'+esc(n.description||'Registered specialist route')+'</p></div>'+(href?'<a href="'+esc(href)+'">Open page ↗</a>':'<span class="sf-count">Registered</span>')+'</div>';
 const inner=children.map(c=>nodeHtml(c,repo,depth+1)).join('');
 return '<details class="sf-node" '+(depth===0?'open':'')+'><summary>'+esc(n.label||n.id)+'<small>'+esc(n.description||n.kind||'Recursive branch')+' · '+children.length+' subnodes</small></summary><div class="sf-children">'+(inner||'<div class="sf-empty">No registered child routes in the canonical tree yet. Add route records to data/network-tree.json to expose this branch.</div>')+'</div></details>';
}
async function init(){
 const m=meta[id]||meta.rd;title.textContent=m.title;desc.textContent=m.desc;
 document.getElementById('sf-actions').innerHTML='<a href="'+esc(m.url)+'">Open live website ↗</a><a href="https://github.com/'+esc(m.repo)+'" target="_blank" rel="noopener">Source repository ↗</a><a href="../network/tree.html">Full network tree ↗</a>';

 const toolsHost=document.getElementById('sf-tools');
 toolsHost.innerHTML=(toolCatalog[id]||[]).map(t=>'<a class="sf-tool-card" href="'+esc(ROOT+t[2])+'"><strong>'+esc(t[0])+'</strong><small>'+esc(t[1])+'</small><span>Open tool / branch ↗</span></a>').join('');

 try{
 const res=await fetch('../data/network-tree.json',{cache:'no-cache'});if(!res.ok)throw Error('Network tree request failed');const data=await res.json();
 let node=id==='main'?data.root:find(data.root,id);
 if((!node||!(node.children||[]).length)&&fallback[id])node={id:id,label:m.title,description:m.desc,children:fallback[id]};
 if(!node)throw Error('No matching branch in canonical network tree');
 const branches=id==='main'?(node.children||[]):(node.children||[]);
 treeHost.innerHTML=branches.map(n=>nodeHtml(n,m.repo,0)).join('')||'<div class="sf-empty">This branch has no registered descendants yet. Its public website remains available from the link above.</div>';
 }catch(e){treeHost.innerHTML='<div class="sf-empty">Could not load the canonical tree: '+esc(e.message)+'. Open the website directly or inspect the <a href="../data/network-tree.json">network tree JSON</a>.</div>';}
}
document.addEventListener('DOMContentLoaded',()=>{init();document.getElementById('sf-filter').addEventListener('input',e=>{const q=e.target.value.toLowerCase();document.querySelectorAll('.sf-node,.sf-leaf').forEach(el=>{el.hidden=!!q&&!el.textContent.toLowerCase().includes(q);if(q&&el.classList.contains('sf-node'))el.open=true;});});});
})();