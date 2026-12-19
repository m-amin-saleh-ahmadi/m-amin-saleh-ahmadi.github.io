const {method}=require('../lib/http');
module.exports=async(req,res)=>{
 if(!method(req,res,['GET']))return;
 const source=String(req.query.source||'usgs').toLowerCase();
 try{
  let url;
  if(source==='usgs') url='https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson';
  else if(source==='gdacs'){
   const from=new Date(Date.now()-7*86400000).toISOString().slice(0,10),to=new Date().toISOString().slice(0,10);
   url='https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH?fromdate='+from+'&todate='+to;
  } else return res.status(400).json({error:'Unsupported source. Use usgs or gdacs.'});
  const upstream=await fetch(url,{headers:{'Accept':'application/geo+json, application/json'}});
  if(!upstream.ok)return res.status(502).json({error:source+' provider returned HTTP '+upstream.status});
  const data=await upstream.json();
  res.setHeader('Cache-Control','s-maxage=300, stale-while-revalidate=600');
  return res.status(200).json({source,fetchedAt:new Date().toISOString(),data});
 }catch(e){return res.status(502).json({error:'Hazard feed unavailable',detail:e.message});}
};