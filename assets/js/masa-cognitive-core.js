(()=>{'use strict';
const ROOT='https://m-amin-saleh-ahmadi.github.io/';
const REGISTRY=ROOT+'data/singular-cognitive-registry.json';
const GRAPH=ROOT+'data/knowledge-graph.json';
const NS=window.MASA=window.MASA||{};
if(NS.Cognitive&&NS.Cognitive.version)return;
let registryPromise=null,graphPromise=null,serverGraphPromise=null;
const readJson=async url=>{const response=await fetch(url,{cache:'no-cache',credentials:'omit'});if(!response.ok)throw new Error('Cognitive registry request failed ('+response.status+')');return response.json();};
const apiBase=()=>String(window.MASA_COGNITIVE_API_BASE||document.querySelector('meta[name="masa-cognitive-api"]')?.content||'').trim().replace(/\/$/,'');
function getRegistry(options={}){if(options.refresh)registryPromise=null;if(!registryPromise)registryPromise=readJson(REGISTRY).then(data=>{if(data.core_id!=='masa-singular-cognitive-core'||!Array.isArray(data.sites)||!Array.isArray(data.dependencies))throw new Error('Invalid singular cognitive registry');window.dispatchEvent(new CustomEvent('masa:cognitive:registry-ready',{detail:{sites:data.sites.length,modules:data.sites.reduce((n,s)=>n+s.modules.length,0)}}));return data}).catch(error=>{registryPromise=null;throw error});return registryPromise;}
function getGraph(options={}){if(options.refresh)graphPromise=null;if(!graphPromise)graphPromise=readJson(GRAPH).then(data=>{if(data.graph_id!=='masa-federated-knowledge-graph'||!Array.isArray(data.nodes)||!Array.isArray(data.edges))throw new Error('Invalid federated knowledge graph');return data}).catch(error=>{graphPromise=null;throw error});return graphPromise;}
async function getServerGraph(options={}){const base=apiBase();if(!base)throw new Error('Persistent D1 API base is not configured on this page');if(options.refresh)serverGraphPromise=null;if(!serverGraphPromise)serverGraphPromise=readJson(base+'/api/cognitive/graph').catch(error=>{serverGraphPromise=null;throw error});return serverGraphPromise;}
async function findSite(siteId){const registry=await getRegistry();return registry.sites.find(site=>site.id===siteId)||null;}
async function modulesForSite(siteId){const registry=await getRegistry(),site=registry.sites.find(item=>item.id===siteId);return site?site.modules.map(module_id=>({site_id:siteId,module_id,key:siteId+':'+module_id})):[];}
async function getStatus(){const registry=await getRegistry(),graph=await getGraph();return{version:'1.0.0',core_id:registry.core_id,sites:registry.sites.length,modules:registry.sites.reduce((n,s)=>n+s.modules.length,0),knowledge_nodes:graph.nodes.length,knowledge_edges:graph.edges.length,persistent_api_configured:!!apiBase(),runtime_mode:apiBase()?'federated-read-only-api':'versioned-static-registry',automatic_model_promotion:false};}
NS.Cognitive={version:'1.0.0',root:ROOT,registryUrl:REGISTRY,graphUrl:GRAPH,getRegistry,getGraph,getServerGraph,findSite,modulesForSite,getStatus};
getStatus().then(status=>window.dispatchEvent(new CustomEvent('masa:cognitive:ready',{detail:status}))).catch(error=>window.dispatchEvent(new CustomEvent('masa:cognitive:error',{detail:{message:error.message}})));
})();