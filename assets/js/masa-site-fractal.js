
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
 fractal:{title:'Fractal · Systems Engineering',desc:'Recursive decomposition, WBS, CPM, singularity, integration architecture and interdisciplinary systems planning.',url:ROOT+'Fractal/',repo:'m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io'}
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
 try{
 const res=await fetch(ROOT+'data/network-tree.json',{cache:'no-cache'});if(!res.ok)throw Error('Network tree request failed');const data=await res.json();
 let node=id==='main'?data.root:find(data.root,id);
 if((!node||!(node.children||[]).length)&&fallback[id])node={id:id,label:m.title,description:m.desc,children:fallback[id]};
 if(!node)throw Error('No matching branch in canonical network tree');
 const branches=id==='main'?(node.children||[]):(node.children||[]);
 treeHost.innerHTML=branches.map(n=>nodeHtml(n,m.repo,0)).join('')||'<div class="sf-empty">This branch has no registered descendants yet. Its public website remains available from the link above.</div>';
 }catch(e){treeHost.innerHTML='<div class="sf-empty">Could not load the canonical tree: '+esc(e.message)+'. Open the website directly or inspect the <a href="../data/network-tree.json">network tree JSON</a>.</div>';}
}
document.addEventListener('DOMContentLoaded',()=>{init();document.getElementById('sf-filter').addEventListener('input',e=>{const q=e.target.value.toLowerCase();document.querySelectorAll('.sf-node,.sf-leaf').forEach(el=>{el.hidden=!!q&&!el.textContent.toLowerCase().includes(q);if(q&&el.classList.contains('sf-node'))el.open=true;});});});
})();