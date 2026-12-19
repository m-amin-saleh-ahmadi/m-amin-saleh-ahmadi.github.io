const {method,validGeometry}=require('../lib/http');
module.exports=async(req,res)=>{
 if(!method(req,res,['POST']))return;
 const b=req.body||{};
 if(!validGeometry(b.geometry))return res.status(400).json({error:'Provide a valid Polygon or MultiPolygon AOI in EPSG:4326.'});
 const provider=String(b.provider||'copernicus').toLowerCase();
 const endpoints={
  copernicus:{url:'https://stac.dataspace.copernicus.eu/v1/search',collections:['sentinel-1-grd','sentinel-2-l2a','sentinel-1-rtc']},
  earth_search:{url:'https://earth-search.aws.element84.com/v1/search',collections:['sentinel-1-grd','sentinel-2-l2a','landsat-c2-l2','cop-dem-glo-30']},
  planetary_computer:{url:'https://planetarycomputer.microsoft.com/api/stac/v1/search',collections:['sentinel-2-l2a','landsat-c2-l2','cop-dem-glo-30','era5-pds']}
 };
 const config=endpoints[provider];if(!config)return res.status(400).json({error:'Provider must be copernicus, earth_search or planetary_computer.'});
 if(!config.collections.includes(b.collection))return res.status(400).json({error:'Collection not enabled for provider '+provider+'.'});
 const start=String(b.start||''),end=String(b.end||'');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(start)||!/^\d{4}-\d{2}-\d{2}$/.test(end)||start>end)return res.status(400).json({error:'Invalid date range.'});
 const limit=Math.min(50,Math.max(1,Number(b.limit)||10));
 try{
  const upstream=await fetch(config.url,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/geo+json'},body:JSON.stringify({collections:[b.collection],intersects:b.geometry,datetime:start+'/'+end,limit})});
  if(!upstream.ok)return res.status(502).json({error:provider+' STAC returned HTTP '+upstream.status});
  const data=await upstream.json();res.setHeader('Cache-Control','s-maxage=120, stale-while-revalidate=300');
  return res.status(200).json({provider,collection:b.collection,numberReturned:data.features?.length||0,features:data.features||[],links:data.links||[],context:data.context||null});
 }catch(e){return res.status(502).json({error:'STAC provider unavailable',detail:e.message});}
};