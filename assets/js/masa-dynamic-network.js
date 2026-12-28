(()=>{'use strict';
const ROOT='https://m-amin-saleh-ahmadi.github.io/';
const REGISTRY=ROOT+'data/network-registry.json';
const STYLE=ROOT+'assets/css/masa-dynamic-network.css';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const loadStyle=()=>{if(document.querySelector('link[data-masa-dynamic]'))return;const l=document.createElement('link');l.rel='stylesheet';l.href=STYLE;l.dataset.masaDynamic='';document.head.appendChild(l)};
const fallback={sites:[
{id:'main',name:'M.A.S.A. Portal',short:'Main',url:ROOT,scope:'Central portal and engineering knowledge network',tags:['portal','network']},
{id:'rd',name:'Research & Development',short:'R&D',url:ROOT+'R-D/',scope:'Hazard science, GIS and computational research',tags:['research','GIS','hazards']},
{id:'risk',name:'Risk & Decision Science',short:'Risk',url:ROOT+'Risk/',scope:'Probabilistic risk, uncertainty and decisions',tags:['risk','probability','decision']},
{id:'mhrp',name:'Multi-Hazard Risk Planning',short:'MHRP',url:ROOT+'MHRP/',scope:'Multi-hazard risk reduction and resilience',tags:['multi-hazard','DRR','resilience']},
{id:'qc',name:'Quality Control Engineering',short:'QC',url:ROOT+'QC/',scope:'Coatings, blasting, corrosion and inspection',tags:['coatings','blasting','AMPP']},
{id:'cee',name:'Civil Engineering Examination',short:'CEE',url:ROOT+'CEE/',scope:'Civil engineering design, supervision and execution',tags:['civil','exam','structures']},
{id:'fractal',name:'Fractal Systems Engineering',short:'Fractal',url:ROOT+'Fractal/',scope:'Systems decomposition and interdisciplinary planning',tags:['systems','WBS','CPM']}
],capabilities:[],social_channels:[]};
let data=fallback,dialog,input,list,filter='all';
const all=()=>[...(data.sites||[]).map(x=>({...x,kind:'Website'})),...(data.capabilities||[]).map(x=>({...x,kind:'Workspace'})),...(data.social_channels||[]).map(x=>({...x,name:x.name||x.platform,kind:'Social channel',tags:[x.platform,x.brand,x.write_readiness]}))];
function matches(item,q){const hay=[item.name,item.short,item.scope,...(item.tags||[])].join(' ').toLocaleLowerCase();return hay.includes(q)}
function render(){
 if(!list||!input)return;
 const q=input.value.trim().toLocaleLowerCase();
 const results=all().filter(x=>(filter==='all'||(filter==='sites'?x.kind==='Website':filter==='tools'?x.kind==='Workspace':filter==='social'?x.kind==='Social channel':true))&&(!q||matches(x,q)));
 list.innerHTML=results.length?results.map(x=>'<a class="mdn-result" href="'+esc(x.url)+'"><span class="mdn-kind">'+esc(x.kind)+'</span><span class="mdn-result-copy"><strong>'+esc(x.name)+'</strong><small>'+esc(x.scope||'')+'</small><em>'+esc((x.tags||[]).slice(0,5).join(' · '))+'</em></span><span class="mdn-arrow" aria-hidden="true">↗</span></a>').join(''):'<p class="mdn-empty">No matching workspace. Try a broader technical term.</p>';
}
function close(){if(dialog){dialog.hidden=true;document.body.classList.remove('mdn-open')}}
function open(){if(!dialog)return;dialog.hidden=false;document.body.classList.add('mdn-open');input.value='';filter='all';dialog.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter==='all')));render();input.focus()}
function init(){
 if(!document.body)return;
 loadStyle();
 const host=document.querySelector('.masa-networkbar-inner')||document.querySelector('header')||document.body;
 let trigger=document.getElementById('masa-dynamic-search');
 if(!trigger){trigger=document.createElement('button');trigger.type='button';trigger.id='masa-dynamic-search';trigger.className='mdn-trigger';trigger.innerHTML='<span aria-hidden="true">⌕</span> Search network <kbd>Ctrl K</kbd>';host.appendChild(trigger);}
 trigger.addEventListener('click',open);
 dialog=document.createElement('section');dialog.className='mdn-dialog';dialog.hidden=true;dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-label','Search M.A.S.A. network');
 dialog.innerHTML='<div class="mdn-panel"><div class="mdn-heading"><div><small>M.A.S.A. ENGINEERING INTELLIGENCE</small><h2>Search the network</h2></div><button type="button" class="mdn-close" aria-label="Close search">×</button></div><label class="mdn-input-wrap"><span aria-hidden="true">⌕</span><input type="search" autocomplete="off" placeholder="Search sites, methods, tools, topics…" aria-label="Search websites and workspaces"></label><div class="mdn-filters" role="group" aria-label="Search filters"><button type="button" data-filter="all" aria-pressed="true">All</button><button type="button" data-filter="sites" aria-pressed="false">Websites</button><button type="button" data-filter="tools" aria-pressed="false">Workspaces</button><button type="button" data-filter="social" aria-pressed="false">Social channels</button></div><div class="mdn-results" aria-live="polite"></div><div class="mdn-hint"><span>Enter opens a result</span><span>Esc closes</span></div></div>';
 document.body.appendChild(dialog);input=dialog.querySelector('input');list=dialog.querySelector('.mdn-results');
 dialog.querySelector('.mdn-close').addEventListener('click',close);
 dialog.addEventListener('click',e=>{if(e.target===dialog)close()});
 input.addEventListener('input',render);
 input.addEventListener('keydown',e=>{if(e.key==='Enter'){const first=list.querySelector('a.mdn-result');if(first){e.preventDefault();first.click()}}});
 dialog.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;dialog.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render()}));
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open()}if(e.key==='Escape'&&!dialog.hidden)close()});
 render();
}
async function start(){
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 try{const response=await fetch(REGISTRY,{cache:'no-cache'});if(response.ok){const next=await response.json();if(Array.isArray(next.sites)){data=next;if(list)render()}}}catch(_){/* local fallback keeps search usable offline */}
}
start();
})();
