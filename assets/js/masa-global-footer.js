(()=>{'use strict';
const root=new URL(document.currentScript?.src||location.href).origin+'/';
function loadFractalExplorer(){if(document.getElementById('masa-fractal-explorer')||document.querySelector('script[data-masa-fractal-explorer]'))return;const script=document.createElement('script');script.src=root+'assets/js/masa-domain-explorer.js';script.defer=true;script.dataset.masaFractalExplorer='true';document.head.appendChild(script);}
function loadLearningStack(){
 const NS=window.MASA=window.MASA||{};
 const steps=[
  ['Interoperability',()=>!!NS.Interoperability,'masa-singularity-contracts.js'],
  ['Singularity',()=>!!NS.Singularity,'masa-singularity-core.js'],
  ['Federation',()=>!!NS.Federation,'masa-federation-bridge.js'],
  ['Engines',()=>!!NS.Engines,'masa-engine-federation.js'],
  ['Learning',()=>!!NS.Learning,'masa-learning-fabric.js'],
  ['Cognitive',()=>!!NS.Cognitive,'masa-cognitive-core.js'],
  ['FederatedSite',()=>!!NS.FederatedSite,'masa-federated-site.js']
 ];
 const load=step=>new Promise(resolve=>{
  if(step[1]())return resolve();
  const script=document.createElement('script');
  script.src='https://m-amin-saleh-ahmadi.github.io/assets/js/'+step[2];
  script.async=false;script.dataset.masaLearningStack=step[0].toLowerCase();
  script.onload=resolve;
  script.onerror=()=>{window.dispatchEvent(new CustomEvent('masa:learning-stack:error',{detail:{component:step[0]}}));resolve();};
  document.head.appendChild(script);
 });
 (async()=>{for(const step of steps)await load(step);})();
}

const websites=[
 {title:'Fractal Core · Canonical Portal',url:root,icon:'⌘',desc:'Single identity, singular control plane and canonical tree for every GitHub website and repository.'},
 {title:'Singular Control Hub',url:root+'hub/',icon:'◎',desc:'Central control plane for all specialist sites, scientific sources, API health and research intelligence.'},
 {title:'Singular Cognitive Core',url:root+'cognitive/',icon:'◉',desc:'Federated module registry, statistical and physics learning governance, typed knowledge graph and adaptive orchestration.'},
 {title:'Autonomous Fractal Engineering Agent',url:root+'agent/',icon:'✧',desc:'Bounded recursive planning, specialist routing, verification and governed handoff.'},
 {title:'Daily Research Brief',url:root+'daily-research-news.html',icon:'◷',desc:'Peer-reviewed research, standards updates and verified academic opportunities.'},
 {title:'Fractal Social Intelligence Hub',url:root+'social/',icon:'◎',desc:'Canonical content, platform adapters, brand routing and publication governance.'},
 {title:'Live Research & Opportunity Search',url:root+'intelligence/',icon:'⌕',desc:'12-hour research, specialist news, funded postgraduate leads and career discovery.'},
 {title:'Social & Network Control Center',url:root+'social/control-center.html',icon:'⚙',desc:'Account readiness, approvals and operational controls.'},
 {title:'Network Map',url:root+'network/',icon:'⌘',desc:'Interactive map of all specialist websites, brands and social platform branches.'},
 {title:'Fractal Creation Tree · PINN & Planning',url:root+'network/creation-tree.html',icon:'⌘',desc:'Recursive roots-to-fruits architecture, physics-informed research gates and adaptive planning.'},
 {title:'Learning Singularity · Statistical + Physics AI',url:root+'learning/',icon:'∑',desc:'Shared statistical learning, uncertainty calibration and domain-specific physics-informed neural models.'},

 {title:'Fractal Website & Repository Tree',url:root+'network/tree.html',icon:'⌘',desc:'Recursive tree of public sites, private infrastructure and reserved repositories.'},
 {title:'12-hour Research Intelligence',url:root+'intelligence/',icon:'◷',desc:'Searchable research articles, news, funding and career leads.'},
 {title:'R-D · Research & Development',url:root+'R-D/',icon:'⌘',desc:'Multi-hazard research, resilience, GIS and disaster engineering.'},
 {title:'Risk · Risk Planning',url:root+'Risk/',icon:'◈',desc:'Physics-informed analysis, cascading risk and decision support.'},
 {title:'QC · Quality Control',url:root+'QC/',icon:'✓',desc:'Coating inspection, corrosion and industrial quality control.'},
 {title:'CEE · Civil Engineering Exam',url:root+'CEE/',icon:'▤',desc:'Civil engineering exam preparation and mock examinations.'},
 {title:'MHRP · Multi-Hazard Risk Planning',url:root+'MHRP/',icon:'◎',desc:'Knowledge, technology, data and impact for multi-hazard risk reduction.'},
 {title:'Fractal · Systems Engineering Network',url:root+'Fractal/',icon:'⌘',desc:'Recursive problem decomposition, interdisciplinary integration, planning, scheduling and specialist knowledge exchange.'},
 {title:'MHRP · SDE Structural Design & Engineering Intelligence',url:root+'MHRP/sde/',icon:'▦',desc:'Performance-based structural design, industrial and mining systems, MCDA and multi-objective optimisation.'},
 {title:'Open Data & API Hub',url:root+'data-hub.html',icon:'⌗',desc:'Catalogue of public hazard and GIS datasets and APIs.'}
];

const fractalTree={title:'M.A.S.A. · Fractal Core',url:root,children:[
 {title:'Research & systems science',url:root+'R-D/',children:[
  {title:'R&D · Research & Development',url:root+'R-D/'},
  {title:'Risk · Risk & decision science',url:root+'Risk/'},
  {title:'MHRP · Multi-Hazard Risk Planning',url:root+'MHRP/'},
  {title:'Fractal · Systems engineering',url:root+'Fractal/'},
  {title:'SDE · Structural design & engineering intelligence',url:root+'MHRP/sde/'},
  {title:'Creation Tree · PINN & adaptive planning',url:root+'network/creation-tree.html'}
 ]},
 {title:'Applied engineering & professional practice',url:root+'QC/',children:[
  {title:'QC · Coatings, blasting & inspection',url:root+'QC/'},
  {title:'CEE · Civil Engineering Exams',url:root+'CEE/'}
 ]},
 {title:'Data, software & knowledge infrastructure',url:root+'data-hub.html',children:[
  {title:'Autonomous Fractal Engineering Agent',url:root+'agent/'},
  {title:'Bilingual Intelligent Site Search',url:root+'hub/#search'},
  {title:'Versioned Specialist Skill Registry',url:root+'data/agent-skills.json'},
  {title:'Daily Research & Engineering Brief',url:root+'daily-research-news.html'},
  {title:'Live Research & Opportunity Search · 12-hour refresh',url:root+'intelligence/'},
  {title:'Singular Control Hub · site and source orchestration',url:root+'hub/'},
  {title:'Research updates · Atom feed',url:root+'daily-research-feed.xml'},
  {title:'Open Data & API Hub',url:root+'data-hub.html'},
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
  {title:'LinkedIn · Professional profile',url:'https://www.linkedin.com/in/mohammad-amin-saleh-ahmadi-681a10a7'},
  {title:'Telegram · Disaster Engineering',url:'https://t.me/disaster_engineering'},
  {title:'Telegram · Rehabilitation',url:'https://t.me/rehabillation'},
  {title:'Instagram · Disasters Engineering',url:'https://www.instagram.com/disasters.engineering/'},
  {title:'Instagram · M.A.S.A. QC',url:'https://www.instagram.com/m.a.s.a.qc/'},
  {title:'TikTok · Disasters Engineering',url:'https://www.tiktok.com/@Disasters_Engineering'},
  {title:'YouTube · Mohammad Amin Saleh Ahmadi',url:'https://www.youtube.com/@mohammad.amin.saleh.ahmadi'},
  {title:'Mastodon · Disasters',url:'https://techhub.social/@Disasters'},
  {title:'Substack · Disaster Engineering',url:'https://substack.com/profile/121726981'},
  {title:'Bluesky · Disasters Engineering',url:'https://bsky.app/profile/disasters.bsky.social'},
  {title:'ResearchGate · Academic profile',url:'https://www.researchgate.net/profile/Mohammad_Amin_Saleh_Ahmadi'},
  {title:'Academia.edu · Academic profile',url:'https://tehran.academia.edu/aminsalehahmadiutacir'},
  {title:'SlideShare · Technical presentations',url:'https://es.slideshare.net/aminsalehahmadi'},
  {title:'Publons · Researcher profile',url:'https://publons.com/researcher/1611609/mohammad-amin-saleh-ahmadi/'},
  {title:'DRI Connect · Professional profile',url:'https://driconnect.cdri.world/my-profile/849-mohammad-amin-saleh-ahmadi'},
  {title:'GitHub Pages · M.A.S.A. Network',url:root}
 ]}
]};
const treeUrl=n=>{try{const u=new URL(n.url||n.site_url||'',root);return u.protocol==='https:'?u.href:null;}catch(_){return null;}};
const treeNode=n=>{const title=n.title||n.label||n.id||'Node';const href=treeUrl(n);const label=href?'<a href="'+esc(href)+'" title="'+(n.url?'Open registered route':'Open owning specialist website')+'">'+esc(title)+' ↗</a>':'<span class="mf-tree-label">'+esc(title)+'</span>';const status=n.status?'<small class="mf-tree-status mf-status-'+esc(n.status)+'">'+esc(n.status)+'</small>':'';const repo=n.repository||n.site_repository?'<small class="mf-tree-repo">'+esc(n.repository||n.site_repository)+'</small>':'';const children=n.children&&n.children.length?'<ul>'+n.children.map(treeNode).join('')+'</ul>':'';return '<li class="mf-tree-node mf-kind-'+esc(n.kind||'node')+'">'+label+status+repo+children+'</li>';};
async function loadCanonicalFooterTree(){const host=document.getElementById('mf-tree-root');if(!host||typeof fetch!=='function')return;try{const response=await fetch(root+'data/network-tree.json',{cache:'no-store'});if(!response.ok)throw new Error('HTTP '+response.status);const data=await response.json();const canonical={...data.root,title:data.root.label,children:data.root.children};host.innerHTML=treeNode(canonical);const heading=document.querySelector('.mf-fractal .mf-section-head span');if(heading)heading.textContent='Canonical registry · all public, private and reserved repositories';}catch(error){console.warn('M.A.S.A. canonical tree fallback:',error);}}

const tools=[
 {title:'Integrated Engineering Lab',url:root+'engineering-lab.html',icon:'∑',desc:'Risk calculations, equations and engineering examples.'},
 {title:'Learning Singularity · Statistical + Physics AI',url:root+'learning/',icon:'∑',desc:'Shared statistical learning, calibrated uncertainty, PINN plugins and model governance across all seven specialist websites.'},
 {title:'R-D Field Methods',url:root+'R-D/field-methods.html',icon:'⌁',desc:'Rainfall–runoff modelling, methodology and unit checks.'},
 {title:'Risk Decision Lab',url:root+'Risk/decision-lab.html',icon:'◈',desc:'Economic appraisal of risk reduction and scenarios.'},
 {title:'QC Coating Science Lab',url:root+'QC/coating-science-lab.html',icon:'✓',desc:'Coating consumption, WFT/DFT and dew-point calculations.'},
 {title:'CEE Worked Examples',url:root+'CEE/worked-examples.html',icon:'▤',desc:'Beam analysis, support reactions, bending moments and deflection.'},
 {title:'MHRP Methodology Lab',url:root+'MHRP/methodology-lab.html',icon:'◎',desc:'Risk-reduction indicators and the pathway from knowledge to impact.'},
 {title:'Risk-to-Action',url:root+'platform/',icon:'◎',desc:'Turning risk assessment into action.'},
 {title:'Fractal Planning Workspace',url:root+'Fractal/',icon:'⌘',desc:'Root-cause analysis, methods sequencing, WBS, CPM scheduling and knowledge exchange.'},
 {title:'MHRP · SDE Structural Design Decision Lab',url:root+'MHRP/sde/',icon:'▦',desc:'Performance-based design, structural system alternatives, MCDA, Pareto optimisation and lifecycle engineering.'},
 {title:'Bilingual Intelligent Site Search',url:root+'hub/#search',icon:'⌕',desc:'Ranked search across page content, research records and public data/API catalogues.'},
 {title:'Autonomous Fractal Agent',url:root+'agent/',icon:'✧',desc:'Agent workspace for task decomposition, recursive work plans and specialist handoff.'},
 {title:'Fractal Federation Architecture',url:root+'docs/FRACTAL_FEDERATION_ARCHITECTURE.md',icon:'⌘',desc:'Tree, capillary, river, respiratory, leaf-vein and mycelial network patterns.'},
 {title:'Machine-readable Fractal Flow Model',url:root+'data/fractal-flow-model.json',icon:'⌘',desc:'Typed node relationships, data pathways, feedback loops and validation endpoints.'},
 {title:'RiskChanges GIS',url:root+'riskchanges/',icon:'⌖',desc:'Geospatial workspace for risk-change analysis.'},
 {title:'Scientific Data Hub',url:root+'data-hub-science.html',icon:'∑',desc:'Scientific methods, equations and worked examples.'},
 {title:'Daily Research & Engineering Brief',url:root+'daily-research-news.html',icon:'◷',desc:'Latest peer-reviewed research, standards and academic opportunities.'},
 {title:'Open Scientific API Lab',url:root+'open-data-api-lab.html',icon:'⌗',desc:'Six reproducible public API integrations and research workflows.'},
 {title:'Scientific Library · MHRP',url:root+'MHRP/library/',icon:'▦',desc:'Library of multi-hazard references and methods.'},
 {title:'Social Intelligence & Publishing Hub',url:root+'social/',icon:'◎',desc:'Platform-neutral editorial core and content routing.'},
 {title:'Unified Control Center',url:root+'social/control-center.html',icon:'⚙',desc:'Operational controls and platform readiness.'},
 {title:'Research Intelligence Digest',url:root+'social/intelligence.html',icon:'◷',desc:'Daily research, software, hardware and opportunities.'},
 {title:'Network Map',url:root+'network/',icon:'⌘',desc:'Fractal graph of sites, brands and channels.'}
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
  ['Bluesky · Disasters Engineering','https://bsky.app/profile/disasters.bsky.social','bluesky']
 ]},
 {title:'Professional profiles',links:[
  ['GitHub','https://github.com/m-amin-saleh-ahmadi','github'],
  ['LinkedIn','https://www.linkedin.com/in/mohammad-amin-saleh-ahmadi-681a10a7','linkedin'],
  ['ResearchGate','https://www.researchgate.net/profile/Mohammad_Amin_Saleh_Ahmadi','researchgate'],
  ['Publons','https://publons.com/researcher/1611609/mohammad-amin-saleh-ahmadi/','publons'],
  ['Academia.edu','https://tehran.academia.edu/aminsalehahmadiutacir','academiaedu'],
  ['SlideShare','https://es.slideshare.net/aminsalehahmadi','slideshare'],
  ['DRI Connect','https://driconnect.cdri.world/my-profile/849-mohammad-amin-saleh-ahmadi','link'],
  ['GitHub Pages · M.A.S.A. Network',root,'github']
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
 if(!config)return '';
 return '<section class="mf-group mf-related-pathways"><h3>'+esc(config.title)+'</h3><p class="mf-related-intro">Curated cross-site references. Each link points to a specialist workspace; follow its in-page references for methods, evidence and source documentation.</p><div class="mf-links">'+config.items.map(([label,relative,reason])=>'<a class="mf-chip mf-related-chip" href="'+esc(root+relative)+'"><span class="mf-resource-icon" aria-hidden="true">↗</span><span><strong>'+esc(label)+'</strong><small>'+esc(reason)+'</small></span></a>').join('')+'</div></section>';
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
const resourceGroup=g=>'<section class="mf-group"><h3>'+esc(g.title)+'</h3><div class="mf-links">'+g.links.map(([label,url])=>'<a class="mf-chip" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer"><span class="mf-resource-icon" aria-hidden="true">↗</span><span>'+esc(label)+'</span></a>').join('')+'</div></section>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brandIcon=k=>'<span class="mf-icon-wrap"><span class="mf-icon-fallback" aria-hidden="true">'+esc(k.slice(0,2).toUpperCase())+'</span><img class="mf-icon mf-brand-icon" src="https://cdn.simpleicons.org/'+encodeURIComponent(k)+'/dce9f2" alt="'+esc(k)+' icon" aria-hidden="true" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.style.display=\'none\'"></span>';
const siteCard=x=>'<a class="mf-site-card" href="'+esc(x.url)+'"><span class="mf-site-symbol" aria-hidden="true">'+esc(x.icon)+'</span><span class="mf-site-copy"><strong>'+esc(x.title)+'</strong><small>'+esc(x.desc)+'</small></span><span class="mf-site-arrow" aria-hidden="true">↗</span></a>';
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
 // The Pages build injects a complete, stable navigation shell. Do not rebuild it after first paint.
 const staticNav=document.querySelector('.masa-networkbar .masa-network-links[data-masa-network-static="true"]');
 if(staticNav){
  const fractalPanel=staticNav.querySelector('[data-menu="fractal"] .masa-rd-panel');
  const target=root+'network/creation-tree.html';
  if(fractalPanel&&!fractalPanel.querySelector('a[href="'+target+'"]')){
   const link=document.createElement('a');link.href=target;link.textContent='Fractal Creation Tree · PINN & Planning';fractalPanel.appendChild(link);
  }
  return;
 }
 const menus=[
  {label:'M.A.S.A.Fractal',key:'fractal',heading:'FRACTAL CORE · ROOT & SYSTEMS NETWORK',links:[
   ['Main portal',root],['Fractal systems workspace',root+'Fractal/'],['Interactive network map',root+'network/'],['Website & repository tree',root+'network/tree.html'],['Creation Tree · PINN & Planning',root+'network/creation-tree.html'],['Autonomous Fractal Agent',root+'agent/'],['Singular Control Hub',root+'hub/']
  ]},
  {label:'R&D',key:'rd',heading:'RESEARCH & DEVELOPMENT · SCIENCE WORKSPACE',links:[
   ['R&D Overview',root+'R-D/'],['Field Methods',root+'R-D/field-methods.html'],['Scientific Methods',root+'platform/scientific-methods.html'],['Geospatial Data Fusion',root+'platform/geospatial-data-fusion.html'],['GIS–BIM Multi-Hazard Modelling',root+'platform/multihazard-gisbim-mcdm.html'],['Research Evidence Atlas',root+'platform/research-evidence-visual-atlas.html']
  ]},
  {label:'Risk',key:'risk',heading:'RISK · PROBABILISTIC ANALYSIS & DECISIONS',links:[
   ['Risk Overview',root+'Risk/'],['Risk Decision Lab',root+'Risk/decision-lab.html'],['RiskChanges GIS Workspace',root+'riskchanges/'],['Risk & Resilience Engineering',root+'riskchanges/engineering-risk-resilience.html']
  ]},
  {label:'QC',key:'qc',heading:'QUALITY CONTROL · COATINGS & INSPECTION',links:[
   ['QC Engineering',root+'QC/'],['Coating Science Lab',root+'QC/coating-science-lab.html']
  ]},
  {label:'CEE',key:'cee',heading:'CIVIL ENGINEERING EDUCATION & EXAMINATION',links:[
   ['CEE Examination Workspace',root+'CEE/'],['Worked Examples',root+'CEE/worked-examples.html']
  ]},
  {label:'MHRP',key:'mhrp',heading:'MULTI-HAZARD RISK PLANNING & RESILIENCE',links:[
   ['MHRP Overview',root+'MHRP/'],['Methodology Lab',root+'MHRP/methodology-lab.html']
  ]},
  {label:'M.A.S.A. ENGINEERING INTELLIGENCE',key:'intelligence',heading:'ENGINEERING INTELLIGENCE · SHARED CONTROL PLANE',links:[
   ['Engineering Intelligence Portal',root],['Integrated Platform',root+'platform/'],['Singular Control Hub',root+'hub/'],['All Websites & Workspaces',root+'sites.html'],['Network Architecture',root+'network/']
  ]},
  {label:'Research',key:'research',heading:'RESEARCH · DISCOVERY, EVIDENCE & OPPORTUNITIES',links:[
   ['Live Research Intelligence',root+'intelligence/'],['Daily Research & Engineering Brief',root+'daily-research-news.html'],['Research Digest',root+'social/intelligence.html'],['Scientific Data Hub',root+'data-hub-science.html'],['Open Data & API Hub',root+'data-hub.html'],['Research Atom Feed',root+'daily-research-feed.xml']
  ]}
 ];
 let bar=document.querySelector('.masa-networkbar');
 if(!bar){
  bar=document.createElement('div');bar.className='masa-networkbar';
  bar.innerHTML='<div class="masa-networkbar-inner"><a class="masa-network-brand" href="'+root+'" aria-label="M.A.S.A. Fractal home">M.A.S.A.Fractal</a><span class="masa-network-caption">Singularity · System of Systems · Engineering Intelligence</span><nav class="masa-network-links" aria-label="M.A.S.A. primary navigation"></nav></div>';
  document.body.insertBefore(bar,document.body.firstChild);
 }
 const brand=bar.querySelector('.masa-network-brand');
 if(brand){brand.textContent='M.A.S.A.Fractal';brand.setAttribute('aria-label','M.A.S.A. Fractal home');}
 const caption=bar.querySelector('.masa-network-caption');
 if(caption)caption.textContent='Singularity · System of Systems · Engineering Intelligence';
 let nav=bar.querySelector('.masa-network-links');
 if(!nav){nav=document.createElement('nav');nav.className='masa-network-links';nav.setAttribute('aria-label','M.A.S.A. primary navigation');bar.querySelector('.masa-networkbar-inner')?.appendChild(nav);}
 nav.replaceChildren();
 const path=window.location.pathname||'/';
 const isActive=url=>{const p=new URL(url,root).pathname;return p==='/'?path==='/':path===p||path.startsWith(p);};
 for(const item of menus){
  const menu=document.createElement('details');menu.className='masa-rd-menu masa-network-menu';menu.dataset.menu=item.key;
  const summary=document.createElement('summary');summary.textContent=item.label;
  if(item.links.some(([,url])=>isActive(url)))summary.setAttribute('aria-current','page');
  menu.appendChild(summary);
  const panel=document.createElement('div');panel.className='masa-rd-panel';panel.setAttribute('aria-label',item.label+' menu');
  const heading=document.createElement('span');heading.className='masa-rd-heading';heading.textContent=item.heading;panel.appendChild(heading);
  for(const [label,url] of item.links){const a=document.createElement('a');a.href=url;a.textContent=label;if(isActive(url))a.setAttribute('aria-current','page');panel.appendChild(a);}
  menu.appendChild(panel);nav.appendChild(menu);
 }
 const search=document.createElement('button');search.type='button';search.id='masa-dynamic-search';search.className='mdn-trigger';search.innerHTML='<span aria-hidden="true">⌕</span> Search network <kbd>Ctrl K</kbd>';nav.appendChild(search);
}
let runtimePromise=null;
function loadRuntimeScript(file){
 return new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src=root+'assets/js/'+file;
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
  for(const file of ['masa-singularity-contracts.js','masa-singularity-core.js','masa-federation-bridge.js','masa-dynamic-network.js','masa-learning-fabric.js']){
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

async function loadSiteIntelligence(host){
 const list=host?.querySelector('[data-mf-intel-list]');
 const status=host?.querySelector('[data-mf-intel-status]');
 if(!list||host.dataset.loaded==='true')return;
 host.dataset.loaded='true';
 const path=window.location.pathname||'/';
 const profiles=[
  {id:'rd',match:p=>p==='/R-D/'||p.startsWith('/R-D/'),label:'Research & Development',re:/structural health|\bshm\b|site response|site-specific|geotechnical|seismic site|soil.structure|modal analysis|vibration|sensor|fiber optic|condition monitoring|damage detection|non.destructive|\bndt\b|\bnde\b|performance.based|fragility|structural performance|infrastructure performance|multi.hazard|compound flood|hydrology|flood|pinn|neural operator|scientific computing|research|journal|paper|scholarship|phd|doctoral|fellowship/i},
  {id:'risk',match:p=>p==='/Risk/'||p.startsWith('/Risk/'),label:'Risk & Decision Science',re:/probabilistic risk|risk assessment|uncertainty|cascading|compound hazard|multi.hazard|flood|earthquake|climate risk|asset risk|fragility|vulnerability|expected annual loss|digital twin|resilience|disaster risk/i},
  {id:'mhrp',match:p=>p==='/MHRP/'||p.startsWith('/MHRP/'),label:'Multi-Hazard Risk Planning',re:/multi.hazard|multi risk|compound|cascading|disaster|risk reduction|resilience|early warning|preparedness|response|recovery|humanitarian|climate adaptation|natech|lessons learned/i},
  {id:'qc',match:p=>p==='/QC/'||p.startsWith('/QC/'),label:'Coatings, Inspection & Asset Integrity',re:/coating|paint|corrosion|abrasive|blasting|surface preparation|protective coating|\bndt\b|\bnde\b|inspection|thickness|steel|tank|pipeline|rubber lining|asset integrity|reliability centered|rbi|instrument|sensor/i},
  {id:'cee',match:p=>p==='/CEE/'||p.startsWith('/CEE/'),label:'Civil Engineering Education',re:/civil engineering|structural design|building code|iranian building|concrete|steel design|geotechnical|construction|bridge|bim|execution|supervision|exam|earthquake engineering/i},
  {id:'portal',match:p=>p==='/'||p==='/index.html'||p==='/sites.html',label:'Network-wide Engineering Intelligence',re:/.*/},
  {id:'other',match:p=>true,label:'Specialist Engineering Intelligence',re:/.*/}
 ];
 const profile=profiles.find(x=>x.match(path))||profiles[profiles.length-1];
 const records=[];
 const seen=new Set();
 const add=(r)=>{
  const title=String(r.title||r.name||'').trim();
  const url=String(r.url||r.link||'').trim();
  if(!title||!/^https:\/\//i.test(url)||seen.has(title.toLowerCase()))return;
  seen.add(title.toLowerCase());
  records.push({title,url,description:String(r.description||r.summary||r.snippet||'').trim(),date:String(r.publishedAt||r.published||r.date||r.updated||'').trim(),type:String(r.type||r.source_type||r.category||'Research & technology'),source:String(r.source||r.publisher||r.actor_id||'Primary source'),tags:Array.isArray(r.tags)?r.tags.join(' '):String(r.tags||''),verified:r.verified===true||r.review_status==='approved'||r.verification_status==='verified'||r.status==='verified'});
 };
 try{
  const [dataResp,atomResp]=await Promise.allSettled([
   fetch('https://m-amin-saleh-ahmadi.github.io/apify/data/latest.json',{cache:'no-store'}),
   fetch('https://m-amin-saleh-ahmadi.github.io/daily-research-feed.xml',{cache:'no-store'})
  ]);
  if(dataResp.status==='fulfilled'&&dataResp.value.ok){
   const data=await dataResp.value.json();
   for(const r of (Array.isArray(data.records)?data.records:[])){
    const approved=r.verified===true||r.review_status==='approved'||r.verification_status==='verified'||r.status==='verified';
    if(approved)add(r);
   }
  }
  if(atomResp.status==='fulfilled'&&atomResp.value.ok){
   const xml=new DOMParser().parseFromString(await atomResp.value.text(),'application/xml');
   for(const entry of Array.from(xml.querySelectorAll('entry'))){
    const link=entry.querySelector('link[rel="alternate"]')?.getAttribute('href')||entry.querySelector('link')?.getAttribute('href')||'';
    add({title:entry.querySelector('title')?.textContent,url:link,description:entry.querySelector('summary')?.textContent,date:entry.querySelector('published')?.textContent||entry.querySelector('updated')?.textContent,type:'Editorial research digest · not independently verified',source:'M.A.S.A. Research Brief',tags:Array.from(entry.querySelectorAll('category')).map(x=>x.getAttribute('term')).join(' ')});
   }
  }
  const matches=records.filter(r=>profile.re.test([r.title,r.description,r.type,r.tags].join(' '))).sort((a,b)=>Date.parse(b.date||0)-Date.parse(a.date||0)).slice(0,4);
  const escHtml=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const dateLabel=s=>{const d=new Date(s);return Number.isNaN(d.getTime())?'Date not supplied':d.toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'});};
  if(matches.length){
   list.innerHTML=matches.map(r=>'<article class="mf-intel-card"><div class="mf-intel-meta"><span>'+escHtml(r.type)+'</span><time>'+escHtml(dateLabel(r.date))+'</time></div><h4><a href="'+escHtml(r.url)+'" target="_blank" rel="noopener noreferrer">'+escHtml(r.title)+' ↗</a></h4>'+(r.description?'<p>'+escHtml(r.description)+'</p>':'')+'<div class="mf-intel-source">'+escHtml(r.source)+'</div></article>').join('');
   if(status)status.textContent=profile.label+' · '+matches.length+' relevant item(s), '+matches.filter(r=>r.verified).length+' reviewed feed record(s)';
  }else{
   list.innerHTML='<article class="mf-intel-empty">No qualifying items currently match this site’s specialist scope. Editorial digest entries are labelled separately from reviewed feed records; no unrelated items are substituted.</article>';
   if(status)status.textContent=profile.label+' · no qualifying update in the current feed';
  }
 }catch(error){
  list.innerHTML='<article class="mf-intel-empty">The intelligence feed is temporarily unavailable. The rest of the website remains usable.</article>';
  if(status)status.textContent='Feed temporarily unavailable';
  console.warn('M.A.S.A. site intelligence:',error);
 }
}

function build(){
 if(!document.body)return;
 // Remove legacy duplicate navigation that contains retired destinations; the canonical network bar below owns all site links.
 document.getElementById('masa-global-nav')?.remove();
 document.getElementById('masa-global-nav-footer')?.remove();
 ensureNetworkStyles();
 ensureNetworkBar();
 ensureSingularityRuntime().catch(error=>console.error(error));
 if(document.getElementById('masa-network-footer'))return;
 document.querySelectorAll('footer.masa-footer').forEach(x=>x.remove());
 const footer=document.createElement('footer');footer.id='masa-network-footer';footer.className='masa-network-footer';footer.setAttribute('aria-label','M.A.S.A. websites and social profiles');
 footer.innerHTML='<div class="mf-inner">'+relatedSection()+'<div class="mf-head"><a class="mf-brand" href="'+root+'">M.A.S.A.Fractal<small>ENGINEERING INTELLIGENCE · RESEARCH · DIGITAL PLATFORMS</small></a><a class="mf-toplink" href="'+root+'sites.html">All websites ↗</a></div><section class="mf-directory"><div class="mf-section-head"><h3>Websites & platforms</h3><span>One connected network</span></div><div class="mf-site-grid">'+websites.map(siteCard).join('')+'</div><div class="mf-tools-title">Selected tools & knowledge hubs</div><div class="mf-tool-grid">'+tools.map(siteCard).join('')+'</div></section><section class="mf-site-intelligence" id="mf-site-intelligence" aria-labelledby="mf-intelligence-title"><div class="mf-section-head"><h3 id="mf-intelligence-title">Latest specialist intelligence</h3><span data-mf-intel-status>Loading verified research & technology updates…</span></div><p class="mf-intel-intro">Curated, site-specific scientific publications, specialist technology and software releases, authoritative technical news and relevant professional opportunities.</p><div class="mf-intel-grid" data-mf-intel-list><article class="mf-intel-empty">Loading the latest verified items…</article></div><div class="mf-intel-actions"><a href="https://m-amin-saleh-ahmadi.github.io/intelligence/">Open live research & opportunity search ↗</a><a href="https://m-amin-saleh-ahmadi.github.io/daily-research-feed.xml">Atom research feed ↗</a></div><small class="mf-intel-note">Items are filtered by each site’s specialist scope. Publication status, source type and dates are shown; verify technical claims against the linked primary source.</small></section><div class="mf-groups">'+groups.map(g=>'<section class="mf-group"><h3>'+esc(g.title)+'</h3><div class="mf-links">'+g.links.map(([label,url,key])=>'<a class="mf-chip" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+brandIcon(key)+'<span>'+esc(label)+'</span></a>').join('')+'</div></section>').join('')+'</div><section class="mf-fractal"><div class="mf-section-head"><h3>Fractal system-of-systems tree</h3><span>Root → trunk → branches → leaves → fruits</span></div><details class="mf-tree-details"><summary>Expand the complete fractal website & repository tree</summary><ul class="mf-tree-root" id="mf-tree-root">'+treeNode(fractalTree)+'</ul></details></section><div class="mf-groups">'+resourceGroups.map(resourceGroup).join('')+'</div><div class="mf-bottom"><span>© M.A.S.A. · Mohammad Amin Saleh Ahmadi</span><span>Official websites & public profiles</span></div></div>';
 document.body.appendChild(footer);
 loadSiteIntelligence(footer.querySelector('#mf-site-intelligence'));
 loadCanonicalFooterTree();
 loadFractalExplorer();
 loadLearningStack();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build,{once:true});else build();
})();