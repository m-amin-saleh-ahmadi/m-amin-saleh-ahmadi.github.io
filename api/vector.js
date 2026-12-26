const turf=require('@turf/turf');
const {method,validGeometry}=require('../lib/http');
module.exports=(req,res)=>{
 if(!method(req,res,['POST']))return;
 const b=req.body||{},fc=b.geojson,op=b.operation;
 if(!fc||!Array.isArray(fc.features)||fc.features.length>2500)return res.status(400).json({error:'Provide a FeatureCollection with at most 2,500 features.'});
 try{
  let result;
  if(op==='clip'){
   if(!validGeometry(b.aoi))return res.status(400).json({error:'AOI must be a valid Polygon or MultiPolygon.'});
   const poly={type:'Feature',properties:{},geometry:b.aoi},features=[];
   for(const f of fc.features){
    if(!f?.geometry)continue;
    try{
     if(f.geometry.type.includes('Polygon')){const x=turf.intersect(turf.featureCollection([f,poly]));if(x){x.properties={...(f.properties||{})};features.push(x);}}
     else if(f.geometry.type.includes('Point')){if(turf.booleanPointInPolygon(f,poly))features.push(f);}
     else if(f.geometry.type.includes('Line')){const split=turf.lineSplit(f,turf.polygonToLine(poly));for(const seg of split.features){const mid=turf.along(seg,turf.length(seg)/2);if(turf.booleanPointInPolygon(mid,poly)){seg.properties={...(f.properties||{})};features.push(seg);}}}
     else if(turf.booleanIntersects(f,poly))features.push(f);
    }catch(_){}
   }
   result={type:'FeatureCollection',features};
  } else if(op==='buffer'){
   const distance=Number(b.distance),units=b.units||'kilometers';
   if(!Number.isFinite(distance)||distance<=0||distance>100)return res.status(400).json({error:'Buffer distance must be >0 and ≤100.'});
   result={type:'FeatureCollection',features:fc.features.map(f=>turf.buffer(f,distance,{units})).filter(Boolean)};
  } else if(op==='dissolve'){
   if(!fc.features.length)return res.status(400).json({error:'No features to dissolve.'});
   const union=turf.union(turf.featureCollection(fc.features));result={type:'FeatureCollection',features:union?[union]:[]};
  } else if(op==='stats'){
   const key=String(b.field||''),vals=key?fc.features.map(f=>Number(f.properties?.[key])).filter(Number.isFinite):[];
   result={featureCount:fc.features.length,geometryTypes:fc.features.reduce((a,f)=>(a[f.geometry?.type||'unknown']=(a[f.geometry?.type||'unknown']||0)+1,a),{}),numericField:key||null,validValues:vals.length,sum:vals.reduce((a,x)=>a+x,0),mean:vals.length?vals.reduce((a,x)=>a+x,0)/vals.length:null,totalAreaKm2:fc.features.reduce((a,f)=>{try{return a+turf.area(f)/1e6}catch(_){return a}},0),totalLengthKm:fc.features.reduce((a,f)=>{try{return a+turf.length(f,{units:'kilometers'})}catch(_){return a}},0)};
  } else return res.status(400).json({error:'Supported operations: clip, buffer, dissolve, stats.'});
  return res.status(200).json({operation:op,result,processedAt:new Date().toISOString(),method:'Turf.js geodesic vector operations; input coordinates interpreted as WGS84.'});
 }catch(e){return res.status(422).json({error:'Vector operation failed',detail:e.message});}
};