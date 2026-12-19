const {method,validGeometry}=require('../lib/http');
module.exports=async(req,res)=>{
 if(!method(req,res,['POST']))return;
 const b=req.body||{},year=Number(b.year||2025);
 if(!validGeometry(b.geometry))return res.status(400).json({error:'Provide a valid Polygon or MultiPolygon AOI in EPSG:4326.'});
 if(!Number.isInteger(year)||year<2015||year>2030)return res.status(400).json({error:'WorldPop year must be between 2015 and 2030.'});
 try{
  const upstream=await fetch('https://api.worldpop.org/v3/population',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({geojson:{type:'Feature',properties:{},geometry:b.geometry},year})});
  if(!upstream.ok)return res.status(502).json({error:'WorldPop returned HTTP '+upstream.status});
  const data=await upstream.json();return res.status(200).json({provider:'WorldPop v3',year,response:data});
 }catch(e){return res.status(502).json({error:'WorldPop unavailable',detail:e.message});}
};