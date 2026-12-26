(()=>{'use strict';
const E=window.MASARiskEngine,$=id=>document.getElementById(id);
const example={
 assets:[
  {id:'A-01',name:'Residential block',value:12500000,currency:'USD',priceYear:2026,exposure:0.85,population:420,quantity:95},
  {id:'A-02',name:'Hospital',value:42000000,currency:'USD',priceYear:2026,exposure:1,population:210,quantity:1},
  {id:'A-03',name:'Water pumping station',value:8500000,currency:'USD',priceYear:2026,exposure:0.65,population:12,quantity:1}
 ],
 hazards:[
  {id:'FLOOD-100',name:'Flood-only event rate · joint component excluded',frequency:0.0095,intensity:2.0,curve:[[0,0],[0.5,0.05],[1,0.2],[2,0.55],[3,0.85],[4,1]]},
  {id:'QUAKE-475',name:'Earthquake-only event rate · joint component excluded',frequency:(1/475)-0.0005,intensity:0.65,curve:[[0,0],[0.1,0.02],[0.3,0.18],[0.6,0.55],[1,0.9],[1.5,1]]},
  {id:'HEAT-10',name:'Extreme heat event',frequency:0.1,intensity:38,curve:[[25,0],[30,0.02],[35,0.12],[40,0.35],[45,0.7],[50,1]]},
  {id:'WILDFIRE-20',name:'Wildfire intensity scenario',frequency:0.02,intensity:3,curve:[[0,0],[1,0.08],[2,0.3],[3,0.65],[4,0.9],[5,1]]},
  {id:'LANDSLIDE-200',name:'Landslide intensity scenario',frequency:0.005,intensity:0.6,curve:[[0,0],[0.2,0.05],[0.4,0.2],[0.6,0.55],[0.8,0.85],[1,1]]},
  {id:'DROUGHT-20',name:'Drought severity scenario',frequency:0.05,intensity:0.7,curve:[[0,0],[0.2,0.02],[0.4,0.1],[0.6,0.3],[0.8,0.65],[1,1]]},
  {id:'WINDSTORM-30',name:'Severe windstorm scenario',frequency:0.03,intensity:45,curve:[[0,0],[20,0.03],[30,0.15],[40,0.4],[50,0.75],[60,1]]}
 ],
 jointEvents:[{id:'FLOOD-QUAKE',name:'Flood + earthquake cascade',hazardIds:['FLOOD-100','QUAKE-475'],frequency:0.0005,interaction:0.2}]
};
const defaultUncertainty={type:'lognormal',params:{mu:0,sigma:0.25}};
let lastRisk=null,lastMC=null,lastRes=null;
let sharedGeo={hazard:null,assets:null,aoi:null};
function busPublish(type,payload){try{if(window.MASA_SYSTEM?.publish)window.MASA_SYSTEM.publish(type,payload,'RiskChanges Engine');}catch(e){console.warn('Shared study hand-off failed',e);}}
async function importSharedGIS(){if(!window.MASA_SYSTEM?.getSnapshot)throw Error('Shared study bus is unavailable. Open the main M.A.S.A. page in the same browser first.');const snap=window.MASA_SYSTEM.getSnapshot();const [hz,ex]=await Promise.all([window.MASA_SYSTEM.getLatestLayer('hazard'),window.MASA_SYSTEM.getLatestLayer('exposure')]);if(!hz||!ex)throw Error('The shared bus needs both a GIS hazard footprint and GIS exposure layer. Load both on the main M.A.S.A. map first.');sharedGeo.hazard=hz.data;sharedGeo.assets=ex.data;sharedGeo.aoi=null;if(snap.aoi?.payload?.id){const a=await window.MASA_SYSTEM.getLayer(snap.aoi.payload.id);if(a?.data?.features?.length){const polys=a.data.features.filter(x=>['Polygon','MultiPolygon'].includes(x.geometry?.type));if(polys.length)sharedGeo.aoi=polys.length===1?polys[0]:polys.reduce((acc,x)=>acc?window.turf.union(window.turf.featureCollection([acc,x])):x,null);}}$('hazardGeoFile').value='';$('assetGeoFile').value='';const meta=snap.study?.payload;if(meta?.currency)$('currencyDefault').value=String(meta.currency).toUpperCase();if(Number.isInteger(Number(meta?.priceYear)))$('yearDefault').value=Number(meta.priceYear);$('geoStatus').textContent='Imported from shared M.A.S.A. study: '+hz.featureCount+' hazard features; '+ex.featureCount+' exposure features; '+(sharedGeo.aoi?'study AOI active':'no AOI registered')+'. Confirm value/currency/year property mappings, then compute spatial exposure.';busPublish('riskChangesExposure',{stage:'sharedGeoJSONImported',hazardLayerId:hz.id,exposureLayerId:ex.id,hazardFeatures:hz.featureCount,exposureFeatures:ex.featureCount,aoiApplied:!!sharedGeo.aoi},);return true;}
function clipToAOI(feature,aoi){const t=window.turf,g=feature.geometry.type;if(g==='Point')return t.booleanPointInPolygon(feature,aoi)?feature:null;if(g==='MultiPoint'){const coords=feature.geometry.coordinates.filter(c=>t.booleanPointInPolygon(t.point(c),aoi));return coords.length?{...feature,geometry:{type:'MultiPoint',coordinates:coords}}:null;}if(g==='Polygon'||g==='MultiPolygon'){try{const x=t.intersect(t.featureCollection([feature,aoi]));if(x)x.properties={...(feature.properties||{})};return x;}catch(e){return null;}}if(g==='LineString'||g==='MultiLineString'){const lines=g==='LineString'?[feature.geometry.coordinates]:feature.geometry.coordinates,blade=t.polygonToLine(aoi),parts=[];for(const coords of lines){const line=t.lineString(coords),split=t.lineSplit(line,blade);for(const seg of split.features){const len=t.length(seg,{units:'kilometers'});if(len>0&&t.booleanPointInPolygon(t.along(seg,len/2,{units:'kilometers'}),aoi))parts.push(seg.geometry.coordinates);}}return parts.length?{type:'Feature',properties:{...(feature.properties||{})},geometry:parts.length===1?{type:'LineString',coordinates:parts[0]}:{type:'MultiLineString',coordinates:parts}}:null;}return t.booleanIntersects(feature,aoi)?feature:null;}
const readJSON=id=>{try{return JSON.parse($(id).value);}catch(e){throw Error('Invalid JSON in '+id+': '+e.message);}};
const fmt=(v,d=2)=>Number.isFinite(v)?v.toLocaleString(undefined,{maximumFractionDigits:d}):'—';const money=(v,c)=>fmt(v)+' '+(c||'currency units');
const pct=v=>(100*v).toFixed(2)+'%';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function setStatus(msg,ok=false){$('status').textContent=msg;$('status').className=ok?'status good':'status';}
function renderTable(id,headers,rows){$(id).innerHTML='<div class="tablewrap"><table><thead><tr>'+headers.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';}
function chart(id,values,label){
 const c=$(id),ctx=c.getContext('2d'),w=c.width=c.clientWidth*devicePixelRatio,h=c.height=260*devicePixelRatio;ctx.scale(devicePixelRatio,devicePixelRatio);const W=c.clientWidth,H=260,p=36;
 ctx.clearRect(0,0,W,H);ctx.strokeStyle='#35506a';ctx.fillStyle='#a9bfd0';ctx.font='11px system-ui';
 for(let i=0;i<=4;i++){const y=p+(H-2*p)*i/4;ctx.beginPath();ctx.moveTo(p,y);ctx.lineTo(W-12,y);ctx.stroke();}
 if(!values.length)return;const max=Math.max(...values,1e-9),min=Math.min(...values,0),bw=(W-2*p)/values.length;
 ctx.fillStyle='#64c8d8';values.forEach((v,i)=>{const bh=(v-min)/(max-min||1)*(H-2*p);ctx.fillRect(p+i*bw,H-p-bh,Math.max(1,bw-2),bh);});
 ctx.fillStyle='#d8e7f1';ctx.fillText(label, p, 16);ctx.fillText(fmt(max,2),4,p+5);ctx.fillText(fmt(min,2),4,H-p);
}
function runRisk(){
 const model={assets:readJSON('assets'),hazards:readJSON('hazards'),jointEvents:readJSON('joint')};
 lastRisk=E.calculate(model);
 $('aal').textContent=money(lastRisk.annualAverageLoss,lastRisk.currency);$('assetValue').textContent=money(lastRisk.totalAssetValue,lastRisk.currency);$('exposedValue').textContent=money(lastRisk.exposedAssetValue,lastRisk.currency);$('pml').textContent=money(lastRisk.maximumScenarioLoss,lastRisk.currency);$('exposureFrac').textContent=pct(lastRisk.exposureFraction);$('populationExposure').textContent=fmt(lastRisk.exposedPopulation,0);
 renderTable('scenarioTable',['Scenario','Annual rate (events/year)','Event loss','Annualized contribution'],lastRisk.scenarioDetails.map(x=>[esc(x.label),fmt(x.annualFrequency,6),money(x.eventLoss,lastRisk.currency),money(x.annualizedContribution,lastRisk.currency)]));
 renderTable('assetTable',['Asset','Exposed value','Exposed population','Exposed quantity','AAL contribution','AAL share'],lastRisk.assetRisk.map(x=>[esc(x.asset.name),fmt(x.asset.value*x.asset.exposure),fmt((x.asset.population||0)*x.asset.exposure),fmt((x.asset.quantity||0)*x.asset.exposure),money(x.aal,lastRisk.currency),pct(x.shareOfAAL)]));
 renderTable('exceedanceTable',['Loss threshold ('+lastRisk.currency+')','Annual exceedance rate','Annual exceedance probability','Return period (years)'],lastRisk.lossExceedance.map(x=>[money(x.lossThreshold,lastRisk.currency),fmt(x.annualExceedanceRate,6),pct(x.annualExceedanceProbability),fmt(x.returnPeriod,2)]));
 renderTable('componentsTable',['Risk component','Value'],Object.entries(lastRisk.riskComponents).map(([k,v])=>[esc(k.replaceAll('_',' ')),typeof v==='number'?fmt(v,6):esc(v)]));
 chart('riskChart',lastRisk.scenarioDetails.map(x=>x.annualizedContribution),'Annualized loss contribution by scenario');
 setStatus('Risk calculation complete. Check scenario exclusivity and event-rate basis before interpretation.',true);busPublish('riskChangesRisk',{annualAverageLoss:lastRisk.annualAverageLoss,currency:lastRisk.currency,priceYear:lastRisk.priceYear,totalAssetValue:lastRisk.totalAssetValue,exposedAssetValue:lastRisk.exposedAssetValue,exposureFraction:lastRisk.exposureFraction,exposedPopulation:lastRisk.exposedPopulation,maximumScenarioLoss:lastRisk.maximumScenarioLoss,scenarioDetails:lastRisk.scenarioDetails,riskComponents:lastRisk.riskComponents,source:'RiskChanges probabilistic risk engine'});document.dispatchEvent(new CustomEvent('masa:risk:loss',{detail:{annualAverageLoss:lastRisk.annualAverageLoss,currency:lastRisk.currency,priceYear:lastRisk.priceYear}}));return model;
}
function runResilience(){
 const capacity={};for(const k of ['anticipation','absorption','adaptation','response','recovery'])capacity[k]={value:Number($(k==='recovery'?'recoveryCapacity':k).value),weight:Number($(k+'W').value)};
 lastRes=E.resilience(capacity,Number($('impact').value),Number($('recoveryDuration').value),Number($('horizon').value));
 $('capacityIndex').textContent=pct(lastRes.capacityIndex);$('serviceIndex').textContent=pct(lastRes.serviceResilienceIndex);
 renderTable('capacityTable',['Capacity dimension','Score','Weight','Weighted contribution'],lastRes.capacityComponents.map(x=>[esc(x.name),pct(x.value),fmt(x.weight,3),pct(x.weighted)]));
 $('resilienceMethod').textContent=lastRes.method;setStatus('Resilience indices calculated. Capacity scores are normalized expert/indicator inputs.',true);busPublish('riskChangesResilience',lastRes);
}
function runMC(){
 // Always calculate against the current editor state; never reuse a stale risk snapshot.
 runRisk();
 const dist=readJSON('distribution'),n=Number($('trials').value),seed=Number($('seed').value);
 lastMC=E.monteCarlo({assets:readJSON('assets'),hazards:readJSON('hazards'),jointEvents:readJSON('joint')},dist,n,seed);
 $('mcMean').textContent=fmt(lastMC.mean);$('mcSd').textContent=fmt(lastMC.sd);$('mcSkew').textContent=fmt(lastMC.skewness,4);$('mcCv').textContent=pct(lastMC.coefficientOfVariation);
 renderTable('mcQuantiles',['Statistic','Annual loss'],Object.entries(lastMC.quantiles).map(([k,v])=>[k.toUpperCase(),fmt(v)]));
 const bins=Array(24).fill(0),lo=lastMC.min,hi=lastMC.max||lo+1;for(const x of lastMC.samples)bins[Math.min(23,Math.floor((x-lo)/(hi-lo||1)*24))]++;
 chart('mcChart',bins,'Monte Carlo annual loss histogram · frequency by bin');
 setStatus('Monte Carlo completed with seeded random generator. Distribution applies a common multiplier to asset values.',true);busPublish('riskChangesUncertainty',{trials:lastMC.trials,seed:lastMC.seed,mean:lastMC.mean,sd:lastMC.sd,coefficientOfVariation:lastMC.coefficientOfVariation,quantiles:lastMC.quantiles,min:lastMC.min,max:lastMC.max,distribution:dist,limitation:'A common multiplier is applied to all asset values; spatially correlated hazard fields and parameter-specific uncertainty are not represented.'});
}
function drawPdf(){
 const d=readJSON('distribution'),stats=E.distributionStats(d),qs={p05:E.distributionQuantile(d,.05),p50:E.distributionQuantile(d,.5),p95:E.distributionQuantile(d,.95)},canvas=$('pdfChart'),ctx=canvas.getContext('2d');
 const w=canvas.width=canvas.clientWidth*devicePixelRatio,h=260*devicePixelRatio;ctx.scale(devicePixelRatio,devicePixelRatio);const W=canvas.clientWidth,H=260,p=36;
 let lo,hi;const t=d.type,q=d.params;
 if(t==='normal'){lo=q.mean-(q.sd||1)*4;hi=q.mean+(q.sd||1)*4;}else if(t==='lognormal'){lo=0;hi=Math.exp(q.mu+4*q.sigma);}else if(t==='uniform'||t==='triangular'){lo=q.min;hi=q.max;}else if(t==='weibull'){lo=0;hi=q.scale*Math.pow(5,1/q.shape);}else if(t==='exponential'){lo=0;hi=q.scale*6;}else{lo=0;hi=1;}
 const pts=Array.from({length:101},(_,i)=>{const x=lo+(hi-lo)*i/100;return [x,E.pdf(d,x)];}),max=Math.max(...pts.map(x=>x[1]).filter(Number.isFinite),1e-12);
 ctx.clearRect(0,0,W,H);ctx.strokeStyle='#35506a';ctx.fillStyle='#a9bfd0';ctx.font='11px system-ui';
 for(let i=0;i<=4;i++){const y=p+(H-2*p)*i/4;ctx.beginPath();ctx.moveTo(p,y);ctx.lineTo(W-12,y);ctx.stroke();}
 ctx.strokeStyle='#64c8d8';ctx.lineWidth=2;ctx.beginPath();pts.forEach((v,i)=>{const x=p+i*(W-2*p)/100,y=H-p-Math.min(Number.isFinite(v[1])?v[1]:max,max)/max*(H-2*p);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);});ctx.stroke();
 $('distStats').innerHTML=[['Mean',fmt(stats.mean,5)],['SD',fmt(stats.sd,5)],['Variance',fmt(stats.variance,5)],['Skewness',fmt(stats.skewness,5)],['Excess kurtosis',fmt(stats.excess_kurtosis,5)],['P05',fmt(qs.p05,5)],['Median / P50',fmt(qs.p50,5)],['P95',fmt(qs.p95,5)]].map(x=>'<div class="metriccard"><small>'+x[0]+'</small><b>'+x[1]+'</b></div>').join('');
 const cc=$('cdfChart'),cx=cc.getContext('2d');cc.width=cc.clientWidth*devicePixelRatio;cc.height=260*devicePixelRatio;cx.scale(devicePixelRatio,devicePixelRatio);const CW=cc.clientWidth,CH=260,pad=36;cx.clearRect(0,0,CW,CH);cx.strokeStyle='#35506a';cx.fillStyle='#a9bfd0';cx.font='11px system-ui';for(let i=0;i<=4;i++){const y=pad+(CH-2*pad)*i/4;cx.beginPath();cx.moveTo(pad,y);cx.lineTo(CW-12,y);cx.stroke();}cx.strokeStyle='#73d5a5';cx.lineWidth=2;cx.beginPath();pts.forEach((v,i)=>{const x=pad+i*(CW-2*pad)/100,y=CH-pad-E.cdf(d,v[0])*(CH-2*pad);if(i)cx.lineTo(x,y);else cx.moveTo(x,y);});cx.stroke();
 setStatus('Distribution density evaluated. PDF values are not probabilities; integrate over an interval to obtain probability.',true);
}
function exportJSON(){
 // Refresh deterministic indices from the current inputs. Monte Carlo is included only if it is current.
 runRisk();runResilience();
 const payload={schema:'MASA-Risk-Resilience-1.0',generatedAt:new Date().toISOString(),model:{assets:readJSON('assets'),hazards:readJSON('hazards'),jointEvents:readJSON('joint')},risk:lastRisk,resilience:lastRes,monteCarlo:lastMC,distribution:readJSON('distribution'),notes:['All example data are illustrative, not observed hazard or asset data.','Scenario frequencies must be mutually exclusive for additive AAL aggregation; do not double-count joint scenarios.','Exposure fractions and vulnerability curves require spatial/model validation.','Monetary values retain the currency and price year supplied by the user.']};
 download('masa-risk-resilience-project.json',JSON.stringify(payload,null,2),'application/json');
}
function download(name,data,type){const a=document.createElement('a'),u=URL.createObjectURL(new Blob([data],{type}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);}
function exportCSV(){runRisk();const rows=[['scenario','annual_frequency','event_loss_'+lastRisk.currency,'annualized_contribution_'+lastRisk.currency],...lastRisk.scenarioDetails.map(x=>[x.id,x.annualFrequency,x.eventLoss,x.annualizedContribution])];download('masa-risk-scenarios.csv',rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\n'),'text/csv');}
function loadExample(){ $('assets').value=JSON.stringify(example.assets,null,2);$('hazards').value=JSON.stringify(example.hazards,null,2);$('joint').value=JSON.stringify(example.jointEvents,null,2);$('distribution').value=JSON.stringify(defaultUncertainty,null,2);lastRisk=null;lastMC=null;lastRes=null;invalidateRisk();invalidateResilience();invalidateUncertainty();setStatus('Illustrative dataset loaded. Previous calculations cleared; recalculate before export.');}
async function readGeoFeatures(id){
 const file=$(id).files&&$(id).files[0];const shared=id==='hazardGeoFile'?sharedGeo.hazard:sharedGeo.assets;if(!file&&!shared)throw Error('Select the '+id+' GeoJSON file or import layers from the shared M.A.S.A. study.');
 const obj=file?JSON.parse(await file.text()):shared;const features=obj.type==='FeatureCollection'?obj.features:obj.type==='Feature'?[obj]:[];
 if(!Array.isArray(features)||!features.length)throw Error('GeoJSON must be a Feature or non-empty FeatureCollection.');
 const valid=features.filter(f=>f&&f.type==='Feature'&&f.geometry);
 if(!valid.length)throw Error('GeoJSON contains no usable feature geometries.');
 const positions=[];const walk=x=>{if(!Array.isArray(x))return;if(x.length>=2&&typeof x[0]==='number'&&typeof x[1]==='number'){positions.push(x);return;}for(const y of x)walk(y);};
 for(const f of valid){if(!window.turf.booleanValid(f))throw Error('Invalid GeoJSON geometry detected. Repair topology before overlay.');walk(f.geometry.coordinates);}
 if(!positions.length||positions.some(p=>!Number.isFinite(p[0])||!Number.isFinite(p[1])||Math.abs(p[0])>180||Math.abs(p[1])>90))throw Error('GeoJSON coordinates must be valid longitude/latitude in EPSG:4326. Reproject other CRSs before import.');
 return valid;
}
function lineExposure(line,hazard){
 const total=window.turf.length(line,{units:'kilometers'});if(total<=0)return 0;
 const blade=window.turf.polygonToLine(hazard),split=window.turf.lineSplit(line,blade);let inside=0;
 for(const seg of split.features){const len=window.turf.length(seg,{units:'kilometers'});if(len<=0)continue;const mid=window.turf.along(seg,len/2,{units:'kilometers'});if(window.turf.booleanPointInPolygon(mid,hazard))inside+=len;}
 return Math.max(0,Math.min(1,inside/total));
}
function spatialExposure(feature,hazard){
 const t=window.turf,g=feature.geometry.type;
 if(g==='Point')return t.booleanPointInPolygon(feature,hazard)?1:0;
 if(g==='MultiPoint')return feature.geometry.coordinates.reduce((n,c)=>n+(t.booleanPointInPolygon(t.point(c),hazard)?1:0),0)/feature.geometry.coordinates.length;
 if(g==='Polygon'||g==='MultiPolygon'){const a=t.area(feature);if(a<=0)return 0;const x=t.intersect(t.featureCollection([feature,hazard]));return x?Math.max(0,Math.min(1,t.area(x)/a)):0;}
 if(g==='LineString')return lineExposure(feature,hazard);
 if(g==='MultiLineString'){const lengths=feature.geometry.coordinates.map(c=>t.length(t.lineString(c),{units:'kilometers'}));const total=lengths.reduce((a,b)=>a+b,0);if(total<=0)return 0;return feature.geometry.coordinates.reduce((a,c,i)=>a+lengths[i]*lineExposure(t.lineString(c),hazard),0)/total;}
 throw Error('Unsupported asset geometry type: '+g);
}
async function runSpatialExposure(){
 if(!window.turf)throw Error('Turf.js is unavailable. Check the network connection or use manual exposure fractions.');
 const hazards=await readGeoFeatures('hazardGeoFile'),assets=await readGeoFeatures('assetGeoFile');
 const polygons=hazards.filter(f=>['Polygon','MultiPolygon'].includes(f.geometry.type));
 if(!polygons.length||polygons.length!==hazards.length)throw Error('Hazard GeoJSON must contain only Polygon / MultiPolygon features.');
 const h=polygons.length===1?polygons[0]:window.turf.union(window.turf.featureCollection(polygons));
 if(!h)throw Error('Could not dissolve hazard polygons. Check geometry validity and overlaps.');
 const field=id=>$(id).value.trim(),valueKey=field('valueField'),currencyKey=field('currencyField'),yearKey=field('yearField'),popKey=field('populationField'),qtyKey=field('quantityField');
 const fallbackCurrency=field('currencyDefault').toUpperCase(),fallbackYear=Number($('yearDefault').value);
 if(!/^[A-Z]{3}$/.test(fallbackCurrency)||!Number.isInteger(fallbackYear)||fallbackYear<1900)throw Error('Fallback currency must be a 3-letter ISO code and price year a valid integer.');
 let missingValues=0;
 const rows=assets.map((f,i)=>{const scoped=sharedGeo.aoi?clipToAOI(f,sharedGeo.aoi):f;if(!scoped)return null;const p=f.properties||{},v=Number(p[valueKey]);if(!Number.isFinite(v)||v<0)missingValues++;const rawId=p.id??f.id??('asset-'+(i+1));return {id:String(rawId),name:String(p.name??p.asset_name??rawId),value:Number.isFinite(v)&&v>=0?v:null,currency:String(p[currencyKey]||fallbackCurrency).toUpperCase(),priceYear:Number.isInteger(Number(p[yearKey]))?Number(p[yearKey]):fallbackYear,exposure:spatialExposure(scoped,h),population:popKey&&Number.isFinite(Number(p[popKey]))?Math.max(0,Number(p[popKey])):0,quantity:qtyKey&&Number.isFinite(Number(p[qtyKey]))?Math.max(0,Number(p[qtyKey])):0};}).filter(Boolean);
 $('assets').value=JSON.stringify(rows,null,2);lastRisk=null;lastMC=null;
 $('geoStatus').textContent='Overlay complete: '+rows.length+' assets processed; '+rows.filter(x=>x.exposure>0).length+' exposed. '+missingValues+' missing / invalid asset values remain null; the risk engine will block calculation until they are completed. Area fractions use geodesic Turf area; line fractions use clipped line length.';
 setStatus('Spatial exposure calculated locally. Review generated asset values, currency and price year before running risk.',true);busPublish('riskChangesExposure',{stage:'spatialExposureCalculated',assetCount:rows.length,exposedAssetCount:rows.filter(x=>x.exposure>0).length,missingValues,assets:rows,aoiApplied:!!sharedGeo.aoi,source:sharedGeo.assets?'Shared M.A.S.A. GIS':'Manual GeoJSON'},);document.dispatchEvent(new CustomEvent('masa:risk:exposure',{detail:{assetCount:rows.length,exposedAssetCount:rows.filter(x=>x.exposure>0).length,missingValues,aoiApplied:!!sharedGeo.aoi}}));
}
function clearCanvas(id){const c=$(id);if(c){const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);}}
function invalidateRisk(){lastRisk=null;lastMC=null;clearCanvas('riskChart');clearCanvas('mcChart');for(const id of ['aal','assetValue','exposedValue','pml','exposureFrac','populationExposure','mcMean','mcSd','mcSkew','mcCv'])if($(id))$(id).textContent='—';for(const id of ['scenarioTable','assetTable','exceedanceTable','componentsTable','mcQuantiles'])if($(id))$(id).innerHTML='';setStatus('Risk inputs changed. Recalculate risk before interpreting or exporting results.');}
function invalidateResilience(){lastRes=null;if($('capacityIndex'))$('capacityIndex').textContent='—';if($('serviceIndex'))$('serviceIndex').textContent='—';if($('capacityTable'))$('capacityTable').innerHTML='';if($('resilienceMethod'))$('resilienceMethod').textContent='';}
function invalidateUncertainty(){lastMC=null;clearCanvas('pdfChart');clearCanvas('cdfChart');clearCanvas('mcChart');if($('distStats'))$('distStats').innerHTML='';if($('mcMean'))$('mcMean').textContent='—';if($('mcSd'))$('mcSd').textContent='—';if($('mcSkew'))$('mcSkew').textContent='—';if($('mcCv'))$('mcCv').textContent='—';if($('mcQuantiles'))$('mcQuantiles').innerHTML='';}
function bind(){
 ['assets','hazards','joint'].forEach(id=>$(id).addEventListener('input',invalidateRisk));
 ['anticipation','anticipationW','absorption','absorptionW','adaptation','adaptationW','response','responseW','recoveryCapacity','recoveryW','impact','recoveryDuration','horizon'].forEach(id=>$(id).addEventListener('input',invalidateResilience));
 ['distribution','trials','seed'].forEach(id=>$(id).addEventListener('input',invalidateUncertainty));
 $('runRisk').onclick=()=>{try{runRisk();}catch(e){setStatus(e.message);}};$('runResilience').onclick=()=>{try{runResilience();}catch(e){setStatus(e.message);}};$('runMC').onclick=()=>{try{runMC();}catch(e){setStatus(e.message);}};$('runPdf').onclick=()=>{try{drawPdf();}catch(e){setStatus(e.message);}};$('exportJson').onclick=()=>{try{exportJSON();}catch(e){setStatus(e.message);}};$('exportCsv').onclick=()=>{try{exportCSV();}catch(e){setStatus(e.message);}};$('loadExample').onclick=loadExample;$('computeExposure').onclick=async()=>{try{await runSpatialExposure();}catch(e){$('geoStatus').textContent=e.message;setStatus(e.message);}};const sharedBtn=$('importSharedGIS');if(sharedBtn)sharedBtn.onclick=async()=>{try{await importSharedGIS();}catch(e){$('geoStatus').textContent=e.message;setStatus(e.message);}};
 $('distType').onchange=()=>{invalidateUncertainty();const examples={normal:{type:'normal',params:{mean:1,sd:.2}},lognormal:{type:'lognormal',params:{mu:0,sigma:.25}},uniform:{type:'uniform',params:{min:.5,max:1.5}},triangular:{type:'triangular',params:{min:.5,mode:1,max:1.5}},weibull:{type:'weibull',params:{shape:2,scale:1}},exponential:{type:'exponential',params:{scale:1}},beta:{type:'beta',params:{alpha:5,beta:2}}};$('distribution').value=JSON.stringify(examples[$('distType').value],null,2);};
 $('runAll').onclick=()=>{try{runRisk();runResilience();runMC();drawPdf();}catch(e){setStatus(e.message);}};
 window.addEventListener('error',e=>setStatus('JavaScript error: '+e.message));
}
bind();loadExample();
})();