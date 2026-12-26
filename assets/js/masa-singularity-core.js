(()=>{'use strict';
/**
 * M.A.S.A. Singularity Core
 * Read-only federation layer for GitHub Pages specialist sites.
 * No credentials, writes, publication, or external hosting are used here.
 */
const ROOT='https://m-amin-saleh-ahmadi.github.io/';
const REGISTRY_URL=ROOT+'data/network-registry.json';
const GRAPH_URL=ROOT+'data/network-reference-graph.json';
const VERSION='1.0.0';
const NS=window.MASA=window.MASA||{};
if(NS.Singularity&&NS.Singularity.version)return;
let registryPromise=null,graphPromise=null,registry=null,graph=null;
const listeners=new Map();
const collections=d=>['sites','capabilities','social_channels','brand_branches'].flatMap(k=>(Array.isArray(d?.[k])?d[k]:[]).map(x=>({...x,record_type:k})));
const emit=(type,detail={})=>{
 const eventName='masa:'+type;
 window.dispatchEvent(new CustomEvent(eventName,{detail}));
 (listeners.get(type)||[]).forEach(fn=>{try{fn(detail)}catch(error){setTimeout(()=>{throw error},0)}});
};
async function readJson(url){
 const response=await fetch(url,{cache:'no-cache',credentials:'omit'});
 if(!response.ok)throw new Error('M.A.S.A. registry request failed ('+response.status+'): '+url);
 return response.json();
}
function getRegistry(options={}){
 if(options.refresh)registryPromise=null;
 if(!registryPromise)registryPromise=readJson(REGISTRY_URL).then(data=>{
  if(!data||!data.schema_version||!Array.isArray(data.sites))throw new Error('Invalid M.A.S.A. network registry schema');
  registry=data;emit('registry:loaded',{schema_version:data.schema_version,updated:data.updated||null,counts:{sites:(data.sites||[]).length,capabilities:(data.capabilities||[]).length,social_channels:(data.social_channels||[]).length,brand_branches:(data.brand_branches||[]).length}});
  return data;
 }).catch(error=>{registryPromise=null;emit('registry:error',{message:error.message});throw error});
 return registryPromise;
}
function getGraph(options={}){
 if(options.refresh)graphPromise=null;
 if(!graphPromise)graphPromise=readJson(GRAPH_URL).then(data=>{
  if(!data||!Array.isArray(data.nodes)||!Array.isArray(data.edges))throw new Error('Invalid M.A.S.A. reference graph schema');
  graph=data;emit('graph:loaded',{nodes:data.nodes.length,edges:data.edges.length});return data;
 }).catch(error=>{graphPromise=null;emit('graph:error',{message:error.message});throw error});
 return graphPromise;
}
async function find(id){const data=await getRegistry();return collections(data).find(x=>x.id===id)||null}
async function search(query='',options={}){
 const data=await getRegistry(),q=String(query||'').trim().toLocaleLowerCase();
 const allowed=options.types?new Set(options.types):null;
 return collections(data).filter(item=>(!allowed||allowed.has(item.record_type))&&(!q||[item.id,item.name,item.short,item.scope,item.platform,item.brand,...(item.tags||[])].filter(Boolean).join(' ').toLocaleLowerCase().includes(q)));
}
async function related(id){const g=await getGraph();const ids=new Set(g.edges.filter(e=>e.from===id||e.to===id).map(e=>e.from===id?e.to:e.from));return g.nodes.filter(n=>ids.has(n.id))}
function subscribe(type,handler){
 if(typeof handler!=='function')throw new TypeError('handler must be a function');
 const set=listeners.get(type)||new Set();set.add(handler);listeners.set(type,set);
 return ()=>{set.delete(handler);if(!set.size)listeners.delete(type)};
}
function notify(type,detail){emit(type,detail)}
const api={
 version:VERSION,root:ROOT,registryUrl:REGISTRY_URL,graphUrl:GRAPH_URL,
 getRegistry,getGraph,find,search,related,subscribe,notify,
 get status(){return {version:VERSION,registryLoaded:!!registry,graphLoaded:!!graph,registryVersion:registry?.schema_version||null,updated:registry?.updated||null}}
};
NS.Singularity=api;
NS.getRegistry=getRegistry;
NS.searchNetwork=search;
getRegistry().catch(()=>{});
})();
