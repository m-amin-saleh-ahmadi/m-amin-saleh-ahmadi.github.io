(()=>{'use strict';
const root='https://m-amin-saleh-ahmadi.github.io/';
const websites=[
 {title:'M.A.S.A. Portal',url:root,icon:'⌂',desc:'Central gateway to the engineering and research website network.'},
 {title:'Singular Control Hub',url:root+'hub/',icon:'◎',desc:'Central control plane for all specialist sites, scientific sources, API health and research intelligence.'},
 {title:'Daily Research Brief',url:root+'daily-research-news.html',icon:'◷',desc:'Peer-reviewed research, standards updates and verified academic opportunities.'},
 {title:'Fractal Social Intelligence Hub',url:root+'social/',icon:'◎',desc:'Canonical content, platform adapters, brand routing and publication governance.'},
 {title:'Live Research & Opportunity Search',url:root+'intelligence/',icon:'⌕',desc:'12-hour research, specialist news, funded postgraduate leads and career discovery.'},
 {title:'Social & Network Control Center',url:root+'social/control-center.html',icon:'⚙',desc:'Account readiness, approvals and operational controls.'},
 {title:'Network Map',url:root+'network/',icon:'⌘',desc:'Interactive map of all specialist websites, brands and social platform branches.'},
 {title:'Fractal Relationship Explorer',url:root+'network/relations.html',icon:'⤳',desc:'Interactive graph of curated relationships between specialist websites and shared capabilities.'},
 {title:'Fractal Website & Repository Tree',url:root+'network/tree.html',icon:'⌘',desc:'Recursive tree of public sites, private infrastructure and reserved repositories.'},
 {title:'12-hour Research Intelligence',url:root+'intelligence/',icon:'◷',desc:'Searchable research articles, news, funding and career leads.'},
 {title:'R-D · Research & Development',url:root+'R-D/',icon:'⌘',desc:'Multi-hazard research, resilience, GIS and disaster engineering.'},
 {title:'Risk · Risk Planning',url:root+'Risk/',icon:'◈',desc:'Physics-informed analysis, cascading risk and decision support.'},
 {title:'QC · Quality Control',url:root+'QC/',icon:'✓',desc:'Coating inspection, corrosion and industrial quality control.'},
 {title:'CEE · Civil Engineering Exam',url:root+'CEE/',icon:'▤',desc:'Civil engineering exam preparation and mock examinations.'},
 {title:'MHRP · Multi-Hazard Risk Planning',url:root+'MHRP/',icon:'◎',desc:'Knowledge, technology, data and impact for multi-hazard risk reduction.'},
 {title:'Fractal · Systems Engineering Network',url:root+'Fractal/',icon:'⌘',desc:'Recursive problem decomposition, interdisciplinary integration, planning, scheduling and specialist knowledge exchange.'},
 {title:'Open Data & API Hub',url:root+'data-hub.html',icon:'⌗',desc:'Catalogue of public hazard and GIS datasets and APIs.'}
];

const fractalTree={title:'M.A.S.A. · Engineering Intelligence',url:root,children:[
 {title:'Research & systems science',url:root+'R-D/',children:[
  {title:'R&D · Research & Development',url:root+'R-D/'},
  {title:'Risk · Risk & decision science',url:root+'Risk/'},
  {title:'MHRP · Multi-Hazard Risk Planning',url:root+'MHRP/'},
  {title:'Fractal · Systems engineering',url:root+'Fractal/'}
 ]},
 {title:'Applied engineering & professional practice',url:root+'QC/',children:[
  {title:'QC · Coatings, blasting & inspection',url:root+'QC/'},
  {title:'CEE · Civil Engineering Exams',url:root+'CEE/'}
 ]},
 {title:'Data, software & knowledge infrastructure',url:root+'data-hub.html',children:[
  {title:'Daily Research & Engineering Brief',url:root+'daily-research-news.html'},
  {title:'Live Research & Opportunity Search · 12-hour refresh',url:root+'intelligence/'},
  {title:'Singular Control Hub · site and source orchestration',url:root+'hub/'},
  {title:'Research updates · Atom feed',url:root+'daily-research-feed.xml'},
  {title:'Open Data & API Hub',url:root+'data-hub.html'},
  {title:'Fractal Relationship Explorer',url:root+'network/relations.html'},
  {title:'Integrated Engineering Lab',url:root+'engineering-lab.html'},
  {title:'Scientific Data Hub',url:root+'data-hub-science.html'},
  {title:'Open Scientific API Lab',url:root+'open-data-api-lab.html'}
 ]},
 {title:'GitHub source repositories',url:'https://github.com/m-amin-saleh-ahmadi',children:[
  {title:'Main portal · source',url:'https://github.com/m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io'},
  {title:'R-D · source',url:'https://github.com/m-amin-saleh-ahmadi/R-D'},
  {title:'Risk · source',url:'https://github.com/m-amin-saleh-ahmadi/Risk'},
  {title:'QC · source',url:'https://github.com/m-amin-saleh-ahmadi/QC'},
  {title:'CEE · source',url:'https://github.com/m-amin-saleh-ahmadi/CEE'},
  {title:'MHRP · source',url:'https://github.com/m-amin-saleh-ahmadi/MHRP'},
  {title:'Fractal · source folder',url:'https://github.com/m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io/tree/main/Fractal'}
 ]},
 {title:'Social brands & editorial orchestration',url:root+'social/',children:[
  {title:'Fractal Social Intelligence Hub',url:root+'social/'},
  {title:'Unified Control Center',url:root+'social/control-center.html'},
  {title:'Research Intelligence Digest',url:root+'social/intelligence.html'},
  {title:'Disasters Engineering · DRR, research & SHM',url:'https://www.instagram.com/disasters.engineering/'},
  {title:'Telegram · Disaster Engineering',url:'https://t.me/disaster_engineering'},
  {title:'Telegram · Rehabilitation / SHM',url:'https://t.me/rehabillation'},
  {title:'Instagram · Disasters Engineering',url:'https://www.instagram.com/disasters.engineering/'},
  {title:'Instagram · M.A.S.A. QC',url:'https://www.instagram.com/m.a.s.a.qc/'},
  {title:'TikTok · Disasters Engineering',url:'https://www.tiktok.com/@Disasters_Engineering'},
  {title:'YouTube · Mohammad Amin Saleh Ahmadi',url:'https://www.youtube.com/@mohammad.amin.saleh.ahmadi'},
  {title:'Mastodon · Disasters',url:'https://techhub.social/@Disasters'},
  {title:'Substack · Disaster Engineering',url:'https://substack.com/profile/121726981'},
  {title:'Bluesky · Disasters Engineering',url:'https://bsky.app/profile/disasters.bsky.social'},
  {title:'CEE · civil engineering education',url:root+'CEE/'}
 ]},
 {title:'Professional identity & public channels',url:'https://github.com/m-amin-saleh-ahmadi',children:[
  {title:'GitHub · Source repositories',url:'https://github.com/m-amin-saleh-ahmadi'},
  {title:'LinkedIn · Professional profile',url:'https://ir.linkedin.com/in/mohammad-amin-saleh-ahmadi-681a10a7'},
  {title:'Telegram · Disaster Engineering',url:'https://t.me/disaster_engineering'},
  {title:'Telegram · Rehabilitation',url:'https://t.me/rehabillation'},
  {title:'Instagram · Disasters Engineering',url:'https://www.instagram.com/disasters.engineering/'},
  {title:'Instagram · M.A.S.A. QC',url:'https://www.instagram.com/m.a.s.a.qc/'},
  {title:'TikTok · Disasters Engineering',url:'https://www.tiktok.com/@Disasters_Engineering'},
  {title:'YouTube · Mohammad Amin Saleh Ahmadi',url:'https://www.youtube.com/@mohammad.amin.saleh.ahmadi'},
  {title:'Mastodon · Disasters',url:'https://techhub.social/@Disasters'},
  {title:'Substack · Disaster Engineering',url:'https://substack.com/profile/121726981'},
  {title:'Bluesky · Disasters Engineering',url:'https://bsky.app/profile/disasters.bsky.social'}
 ]}
]};
const FOOTER_TAGS=new Set(['a','div','footer','h3','li','nav','p','section','small','span','strong','ul']);
const el=(tag,cls,text)=>{if(!FOOTER_TAGS.has(tag))throw new Error('Unapproved footer element: '+tag);const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=String(text);return x;};
const ALLOWED_LINK_HOSTS=new Set(['m-amin-saleh-ahmadi.github.io','instagram.com','www.instagram.com','t.me','bsky.app','youtube.com','www.youtube.com','linkedin.com','ir.linkedin.com','techhub.social','substack.com','www.substack.com','github.com','tiktok.com','www.tiktok.com','researchgate.net','tehran.academia.edu','es.slideshare.net']);
const anchor=(href,text,cls)=>{const a=el('a',cls,text);try{const u=new URL(String(href),root);if(u.protocol==='https:'&&ALLOWED_LINK_HOSTS.has(u.hostname.toLowerCase()))a.href=u.href;else a.href=root;}catch{a.href=root;}return a;};
function treeNode(n){const li=el('li','mf-tree-node');li.appendChild(anchor(n.url,n.title));if(n.children&&n.children.length){const ul=el('ul');n.children.forEach(c=>ul.appendChild(treeNode(c)));li.appendChild(ul);}return li;}
function brandIcon(k){const wrap=el('span','mf-icon-wrap');const fallback=el('span','mf-icon-fallback',String(k).slice(0,2).toUpperCase());fallback.setAttribute('aria-hidden','true');wrap.append(fallback);return wrap;}
function siteCard(x){const a=anchor(x.url,'','mf-site-card');a.append(el('span','mf-site-symbol',x.icon));const copy=el('span','mf-site-copy');copy.append(el('strong','',x.title),el('small','',x.desc));a.append(copy,el('span','mf-site-arrow','↗'));return a;}


const tools=[
 {title:'Integrated Engineering Lab',url:root+'engineering-lab.html',icon:'∑',desc:'Risk calculations, equations and engineering examples.'},
 {title:'Engineering Calculators',url:root+'engineering-calculators-advanced.html',icon:'∑',desc:'Structural, hydraulic, hydrologic, coating, SHM, thermal and probabilistic calculation modules.'},
 {title:'Engineering Calculators · Structural, hydraulic, QC & SHM',url:root+'engineering-calculators-advanced.html',icon:'∑',desc:'Twelve SI-first calculation families with numerical QA, transparent equations and method limits.'},
 {title:'R-D Field Methods',url:root+'R-D/field-methods.html',icon:'⌁',desc:'Rainfall–runoff modelling, methodology and unit checks.'},
 {title:'Risk Decision Lab',url:root+'Risk/decision-lab.html',icon:'◈',desc:'Economic appraisal of risk reduction and scenarios.'},
 {title:'QC Coating Science Lab',url:root+'QC/coating-science-lab.html',icon:'✓',desc:'Coating consumption, WFT/DFT and dew-point calculations.'},
 {title:'CEE Worked Examples',url:root+'CEE/worked-examples.html',icon:'▤',desc:'Beam analysis, support reactions, bending moments and deflection.'},
 {title:'MHRP Methodology Lab',url:root+'MHRP/methodology-lab.html',icon:'◎',desc:'Risk-reduction indicators and the pathway from knowledge to impact.'},
 {title:'Risk-to-Action',url:root+'platform/',icon:'◎',desc:'Turning risk assessment into action.'},
 {title:'Fractal Planning Workspace',url:root+'Fractal/',icon:'⌘',desc:'Root-cause analysis, methods sequencing, WBS, CPM scheduling and knowledge exchange.'},
 {title:'RiskChanges GIS',url:root+'riskchanges/',icon:'⌖',desc:'Geospatial workspace for risk-change analysis.'},
 {title:'Scientific Data Hub',url:root+'data-hub-science.html',icon:'∑',desc:'Scientific methods, equations and worked examples.'},
 {title:'Daily Research & Engineering Brief',url:root+'daily-research-news.html',icon:'◷',desc:'Latest peer-reviewed research, standards and academic opportunities.'},
 {title:'Open Scientific API Lab',url:root+'open-data-api-lab.html',icon:'⌗',desc:'Six reproducible public API integrations and research workflows.'},
 {title:'Scientific Library · MHRP',url:root+'MHRP/library/',icon:'▦',desc:'Library of multi-hazard references and methods.'},
 {title:'Social Intelligence & Publishing Hub',url:root+'social/',icon:'◎',desc:'Platform-neutral editorial core and content routing.'},
 {title:'Unified Control Center',url:root+'social/control-center.html',icon:'⚙',desc:'Operational controls and platform readiness.'},
 {title:'Research Intelligence Digest',url:root+'social/intelligence.html',icon:'◷',desc:'Daily research, software, hardware and opportunities.'},
 {title:'Network Map',url:root+'network/',icon:'⌘',desc:'Fractal graph of sites, brands and channels.'},
 {title:'Fractal Relationship Explorer',url:root+'network/relations.html',icon:'⤳',desc:'Curated cross-site relationships and specialist pathways.'}
];
const groups=[
 {title:'Social channels',links:[
  ['Telegram · Disaster Engineering','https://t.me/disaster_engineering','telegram'],
  ['Telegram · Rehabilitation','https://t.me/rehabillation','telegram'],
  ['Instagram · Disasters Engineering','https://www.instagram.com/disasters.engineering/','instagram'],
  ['Instagram · M.A.S.A. QC','https://www.instagram.com/m.a.s.a.qc/','instagram'],
  ['TikTok · Disasters Engineering','https://www.tiktok.com/@Disasters_Engineering','tiktok'],
  ['YouTube','https://www.youtube.com/@mohammad.amin.saleh.ahmadi','youtube'],
  ['Mastodon','https://techhub.social/@Disasters','mastodon'],
  ['Substack','https://substack.com/profile/121726981','substack'],
  ['Bluesky · Disasters Engineering','https://bsky.app/profile/disasters.bsky.social','bluesky'],
  ['Bluesky · Disasters Engineering','https://bsky.app/profile/disasters.bsky.social','bluesky']
 ]},
 {title:'Professional profiles',links:[
  ['GitHub','https://github.com/m-amin-saleh-ahmadi','github'],
  ['LinkedIn','https://ir.linkedin.com/in/mohammad-amin-saleh-ahmadi-681a10a7','linkedin'],
  ['ResearchGate','https://www.researchgate.net/profile/Mohammad_Amin_Saleh_Ahmadi','researchgate'],
  ['Publons','https://publons.com/researcher/1611609/mohammad-amin-saleh-ahmadi/','publons'],
  ['Academia.edu','https://tehran.academia.edu/aminsalehahmadiutacir','academiaedu'],
  ['SlideShare','https://es.slideshare.net/aminsalehahmadi','slideshare'],
  ['DRI Connect','https://driconnect.cdri.world/my-profile/849-mohammad-amin-saleh-ahmadi','link']
 ]}
];

const relatedByPath=[
 {match:p=>p==='/R-D/'||p.startsWith('/R-D/'),title:'Related research pathways',items:[
  ['MHRP · Multi-hazard risk planning','MHRP/','Translate hazard science and geospatial evidence into risk-reduction planning.'],
  ['Risk · Probabilistic risk & decision science','Risk/','Connect process models, uncertainty, cascading risk and decision analysis.'],
  ['QC · Asset integrity & coatings inspection','QC/','Link infrastructure exposure and deterioration to inspection evidence and asset integrity.'],
  ['Fractal · Systems engineering','Fractal/','Structure interdisciplinary research questions, methods and work packages.']
 ]},
 {match:p=>p==='/Risk/'||p.startsWith('/Risk/'),title:'Related research pathways',items:[
  ['R-D · Research & development','R-D/','Methods, geospatial intelligence, hazard modelling and scientific computing.'],
  ['MHRP · Multi-hazard risk planning','MHRP/','Apply probabilistic risk evidence to multi-hazard planning and resilience.'],
  ['QC · Quality control & asset integrity','QC/','Connect asset condition, inspection and deterioration to risk-informed priorities.'],
  ['CEE · Civil engineering examinations','CEE/','Review civil engineering fundamentals relevant to structural and infrastructure risk.'],
  ['Fractal · Systems engineering','Fractal/','Decompose complex risk systems into traceable analytical workstreams.']
 ]},
 {match:p=>p==='/QC/'||p.startsWith('/QC/'),title:'Related engineering pathways',items:[
  ['Risk · Infrastructure risk & prioritisation','Risk/','Use condition and inspection findings as evidence in asset-risk prioritisation.'],
  ['R-D · Research & modelling','R-D/','Connect corrosion, material performance and infrastructure exposure with research methods.'],
  ['CEE · Civil engineering knowledge','CEE/','Cross-reference structural, materials and construction engineering fundamentals.'],
  ['MHRP · Resilience & multi-hazard planning','MHRP/','Place asset integrity within wider infrastructure resilience and multi-hazard context.']
 ]},
 {match:p=>p==='/CEE/'||p.startsWith('/CEE/'),title:'Related engineering pathways',items:[
  ['QC · Materials, inspection & quality control','QC/','Extend civil engineering theory into materials testing, inspection and quality assurance.'],
  ['Risk · Structural & infrastructure risk','Risk/','Connect engineering performance and uncertainty with risk-informed decisions.'],
  ['R-D · Engineering research methods','R-D/','Explore computational, geospatial and evidence-based research methods.'],
  ['MHRP · Infrastructure resilience','MHRP/','Relate civil infrastructure to multi-hazard exposure, vulnerability and resilience.']
 ]},
 {match:p=>p==='/MHRP/'||p.startsWith('/MHRP/'),title:'Related scientific & engineering pathways',items:[
  ['R-D · Hazard science & geospatial methods','R-D/','Research methods, GIS/EO, physical modelling and scientific computing.'],
  ['Risk · Probabilistic analysis & decision support','Risk/','Risk metrics, uncertainty propagation, cascading dependencies and appraisal.'],
  ['QC · Infrastructure asset integrity','QC/','Inspection, coatings, corrosion and condition evidence for critical assets.'],
  ['CEE · Civil engineering fundamentals','CEE/','Engineering knowledge relevant to the built environment and infrastructure.'],
  ['Fractal · Systems engineering','Fractal/','Integrate multi-scale methods, disciplines and decision workflows.']
 ]},
 {match:p=>p==='/Fractal/'||p.startsWith('/Fractal/'),title:'Connected specialist domains',items:[
  ['R-D · Research & development','R-D/','Scientific methods, research synthesis and computational experimentation.'],
  ['Risk · Risk & decision science','Risk/','Uncertainty, system dependencies and robust decision-making.'],
  ['MHRP · Multi-hazard planning','MHRP/','Multi-hazard knowledge integration and resilience planning.'],
  ['QC · Quality & asset integrity','QC/','Applied engineering verification and inspection systems.'],
  ['CEE · Civil engineering education','CEE/','Structured technical knowledge and examination practice.']
 ]},
 {match:p=>p==='/'||p==='/index.html'||p==='/sites.html',title:'Explore the specialist research network',items:[
  ['R-D · Research & development','R-D/','Scientific research, geospatial intelligence and computational methods.'],
  ['Risk · Risk & decision science','Risk/','Probabilistic analysis, cascading risk and decision support.'],
  ['MHRP · Multi-hazard planning','MHRP/','Knowledge, data and methods for multi-hazard risk reduction.'],
  ['QC · Quality control engineering','QC/','Coatings, blasting, inspection and industrial asset integrity.'],
  ['CEE · Civil engineering exams','CEE/','Civil engineering design, supervision and execution learning.'],
  ['Fractal · Systems engineering','Fractal/','Cross-domain integration and recursive systems planning.']
 ]}
];
function relatedSection(){
 const path=window.location.pathname||'/';
 const config=relatedByPath.find(x=>x.match(path));
 if(!config)return null;
 const section=el('section','mf-group mf-related-pathways');
 section.appendChild(el('h3','',config.title));
 section.appendChild(el('p','mf-related-intro','Curated cross-site references. Each link points to a specialist workspace; follow its in-page references for methods, evidence and source documentation.'));
 const links=el('div','mf-links');
 config.items.forEach(([label,relative,reason])=>{const a=anchor(root+relative,'','mf-chip mf-related-chip');const icon=el('span','mf-resource-icon','↗');icon.setAttribute('aria-hidden','true');const copy=el('span');copy.append(el('strong','',label),el('small','',reason));a.append(icon,copy);links.appendChild(a);});
 section.appendChild(links);
 return section;
}

const resourceGroups=[
 {title:'Scientific databases & authoritative data gateways',links:[
  ['EM-DAT · Disaster database','https://public.emdat.be/'],['EM-DAT documentation & licensing','https://doc.emdat.be/docs/data-accessibility/'],
  ['Humanitarian Data Exchange (HDX)','https://data.humdata.org/'],['INFORM Risk Index','https://drmkc.jrc.ec.europa.eu/inform-index'],
  ['NASA Earthdata','https://www.earthdata.nasa.gov/'],['Copernicus Data Space','https://dataspace.copernicus.eu/'],
  ['Copernicus Climate Data Store','https://cds.climate.copernicus.eu/'],['NOAA NCEI Climate Data','https://www.ncei.noaa.gov/'],
  ['USGS Earthquake Hazards','https://earthquake.usgs.gov/'],['WorldPop','https://www.worldpop.org/'],
  ['NASA SEDAC','https://sedac.ciesin.columbia.edu/'],['World Bank Open Data','https://data.worldbank.org/'],
  ['OpenAlex scholarly index','https://openalex.org/'],['Crossref DOI metadata','https://search.crossref.org/'],
  ['DOAJ open-access journals','https://doaj.org/'],['Zenodo research repository','https://zenodo.org/']
 ]},
 {title:'Free specialist learning & credentials',links:[
  ['FAO eLearning Academy · free courses; badge varies','https://elearning.fao.org/'],
  ['InforMEA · free courses & completion certificates','https://elearning.informea.org/'],
  ['UNU Learning Centre · Earth Observation course','https://lc.unu.edu/courses/course-v1:UNOOSA+OOSA-01+2026-T2/about'],
  ['UNITAR / UNDRR · DELTA Resilience','https://event.unitar.org/full-catalog/tracking-hazardous-events-and-losses-damages-delta-resilience'],
  ['UNSSC · Securing Resilient Urban Futures','https://www.unssc.org/courses/learning-journey-securing-resilient-urban-futures-vision-action'],
  ['Esri MOOCs · free course completion certificates','https://www.esri.com/en-us/training/catalog/live-training-seminars-moocs'],
  ['WMO ETRP · free technical training; badge varies','https://etrp.wmo.int/'],
  ['FEMA Independent Study · free completion records','https://training.fema.gov/is/'],
  ['UN CC:eLearn · free learning; many certificates paid','https://unccelearn.org/']
 ]}
];
function resourceGroup(g){
 const section=el('section','mf-group');section.appendChild(el('h3','',g.title));const links=el('div','mf-links');
 g.links.forEach(([label,url])=>{const a=anchor(url,'','mf-chip');const icon=el('span','mf-resource-icon','↗');icon.setAttribute('aria-hidden','true');a.append(icon,el('span','',label));a.target='_blank';a.rel='noopener noreferrer';links.appendChild(a);});
 section.appendChild(links);return section;
}
function ensureNetworkStyles(){
 const head=document.head||document.getElementsByTagName('head')[0];
 if(!head)return;
 const styles=[
  ['masa-network-shell.css',root+'assets/css/masa-network-shell.css'],
  ['masa-global-footer.css',root+'assets/css/masa-global-footer.css']
 ];
 for(const [needle,href] of styles){
  if(!Array.from(document.querySelectorAll('link[rel="stylesheet"]')).some(x=>x.href.includes(needle))){
   const link=document.createElement('link');link.rel='stylesheet';link.href=href;head.appendChild(link);
  }
 }
}
function ensureNetworkBar(){
 if(!document.body)return;
 const links=[['Main',root],['Control Hub',root+'hub/'],['R&D',root+'R-D/'],['Risk',root+'Risk/'],['QC',root+'QC/'],['CEE',root+'CEE/'],['MHRP',root+'MHRP/'],['Fractal',root+'Fractal/'],['Network Map',root+'network/'],['Network Tree',root+'network/tree.html'],['Relations',root+'network/relations.html'],['Social Hub',root+'social/'],['Control Center',root+'social/control-center.html'],['Research Digest',root+'social/intelligence.html'],['Live Intelligence',root+'intelligence/'],['Data Hub',root+'data-hub.html'],['All Websites',root+'sites.html']];
 let bar=document.querySelector('.masa-networkbar');
 if(!bar){
  const hasNetworkDirectory=Array.from(document.querySelectorAll('nav')).some(node=>{const labels=(node.textContent||'').replace(/\s+/g,' ');return ['R&D','Risk','QC','CEE','MHRP','Fractal'].every(label=>labels.includes(label));});
  if(hasNetworkDirectory)return;
  bar=el('div','masa-networkbar');const inner=el('div','masa-networkbar-inner');
  inner.append(anchor(root,'M.A.S.A.','masa-network-brand'),el('span','masa-network-caption','Engineering intelligence · recursive digital network'));
  inner.appendChild(el('nav','masa-network-links'));bar.appendChild(inner);document.body.insertBefore(bar,document.body.firstChild);
 }
 let nav=bar.querySelector('.masa-network-links');
 if(!nav){nav=el('nav','masa-network-links');nav.setAttribute('aria-label','M.A.S.A. website and social network');bar.querySelector('.masa-networkbar-inner')?.appendChild(nav);}
 const existing=new Set(Array.from(nav.querySelectorAll('a')).map(a=>a.href));const path=window.location.pathname||'/';
 for(const [label,url] of links){if(existing.has(new URL(url,root).href))continue;const u=new URL(url,root),active=(u.pathname==='/'?path==='/':path===u.pathname||path.startsWith(u.pathname));const a=anchor(url,label);if(active)a.setAttribute('aria-current','page');if(label==='All Websites')a.className='masa-network-all';nav.appendChild(a);}
}
function loadRuntimeScript(file){
 return new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  if(file==='masa-singularity-contracts.js')script.src='https://m-amin-saleh-ahmadi.github.io/assets/js/masa-singularity-contracts.js';
  else if(file==='masa-singularity-core.js')script.src='https://m-amin-saleh-ahmadi.github.io/assets/js/masa-singularity-core.js';
  else if(file==='masa-federation-bridge.js')script.src='https://m-amin-saleh-ahmadi.github.io/assets/js/masa-federation-bridge.js';
  else if(file==='masa-dynamic-network.js')script.src='https://m-amin-saleh-ahmadi.github.io/assets/js/masa-dynamic-network.js';
  else {reject(new Error('Unapproved M.A.S.A. runtime asset: '+file));return;}
  script.async=false;
  script.dataset.masaRuntime=file;
  script.onload=()=>resolve(file);
  script.onerror=()=>reject(new Error('M.A.S.A. runtime failed to load: '+file));
  document.head.appendChild(script);
 });
}
function ensureSingularityRuntime(){
 if(runtimePromise)return runtimePromise;
 runtimePromise=(async()=>{
  for(const file of ['masa-singularity-contracts.js','masa-singularity-core.js','masa-federation-bridge.js','masa-dynamic-network.js']){
   await loadRuntimeScript(file);
  }
  window.dispatchEvent(new CustomEvent('masa:runtime:ready',{detail:{
   contracts:!!window.MASA?.Interoperability,
   core:!!window.MASA?.Singularity,
   federation:!!window.MASA?.Federation
  }}));
  return window.MASA;
 })().catch(error=>{
  runtimePromise=null;
  window.dispatchEvent(new CustomEvent('masa:runtime:error',{detail:{message:error.message}}));
  throw error;
 });
 return runtimePromise;
}
function build(){
 if(!document.body)return;
 ensureNetworkStyles();
 ensureNetworkBar();
 ensureSingularityRuntime().catch(error=>console.error(error));
 if(document.getElementById('masa-network-footer'))return;
 document.querySelectorAll('footer.masa-footer').forEach(x=>x.remove());
 const footer=el('footer','masa-network-footer');footer.id='masa-network-footer';footer.setAttribute('aria-label','M.A.S.A. websites and social profiles');
 const inner=el('div','mf-inner');const related=relatedSection();if(related)inner.appendChild(related);
 const head=el('div','mf-head');const brand=anchor(root,'','mf-brand');brand.append(el('span','','M.A.S.A.'),el('small','','ENGINEERING · RESEARCH · DIGITAL PLATFORMS'));head.append(brand,anchor(root+'sites.html','All websites ↗','mf-toplink'));inner.appendChild(head);
 const directory=el('section','mf-directory');const sectionHead=el('div','mf-section-head');sectionHead.append(el('h3','','Websites & platforms'),el('span','','One connected network'));directory.appendChild(sectionHead);
 const siteGrid=el('div','mf-site-grid');websites.forEach(x=>siteGrid.appendChild(siteCard(x)));directory.appendChild(siteGrid);
 directory.appendChild(el('div','mf-tools-title','Selected tools & knowledge hubs'));const toolGrid=el('div','mf-tool-grid');tools.forEach(x=>toolGrid.appendChild(siteCard(x)));directory.appendChild(toolGrid);inner.appendChild(directory);
 const fractal=el('section','mf-fractal');const fractalHead=el('div','mf-section-head');fractalHead.append(el('h3','','Fractal network architecture'),el('span','','Root → domains → platforms → specialist channels'));fractal.appendChild(fractalHead);
 const tree=el('ul','mf-tree-root');tree.appendChild(treeNode(fractalTree));fractal.appendChild(tree);inner.appendChild(fractal);
 const groupWrap=el('div','mf-groups');
 groups.forEach(g=>{const section=el('section','mf-group');section.appendChild(el('h3','',g.title));const links=el('div','mf-links');g.links.forEach(([label,url,key])=>{const a=anchor(url,'','mf-chip');a.target='_blank';a.rel='noopener noreferrer';a.append(brandIcon(key),el('span','',label));links.appendChild(a);});section.appendChild(links);groupWrap.appendChild(section);});
 inner.appendChild(groupWrap);
 const resources=el('div','mf-groups');resourceGroups.forEach(g=>resources.appendChild(resourceGroup(g)));inner.appendChild(resources);
 const bottom=el('div','mf-bottom');bottom.append(el('span','','© M.A.S.A. · Mohammad Amin Saleh Ahmadi'),el('span','','Official websites & public profiles'));inner.appendChild(bottom);
 footer.appendChild(inner);document.body.appendChild(footer);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build,{once:true});else build();
})();