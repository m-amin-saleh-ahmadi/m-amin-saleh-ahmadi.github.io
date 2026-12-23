(()=>{'use strict';
const $=id=>document.getElementById(id);
const status=(id,msg)=>{const n=$(id);if(n)n.textContent=msg;};
let map,viewer,active='2d',geojson=null,activeName='Imported layer',sharedLayers=[];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function asFC(data){if(data.type==='FeatureCollection')return data;if(data.type==='Feature')return {type:'FeatureCollection',features:[data]};return {type:'FeatureCollection',features:[{type:'Feature',properties:{},geometry:data}]};}
function updateCount(){ $('featureCount').textContent=geojson?.features?.length||0; $('layerCount').textContent=sharedLayers.length; }
function fitBounds(fc){
 const coords=[];const walk=x=>{if(Array.isArray(x)&&typeof x[0]==='number'&&typeof x[1]==='number')coords.push(x);else if(Array.isArray(x))x.forEach(walk);};(fc.features||[]).forEach(f=>walk(f.geometry?.coordinates));
 if(!coords.length)return null;return [[Math.min(...coords.map(x=>x[0])),Math.min(...coords.map(x=>x[1]))],[Math.max(...coords.map(x=>x[0])),Math.max(...coords.map(x=>x[1]))]];
}
function draw(){
 if(!geojson)return;
 if(active==='2d'&&map){if(map.getSource('masa-data'))map.getSource('masa-data').setData(geojson);else{map.addSource('masa-data',{type:'geojson',data:geojson});map.addLayer({id:'masa-fill',type:'fill',source:'masa-data',filter:['==',['geometry-type'],'Polygon'],paint:{'fill-color':'#26b9a8','fill-opacity':.24,'fill-outline-color':'#75e4d7'}});map.addLayer({id:'masa-line',type:'line',source:'masa-data',filter:['in',['geometry-type'],['literal',['LineString','MultiLineString']]],paint:{'line-color':'#75e4d7','line-width':3}});map.addLayer({id:'masa-point',type:'circle',source:'masa-data',filter:['in',['geometry-type'],['literal',['Point','MultiPoint']]],paint:{'circle-radius':6,'circle-color':'#f1bd62','circle-stroke-color':'#102238','circle-stroke-width':1.5}});}}
 if(active==='3d'&&viewer){viewer.dataSources.removeAll();viewer.dataSources.add(Cesium.GeoJsonDataSource.load(geojson,{stroke:Cesium.Color.fromCssColorString('#75e4d7'),fill:Cesium.Color.fromCssColorString('#26b9a8').withAlpha(.25),strokeWidth:3,clampToGround:true})).then(ds=>viewer.flyTo(ds));}
 updateCount();
}
function init2d(){
 if(!window.maplibregl){status('mapStatus','MapLibre failed to load. Check CDN access.');return;}
 map=new maplibregl.Map({container:'maplibreContainer',style:'https://tiles.openfreemap.org/styles/liberty',center:[10,51],zoom:3,attributionControl:true});
 map.addControl(new maplibregl.NavigationControl(),'top-right');map.addControl(new maplibregl.ScaleControl(),'bottom-left');
 map.on('load',()=>{status('mapStatus','MapLibre ready · open basemap · local GeoJSON processing.');if(geojson)draw();});
 map.on('error',e=>{if(e?.error)status('mapStatus','MapLibre notice: '+e.error.message);});
}
function init3d(){
 if(!window.Cesium){status('mapStatus','CesiumJS failed to load. Check CDN access.');return;}
 if(viewer)return;
 Cesium.buildModuleUrl.setBaseUrl('https://cdn.jsdelivr.net/npm/cesium@1.131.0/Build/Cesium/');
 viewer=new Cesium.Viewer('cesiumContainer',{baseLayer:false,baseLayerPicker:false,geocoder:false,homeButton:true,sceneModePicker:true,navigationHelpButton:false,animation:false,timeline:false,fullscreenButton:true,terrainProvider:new Cesium.EllipsoidTerrainProvider()});
 viewer.imageryLayers.addImageryProvider(new Cesium.UrlTemplateImageryProvider({url:'https://tile.openstreetmap.org/{z}/{x}/{y}.png',credit:'© OpenStreetMap contributors'}));
 viewer.camera.setView({destination:Cesium.Cartesian3.fromDegrees(10,25,18000000)});
 if(geojson)draw();status('mapStatus','CesiumJS ready · 3D globe · ellipsoid terrain (no ion token).');
}
function switchMode(mode){
 active=mode;const a=mode==='2d';$('maplibreContainer').style.display=a?'block':'none';$('cesiumContainer').style.display=a?'none':'block';
 $('mode2d').setAttribute('aria-pressed',String(a));$('mode3d').setAttribute('aria-pressed',String(!a));$('mode2d').classList.toggle('primary',a);$('mode3d').classList.toggle('primary',!a);
 if(a){if(map){map.resize();if(geojson)draw();}}else{init3d();if(viewer){viewer.resize();if(geojson)draw();}}
}
function renderRegistry(){
 const el=$('layerRegistry');el.innerHTML='';
 sharedLayers.forEach(m=>{const p=m.payload||m;const b=document.createElement('button');b.textContent=(p.name||p.id||'Shared layer')+' · '+(p.featureCount??'?')+' features';b.addEventListener('click',async()=>{try{const layer=await window.MASA_SYSTEM?.getLayer(p.id);if(!layer?.data)throw Error('Layer data not available in local browser storage.');geojson=asFC(layer.data);activeName=layer.name||'Shared layer';draw();status('mapStatus','Loaded shared layer: '+activeName);}catch(e){status('mapStatus',e.message);}});el.appendChild(b);});
 if(!sharedLayers.length)el.textContent='No shared layers found in this browser profile.';
}
function fit(){if(!geojson)return;const b=fitBounds(geojson);if(!b)return;if(active==='2d'&&map)map.fitBounds(b,{padding:50,maxZoom:14});else if(viewer)viewer.camera.flyTo({destination:Cesium.Rectangle.fromDegrees(b[0][0],b[0][1],b[1][0],b[1][1])});}
$('mode2d').addEventListener('click',()=>switchMode('2d'));$('mode3d').addEventListener('click',()=>switchMode('3d'));
$('geoFile').addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f)return;try{
 const ext=f.name.toLowerCase().split('.').pop();
 if(ext==='zip'){
  if(!window.shp)throw Error('Shapefile reader did not load.');
  const result=await window.shp(await f.arrayBuffer());
  const first=result?.type?result:Object.values(result||{}).find(x=>x?.type);
  if(!first)throw Error('No readable GeoJSON layer found in Shapefile ZIP.');
  geojson=asFC(first);activeName=f.name;
 }else if(ext==='tif'||ext==='tiff'){
  if(!window.GeoTIFF)throw Error('GeoTIFF reader did not load.');
  const tiff=await GeoTIFF.fromArrayBuffer(await f.arrayBuffer()),img=await tiff.getImage();
  const box=img.getBoundingBox(),keys=img.getGeoKeys?.()||{};
  status('mapStatus','GeoTIFF inspected · '+img.getWidth()+' × '+img.getHeight()+' px · '+img.getSamplesPerPixel()+' band(s) · EPSG '+(keys.ProjectedCSTypeGeoKey||keys.GeographicTypeGeoKey||'not declared')+' · bbox '+box.map(v=>Number(v).toFixed(5)).join(', ')+'. Raster is inspected, not yet rendered as a map layer.');
  return;
 }else{
  const parsed=JSON.parse(await f.text());geojson=asFC(parsed);activeName=f.name;
 }
 draw();fit();status('mapStatus','Imported '+f.name+' · '+geojson.features.length+' features.');
 }catch(err){status('mapStatus','Import failed: '+err.message);}});
