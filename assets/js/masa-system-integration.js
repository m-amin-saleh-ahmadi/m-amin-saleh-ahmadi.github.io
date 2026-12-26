(()=>{'use strict';
const KEY='masa-system-data-contract-v2',DB='masa-engineering-study-v1',STORE='geojson-layers';
const clone=x=>x==null?x:JSON.parse(JSON.stringify(x)),now=()=>new Date().toISOString();
let state={version:2,study:null,aoi:null,layers:{},overlay:null,riskStudio:null,riskChanges:{risk:null,resilience:null,uncertainty:null,exposure:null},events:[]};
try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(v&&v.version===2)state={...state,...v};else if(v&&v.version===1)state={...state,study:v.study||null,aoi:v.aoi||null,layers:v.layers||{},overlay:v.overlay||null,events:v.events||[]};}catch(e){}
let dbPromise=null;
function db(){if(!('indexedDB'in window))return Promise.reject(Error('IndexedDB unavailable'));if(dbPromise)return dbPromise;dbPromise=new Promise((resolve,reject)=>{const q=indexedDB.open(DB,1);q.onupgradeneeded=()=>{const d=q.result;if(!d.objectStoreNames.contains(STORE))d.createObjectStore(STORE,{keyPath:'id'});};q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error||Error('IndexedDB open failed'));});return dbPromise;}
async function dbPut(item){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction(STORE,'readwrite');tx.objectStore(STORE).put(item);tx.oncomplete=()=>resolve(true);tx.onerror=()=>reject(tx.error||Error('IndexedDB write failed'));});}
async function dbGet(id){const d=await db();return new Promise((resolve,reject)=>{const q=d.transaction(STORE,'readonly').objectStore(STORE).get(id);q.onsuccess=()=>resolve(q.result||null);q.onerror=()=>reject(q.error||Error('IndexedDB read failed'));});}
async function dbClear(){try{const d=await db();await new Promise((resolve,reject)=>{const tx=d.transaction(STORE,'readwrite');tx.objectStore(STORE).clear();tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}catch(e){}}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){console.warn('M.A.S.A. study metadata could not be persisted',e);}}
function emit(item){document.dispatchEvent(new CustomEvent('masa:system:data',{detail:clone(item)}));render();}
function record(type,payload={},source='browser-module'){
 const item={type,source,at:now(),payload:clone(payload)};
 state.events.push({type,source,at:item.at});if(state.events.length>200)state.events=state.events.slice(-200);
 if(type==='study')state.study=item;
 else if(type==='aoi')state.aoi=item;
 else if(type==='layer'&&payload.id)state.layers[payload.id]=item;
 else if(type==='overlay')state.overlay=item;
 else if(type==='riskStudio')state.riskStudio=item;
 else if(type==='riskChangesRisk')state.riskChanges.risk=item;
 else if(type==='riskChangesResilience')state.riskChanges.resilience=item;
 else if(type==='riskChangesUncertainty')state.riskChanges.uncertainty=item;
 else if(type==='riskChangesExposure')state.riskChanges.exposure=item;
 else if(type==='decision')state.riskStudio={...(state.riskStudio||{}),decision:item};
 persist();emit(item);return item;
}
async function publishLayer(name,kind,data,source='GIS'){
 if(!data||!['FeatureCollection','Feature','Polygon','MultiPolygon','Point','MultiPoint','LineString','MultiLineString'].includes(data.type))throw Error('Unsupported GeoJSON layer type.');
 const id='layer-'+kind+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
 const fc=data.type==='FeatureCollection'?data:data.type==='Feature'?{type:'FeatureCollection',features:[data]}:{type:'FeatureCollection',features:[{type:'Feature',properties:{},geometry:data}]};
 const item={id,name,kind,source,featureCount:fc.features.length,geometryTypes:[...new Set(fc.features.map(f=>f.geometry?.type).filter(Boolean))],storedAt:now(),storage:'IndexedDB',crs:'RFC 7946 expected; source CRS must be independently verified',data:fc};
 await dbPut(item);
 const meta={id,name,kind,source,featureCount:item.featureCount,geometryTypes:item.geometryTypes,storedAt:item.storedAt,storage:item.storage,crs:item.crs};
 record('layer',meta,source);return meta;
}
async function getLayer(id){const item=await dbGet(id);return item?{...item}:null;}
async function getLatestLayer(kind){const metas=Object.values(state.layers).filter(x=>x.payload?.kind===kind).sort((a,b)=>String(b.at).localeCompare(String(a.at)));if(!metas.length)return null;return getLayer(metas[0].payload.id);}
function render(){
 const s=state,modules=[['GIS hazard',Object.values(s.layers).some(x=>x.payload?.kind==='hazard')],['GIS exposure',Object.values(s.layers).some(x=>x.payload?.kind==='exposure')],['Study AOI',!!s.aoi],['GIS overlay',!!s.overlay],['RiskChanges AAL',!!s.riskChanges.risk],['RiskChanges resilience',!!s.riskChanges.resilience],['Risk studio',!!s.riskStudio]];
 const pills=modules.map(([n,on])=>'<span class="tag" style="opacity:'+(on?'1':'.48')+'">'+n+': '+(on?'ready':'waiting')+'</span>').join(' ');
 const a=s.riskChanges.risk?.payload?.annualAverageLoss, c=s.riskStudio?.payload?.results?.cba?.npv;
 const summary=(s.study?.payload?.project||'No active study')+' · '+s.events.length+' hand-offs · '+(a==null?'RiskChanges AAL pending':'RiskChanges AAL '+Number(a).toLocaleString())+(c==null?'':' · NPV '+Number(c).toLocaleString());
 document.querySelectorAll('[data-masa-bus-status]').forEach(n=>{n.innerHTML=pills+'<p class="muted" style="margin:8px 0 0">'+escapeHtml(summary)+'</p>';});
}
function escapeHtml(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function on(id,event,fn){const el=document.getElementById(id);if(el&&!el.dataset.masaBusBound){el.dataset.masaBusBound='1';el.addEventListener(event,fn);}}
function bind(){
 document.addEventListener('masa:hub:aoi',e=>{if(e.detail)publishLayer('Study Area of Interest','aoi',e.detail,'Geospatial Data Hub').then(m=>record('aoi',m,'Geospatial Data Hub')).catch(err=>record('dataError',{message:err.message},'Geospatial Data Hub'));else record('aoi',{cleared:true},'Geospatial Data Hub');});
 document.addEventListener('masa:hub:registry',e=>record('registry',{layers:e.detail||[]},'Geospatial Data Hub'));
 document.addEventListener('masa:hub:layer',e=>{const d=e.detail||{};if(d.geojson)publishLayer(d.name||'GIS layer',d.kind||'vector',d.geojson,'Geospatial Data Hub').catch(err=>record('dataError',{message:err.message},'Geospatial Data Hub'));});
 document.addEventListener('masa:gis:overlay',e=>record('overlay',e.detail||{},'GIS Spatial Analysis'));
 document.addEventListener('masa:risk:exposure',e=>record('riskChangesExposure',e.detail||{},'RiskChanges Engine'));
 document.addEventListener('masa:risk:loss',e=>record('riskChangesRisk',e.detail||{},'RiskChanges Engine'));
 on('runGIS','click',()=>setTimeout(()=>{const total=Number(document.getElementById('gisTotal')?.textContent?.replaceAll(',',''))||0,affected=Number(document.getElementById('gisAffected')?.textContent?.replaceAll(',',''))||0;record('overlay',{totalFeatures:total,affectedFeatures:affected,affectedShare:total?affected/total:0,scenario:document.getElementById('gisScenario')?.value||'',method:'Binary feature intersection. Not fractional damage or probabilistic risk.'},'GIS Spatial Analysis');},0));
 if(window.MASA_AOI)document.dispatchEvent(new CustomEvent('masa:hub:aoi',{detail:window.MASA_AOI}));
 render();
}
window.MASA_SYSTEM={version:2,publish:record,publishLayer,getLayer,getLatestLayer,getSnapshot:()=>clone(state),getLineage:()=>clone(state.events),setStudy:p=>record('study',p,'Risk Studio'),clear:async()=>{state={version:2,study:null,aoi:null,layers:{},overlay:null,riskStudio:null,riskChanges:{risk:null,resilience:null,uncertainty:null,exposure:null},events:[]};persist();await dbClear();render();},bindAOI:()=>{if(window.MASA_AOI)document.dispatchEvent(new CustomEvent('masa:hub:aoi',{detail:window.MASA_AOI}));}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();
})();