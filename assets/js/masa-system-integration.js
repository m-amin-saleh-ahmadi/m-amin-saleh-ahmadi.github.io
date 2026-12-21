(() => {
"use strict";
if (window.MASA_SYSTEM && window.MASA_SYSTEM.version === 1) return;
const KEY = "masa-system-data-contract-v1";
const clone = value => value == null ? value : JSON.parse(JSON.stringify(value));
const now = () => new Date().toISOString();
let store = {version:1,study:null,aoi:null,layers:{},hazard:null,exposure:null,overlay:null,vulnerability:null,loss:null,aal:null,decision:null,events:[]};
try { const saved=JSON.parse(localStorage.getItem(KEY)); if(saved?.version===1) store={...store,...saved}; } catch(e) {}
function record(type,payload,source) {
  const item={type,source:source||"browser-module",at:now(),payload:clone(payload)};
  store.events.push({type:item.type,source:item.source,at:item.at});
  if(store.events.length>100) store.events=store.events.slice(-100);
  if(type==="aoi") store.aoi=item;
  else if(type==="layer") store.layers[payload.name||("layer-"+Object.keys(store.layers).length)]=item;
  else if(Object.prototype.hasOwnProperty.call(store,type)) store[type]=item;
  try { localStorage.setItem(KEY,JSON.stringify(store)); } catch(e) { console.warn("M.A.S.A. data contract persistence unavailable",e); }
  document.dispatchEvent(new CustomEvent("masa:system:data",{detail:item}));
  if(window.MASA_RiskWorkflow?.ingest) window.MASA_RiskWorkflow.ingest(type,payload,source);
  renderStatus();
  return item;
}
function status() {
  const id="masaSystemIntegrationStatus";
  let node=document.getElementById(id);
  if(!node) {
    const target=document.getElementById("masa-riskchanges-system");
    if(!target) return;
    node=document.createElement("div");node.id=id;node.className="rc-output";
    const head=target.querySelector(".rc-callout"); if(head)head.insertAdjacentElement("afterend",node); else target.prepend(node);
  }
  const labels=[["aoi","AOI"],["hazard","Hazard"],["exposure","Exposure"],["overlay","GIS overlay"],["vulnerability","Vulnerability"],["loss","Loss"],["aal","AAL"],["decision","Decision"]];
  node.innerHTML="<b>Shared system data bus · live module lineage</b><div style='display:flex;flex-wrap:wrap;gap:6px;margin-top:8px'>"+labels.map(([k,l])=>"<span class='pill' style='opacity:"+(store[k]?"1":".45")+"'>"+l+": "+(store[k]?"connected":"waiting")+"</span>").join("")+"</div><p style='margin:8px 0 0'>"+store.events.length+" data hand-offs recorded · schema v1 · local browser state</p>";
}
function readJSON(file) { return file.text().then(JSON.parse); }
function bindFile(id,type,source) {
  const el=document.getElementById(id); if(!el||el.dataset.masaBound)return;
  el.dataset.masaBound="1";
  el.addEventListener("change",async()=>{
    const file=el.files?.[0];if(!file)return;
    try { const data=await readJSON(file);record(type,{name:file.name,geojson:data,featureCount:data.features?.length??(data.type==="Feature"?1:0)},source); }
    catch(e){record("dataError",{file:file.name,message:e.message},source);}
  });
}
function bind() {
  bindFile("gisHazardFile","hazard","GIS Spatial Analysis");
  bindFile("gisExposureFile","exposure","GIS Spatial Analysis");
  bindFile("rcHazard","hazard","RiskChanges Engine");
  bindFile("rcAssets","exposure","RiskChanges Engine");
  bindFile("rcAdmin","admin","RiskChanges Engine");
  document.addEventListener("masa:hub:aoi",e=>record("aoi",e.detail,"Geospatial Data Hub"));
  document.addEventListener("masa:hub:layer",e=>record("layer",e.detail,"Geospatial Data Hub"));
  document.addEventListener("masa:gis:overlay",e=>record("overlay",e.detail,"GIS Spatial Analysis"));
  document.addEventListener("masa:risk:exposure",e=>record("exposureResult",e.detail,"RiskChanges Engine"));
  document.addEventListener("masa:risk:loss",e=>record("loss",e.detail,"RiskChanges Engine"));
  const run=document.getElementById("runGIS");
  if(run&&!run.dataset.masaBound){run.dataset.masaBound="1";run.addEventListener("click",()=>setTimeout(()=>{
    const total=Number(document.getElementById("gisTotal")?.textContent)||0;
    const affected=Number(document.getElementById("gisAffected")?.textContent)||0;
    const share=total?affected/total:0;
    record("overlay",{totalFeatures:total,affectedFeatures:affected,affectedShare:share,scenario:document.getElementById("gisScenario")?.value||"",hazardFile:document.getElementById("gisHazardFile")?.files?.[0]?.name||null,exposureFile:document.getElementById("gisExposureFile")?.files?.[0]?.name||null,method:"Existing GIS module binary feature intersection; see its method limitations."},"GIS Spatial Analysis");
  },0));}
  const hubMap=document.getElementById("hubGeoJSON");
  if(hubMap&&!hubMap.dataset.masaBound){hubMap.dataset.masaBound="1";hubMap.addEventListener("change",()=>setTimeout(()=>{if(window.MASA_GIS_LAYERS)record("layerRegistry",window.MASA_GIS_LAYERS,"Geospatial Data Hub");},250));}
  status();
}
window.MASA_SYSTEM={
  version:1,
  publish:record,
  getSnapshot:()=>clone(store),
  getLineage:()=>clone(store.events),
  clear:()=>{store={version:1,study:null,aoi:null,layers:{},hazard:null,exposure:null,overlay:null,vulnerability:null,loss:null,aal:null,decision:null,events:[]};localStorage.removeItem(KEY);status();},
  bindAOI:()=>{if(window.MASA_AOI)record("aoi",window.MASA_AOI,"Geospatial Data Hub");}
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bind,{once:true});else bind();
})();