$('fitData').addEventListener('click',fit);
$('exportData').addEventListener('click',()=>{if(!geojson){status('mapStatus','No active GeoJSON to export.');return;}const blob=new Blob([JSON.stringify(geojson,null,2)],{type:'application/geo+json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='masa-geospatial-layer.geojson';a.click();URL.revokeObjectURL(url);});
$('publishData').addEventListener('click',async()=>{try{if(!geojson)throw Error('Import or load a GeoJSON layer first.');if(!window.MASA_SYSTEM?.publishLayer)throw Error('M.A.S.A. shared data service is unavailable.');const meta=await window.MASA_SYSTEM.publishLayer(activeName,'vector',geojson,'Unified Geospatial Engine');status('mapStatus','Published to shared study store · '+meta.id);const s=window.MASA_SYSTEM.getSnapshot();sharedLayers=Object.values(s.layers||{});renderRegistry();updateCount();}catch(e){status('mapStatus','Publish failed: '+e.message);}});
$('clearData').addEventListener('click',()=>{geojson=null;if(map?.getSource('masa-data')){['masa-fill','masa-line','masa-point'].forEach(id=>{if(map.getLayer(id))map.removeLayer(id)});map.removeSource('masa-data');}if(viewer)viewer.dataSources.removeAll();updateCount();status('mapStatus','Active layer cleared. Shared study data was not deleted.');});
$('calcArea').addEventListener('click',()=>{if(!geojson)return status('analysisOutput','Load a GeoJSON layer first.');let area=0;geojson.features.forEach(f=>{if(['Polygon','MultiPolygon'].includes(f.geometry?.type))area+=turf.area(f);});status('analysisOutput','Polygon area: '+(area/1e6).toFixed(4)+' km² (Turf.js geodesic area). Non-polygon features excluded.');});
$('calcLength').addEventListener('click',()=>{if(!geojson)return status('analysisOutput','Load a GeoJSON layer first.');let length=0;geojson.features.forEach(f=>{if(['LineString','MultiLineString'].includes(f.geometry?.type))length+=turf.length(f,{units:'kilometers'});});status('analysisOutput','Line length: '+length.toFixed(4)+' km (Turf.js geodesic length). Non-line features excluded.');});
$('calcBuffer').addEventListener('click',()=>{if(!geojson)return status('analysisOutput','Load a GeoJSON layer first.');try{const pts=geojson.features.filter(f=>['Point','MultiPoint','LineString','MultiLineString','Polygon','MultiPolygon'].includes(f.geometry?.type));if(!pts.length)throw Error('No supported geometries.');const fc=turf.featureCollection(pts.map(f=>turf.buffer(f,1,{units:'kilometers'})).filter(Boolean));if(!fc.features.length)throw Error('Buffer operation returned no features.');geojson=fc;activeName='1 km buffer · '+activeName;draw();status('analysisOutput','Created 1 km geodesic buffer features using Turf.js. Original active layer replaced in this view; export it before clearing if needed.');}catch(e){status('analysisOutput','Buffer failed: '+e.message);}});
function connectShared(){
 if(!window.MASA_SYSTEM){status('studyStatus','Shared data service unavailable; local map mode remains available.');return;}
 const s=window.MASA_SYSTEM.getSnapshot();sharedLayers=Object.values(s.layers||{});renderRegistry();updateCount();
 const study=s.study?.payload?.project||s.study?.payload?.name||'No named study';status('studyStatus','Shared browser study: '+study+' · '+(s.events||[]).length+' recorded hand-offs.');
 document.addEventListener('masa:system:data',e=>{const snap=window.MASA_SYSTEM.getSnapshot();sharedLayers=Object.values(snap.layers||{});renderRegistry();updateCount();});
}
function runtime(){const checks=[['MapLibre GL JS',!!window.maplibregl],['CesiumJS',!!window.Cesium],['Turf.js',!!window.turf],['PROJ coordinate engine',!!window.proj4],['Shapefile reader',!!window.shp],['GeoTIFF reader',!!window.GeoTIFF],['PMTiles protocol library',!!window.pmtiles],['M.A.S.A. data bus',!!window.MASA_SYSTEM],['Rust/WASM module',!!window.MASA_RUST_GIS]];status('runtimeStatus',checks.map(([n,ok])=>(ok?'✓ ':'○ ')+n+(n==='Rust/WASM module'&&!ok?' · source bridge only, build pending':'')).join('  ·  '));}
init2d();connectShared();runtime();
})();