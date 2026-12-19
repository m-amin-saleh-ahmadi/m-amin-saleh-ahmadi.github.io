const turf=require('@turf/turf');
const {method}=require('../lib/http');
const asFeatures=(o,label)=>{
 if(!o||typeof o!=='object')throw Error(label+' must be GeoJSON.');
 const fs=o.type==='FeatureCollection'?o.features:o.type==='Feature'?[o]:[{type:'Feature',geometry:o,properties:{}}];
 if(!Array.isArray(fs)||!fs.length||fs.length>5000)throw Error(label+' must contain 1–5,000 features.');
 return fs.filter(f=>f&&f.geometry).map((f,i)=>{if(!turf.booleanValid(f))throw Error(label+' feature '+i+' has invalid geometry.');return f;});
};
const curve=(points,x)=>{
 const p=[...points].map(v=>[Number(v[0]),Number(v[1])]).sort((a,b)=>a[0]-b[0]);
 if(p.length<2||p.some(v=>!Number.isFinite(v[0])||!Number.isFinite(v[1])||v[1]<0||v[1]>1))throw Error('Curve requires at least two finite [intensity, damage ratio 0..1] pairs.');
 if(x<=p[0][0])return p[0][1];if(x>=p[p.length-1][0])return p[p.length-1][1];
 for(let i=0;i<p.length-1;i++){const [x0,y0]=p[i],[x1,y1]=p[i+1];if(x>=x0&&x<=x1)return x1===x0?y1:y0+(y1-y0)*(x-x0)/(x1-x0);}
 return 0;
};
const integralAAL=(rps,losses)=>{
 if(!Array.isArray(rps)||rps.length<2||rps.length!==losses.length)throw Error('At least two matching return-period and loss values are required.');
 const a=rps.map(Number),l=losses.map(Number);
 if(a.some(x=>!Number.isFinite(x)||x<=1)||l.some(x=>!Number.isFinite(x)||x<0))throw Error('Return periods must exceed 1 year; losses must be finite and non-negative.');
 const pairs=a.map((rp,i)=>[rp,l[i]]).sort((x,y)=>x[0]-y[0]);
 if(new Set(pairs.map(x=>x[0])).size!==pairs.length)throw Error('Return periods must be unique.');
 const rp=pairs.map(x=>x[0]),ls=pairs.map(x=>x[1]),p=rp.map(x=>1/x);
 const xp=[0,...p.slice().reverse(),1],yp=[ls[ls.length-1],...ls.slice().reverse(),0];
 let aal=0;for(let i=0;i<xp.length-1;i++)aal+=(xp[i+1]-xp[i])*(yp[i+1]+yp[i])/2;
 return {aal,return_periods:rp,losses:ls,aep:p,axis_probability:xp,axis_loss:yp};
};
function exposedFraction(asset,hazard){
 const g=asset.geometry.type;
 if(g==='Point')return turf.booleanPointInPolygon(asset,hazard)?1:0;
 if(g.includes('Polygon')){
  const x=turf.intersect(turf.featureCollection([asset,hazard]));
  return x?Math.min(1,turf.area(x)/Math.max(turf.area(asset),1e-12)):0;
 }
 if(g.includes('Line')){
  try{
   const split=turf.lineSplit(asset,turf.polygonToLine(hazard));
   let len=0,total=turf.length(asset);
   for(const seg of split.features){const mid=turf.along(seg,turf.length(seg)/2);if(turf.booleanPointInPolygon(mid,hazard))len+=turf.length(seg);}
   return total?Math.min(1,len/total):0;
  }catch(_){return turf.booleanIntersects(asset,hazard)?1:0;}
 }
 return turf.booleanIntersects(asset,hazard)?1:0;
}
module.exports=async(req,res)=>{
 if(!method(req,res,['POST']))return;
 const op=String(req.query.op||'');
 try{
  const b=req.body||{};let out;
  if(op==='exposure'){
   const hazards=asFeatures(b.hazard,'Hazard'),assets=asFeatures(b.elements_at_risk,'Elements-at-Risk');
   if(assets.length>2500)return res.status(413).json({error:'Maximum 2,500 assets per request.'});
   const features=assets.map((asset,i)=>{
    const matches=hazards.map((h,j)=>({hazard_feature:j,fraction:exposedFraction(asset,h),intensity:h.properties?.[b.intensity_field||'intensity'],hazard_id:h.properties?.[b.hazard_id_field||'hazard_id']})).filter(x=>x.fraction>0);
    const vals=matches.map(x=>Number(x.intensity)).filter(Number.isFinite);
    const props={...(asset.properties||{}),asset_index:i,exposed:matches.length>0,exposed_fraction:Math.max(0,...matches.map(x=>x.fraction)),max_intensity:Math.max(0,...vals),hazard_intersections:matches.length,hazard_matches:matches};
    return {...asset,properties:props};
   });
   const summary={asset_count:features.length,exposed_assets:features.filter(x=>x.properties.exposed).length,unexposed_assets:features.filter(x=>!x.properties.exposed).length,exposed_fraction_mean:features.reduce((a,x)=>a+x.properties.exposed_fraction,0)/(features.length||1),method:'Turf geodesic polygon area and line length fractions; points tested by point-in-polygon. Input GeoJSON is assumed EPSG:4326.'};
   out={type:'FeatureCollection',features,summary,stage:'Exposure'};
   if(b.admin){const admins=asFeatures(b.admin,'Administrative boundaries');summary.administrative_aggregation=admins.map((ad,i)=>{const xs=features.filter(f=>turf.booleanIntersects(f,ad));return {admin_index:i,admin_properties:ad.properties||{},asset_count:xs.length,exposed_assets:xs.filter(f=>f.properties.exposed).length};});}
  }else if(op==='loss'){
   const fs=asFeatures(b.exposure,'Exposure');let total=0;
   const features=fs.map((f,i)=>{const p=f.properties||{},intensity=Number(p[b.intensity_field||'max_intensity']||0),value=Number(p[b.value_field||'asset_value']||0),frac=Math.max(0,Math.min(1,Number(p[b.exposed_fraction_field||'exposed_fraction']??1))),dr=curve(b.vulnerability_curve,intensity),loss=value*dr*frac;total+=loss;return {...f,properties:{...p,damage_ratio:dr,loss,loss_method:'asset value × interpolated damage ratio × exposed fraction'}};});
   out={type:'FeatureCollection',features,summary:{asset_count:features.length,total_loss:total,mean_loss:total/(features.length||1),currency:'same as asset_value',stage:'Loss'}};
  }else if(op==='aal'){
   const r=integralAAL(b.return_periods,b.loss_scenarios);out={stage:'Risk',metric:'AAL',...r,method:'Trapezoidal integration of loss versus annual exceedance probability.',endpoint_assumptions:{P0:'Largest-return-period loss held constant to P=0',P1:'Zero loss at P=1; replace with modelled frequent-event loss if material.'}};
  }else if(op==='multihazard'){
   if(!Array.isArray(b.hazards)||!b.hazards.length)throw Error('At least one hazard is required.');
   const hazards=b.hazards.map(h=>({hazard:h.name||'unnamed',...integralAAL(h.return_periods,h.losses)}));
   if(Array.isArray(b.joint_events)&&b.joint_events.length){
    const events=b.joint_events.map((e,i)=>{const freq=Number(e.annual_frequency||0),interaction=Number(e.interaction_loss||0),parts=e.losses||{};if(freq<0||interaction<0||!Number.isFinite(freq+interaction))throw Error('Joint-event frequencies and losses must be non-negative and finite.');const total=interaction+Object.values(parts).reduce((a,x)=>a+Number(x||0),0);return {event_id:i,annual_frequency:freq,losses:parts,interaction_loss:interaction,total_loss:total,expected_annual_contribution:freq*total};});
    out={stage:'Multi-hazard risk',model:'explicit_joint_event_set',joint_expected_annual_loss:events.reduce((a,x)=>a+x.expected_annual_contribution,0),joint_events:events,single_hazard_aal_diagnostics:hazards,note:'Joint event rates must be mutually exclusive or otherwise correctly specified. Model conditional triggering and interactions explicitly; avoid double counting.'};
   }else{
    if((b.model||'independent_additive')!=='independent_additive')throw Error('Dependent/cascading hazards require explicit joint_events.');
    out={stage:'Multi-hazard risk',model:'sum_of_hazard_specific_AALs',total_aal:hazards.reduce((a,x)=>a+x.aal,0),hazards,note:'Additive hazard-specific AAL only; does not model triggering, compound events, overlapping damage or recovery interactions.'};
   }
  }else if(op==='cba'){
   const base=Number(b.baseline_aal),alt=Number(b.alternative_aal),capex=Number(b.capex),opex=Number(b.annual_opex||0),r=Number(b.discount_rate),n=Number(b.years);
   if([base,alt,capex,opex,r,n].some(x=>!Number.isFinite(x))||Math.min(base,alt,capex,opex)<0||r<=-1||n<1||n>100)throw Error('Invalid CBA values.');
   const avoided=Math.max(0,base-alt),pvB=Array.from({length:n},(_,i)=>avoided/(1+r)**(i+1)).reduce((a,x)=>a+x,0),pvO=Array.from({length:n},(_,i)=>opex/(1+r)**(i+1)).reduce((a,x)=>a+x,0),pvC=capex+pvO;
   out={stage:'CBA',avoided_annual_loss:avoided,pv_avoided_losses:pvB,pv_costs:pvC,npv:pvB-pvC,bcr:pvC?pvB/pvC:null,discount_rate:r,years:n,note:'Deterministic constant annual avoided loss; excludes residual value, inflation, uncertainty and non-market co-benefits.'};
  }else if(op==='vulnerability'){
   const curves=b.curves||[],seen=new Set(),report=curves.map((c,i)=>{const key=[c.hazard_type,c.hazard_subtype,c.intensity_unit,c.asset_type,c.region||'global'].join('|'),issues=[];if(seen.has(key))issues.push('duplicate key');seen.add(key);if(!c.hazard_type||!c.hazard_subtype||!c.intensity_unit||!c.asset_type)issues.push('missing hazard or asset taxonomy');if(!c.source)issues.push('missing source citation');try{const p=c.curve.map(x=>[Number(x[0]),Number(x[1])]).sort((a,b)=>a[0]-b[0]);if(p.length<2)issues.push('at least two points required');if(p.some(x=>!Number.isFinite(x[0])||!Number.isFinite(x[1])||x[1]<0||x[1]>1))issues.push('invalid point or damage ratio outside [0,1]');if(p.some((x,j)=>j&&x[0]<=p[j-1][0]))issues.push('intensity must strictly increase');if(p.some((x,j)=>j&&x[1]<p[j-1][1]))issues.push('damage ratio non-monotonic');}catch(_){issues.push('curve must be numeric pairs');}return {index:i,valid:!issues.length,issues};});
   out={curve_count:report.length,valid_count:report.filter(x=>x.valid).length,invalid_count:report.filter(x=>!x.valid).length,curves:report,note:'Structural checks only; a valid curve is not scientifically validated. Verify region, units, asset taxonomy, calibration and source licence.'};
  }else if(op==='inasafe'){
   const hazards=asFeatures(b.hazard,'Hazard'),assets=asFeatures(b.exposure,'Exposure'),curves=b.curves||{},features=assets.map((f,i)=>{const p=f.properties||{},hits=hazards.filter(h=>turf.booleanIntersects(f,h)),intensity=Math.max(0,...hits.map(h=>Number(h.properties?.[b.intensity_field||'depth_m']||0)).filter(Number.isFinite)),type=String(p[b.asset_type_field||'asset_type']||'default'),c=curves[type]||curves.default;if(!c)throw Error('No impact function for asset type '+type);const dr=curve(c,intensity),affected=intensity>=Number(b.threshold||0)&&dr>0;return {...f,properties:{...p,scenario_intensity:intensity,damage_ratio:dr,affected,impact_function:type}};});
   out={type:'FeatureCollection',features,summary:{exposure_features:features.length,affected_features:features.filter(f=>f.properties.affected).length,by_asset_type:features.reduce((a,f)=>{const k=f.properties.impact_function;a[k]=(a[k]||0)+Number(f.properties.affected);return a;},{})},compatibility:'InaSAFE-compatible scenario calculation; not the official InaSAFE QGIS runtime.'};
  }else if(op==='aggregate'){
   const fs=asFeatures(b.results,'Results'),admins=asFeatures(b.admin,'Administrative boundaries'),fields=b.value_fields||[];
   out={type:'FeatureCollection',features:admins.map((ad,i)=>{const xs=fs.filter(f=>turf.booleanIntersects(f,ad)),sums={};for(const k of fields)sums[k]=xs.reduce((a,f)=>a+Number(f.properties?.[k]||0),0);return {type:'Feature',geometry:ad.geometry,properties:{...(ad.properties||{}),admin_index:i,intersecting_assets:xs.length,...sums}};})};
  }else return res.status(400).json({error:'Unknown operation. Use exposure, loss, aal, multihazard, cba, vulnerability, inasafe or aggregate.'});
  res.setHeader('Cache-Control','no-store');return res.status(200).json(out);
 }catch(e){return res.status(422).json({error:e.message||'Risk calculation failed'});}
};