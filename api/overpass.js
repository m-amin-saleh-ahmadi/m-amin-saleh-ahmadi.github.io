const {method}=require('../lib/http');
const TAGS={'hospital':['amenity','hospital'],'school':['amenity','school'],'fire_station':['amenity','fire_station'],'police':['amenity','police'],'shelter':['amenity','shelter'],'substation':['power','substation'],'river':['waterway','river']};
module.exports=async(req,res)=>{
 if(!method(req,res,['POST']))return;
 const b=req.body||{},tag=TAGS[b.featureClass],bb=b.bbox;
 if(!tag)return res.status(400).json({error:'Unsupported feature class.'});
 if(!Array.isArray(bb)||bb.length!==4||!bb.every(Number.isFinite)||bb[0]<-180||bb[2]>180||bb[1]<-90||bb[3]>90||bb[0]>=bb[2]||bb[1]>=bb[3])return res.status(400).json({error:'Invalid bbox [west,south,east,north].'});
 const [w,s,e,n]=bb,limit=Math.min(500,Math.max(1,Number(b.limit)||300)),[k,v]=tag;
 const q='[out:json][timeout:25];(node["'+k+'"="'+v+'"]('+s+','+w+','+n+','+e+');way["'+k+'"="'+v+'"]('+s+','+w+','+n+','+e+');relation["'+k+'"="'+v+'"]('+s+','+w+','+n+','+e+'););out center tags '+limit+';';
 try{
  const upstream=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'data='+encodeURIComponent(q)});
  if(!upstream.ok)return res.status(502).json({error:'Overpass returned HTTP '+upstream.status});
  const data=await upstream.json();return res.status(200).json({source:'OpenStreetMap Overpass',count:data.elements?.length||0,elements:(data.elements||[]).slice(0,limit)});
 }catch(e){return res.status(502).json({error:'Overpass unavailable',detail:e.message});}
};