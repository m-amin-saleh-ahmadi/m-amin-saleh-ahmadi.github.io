/* M.A.S.A. — immediate elastic settlement, flexible circular footing.
 * Homogeneous, isotropic, linear-elastic, elastic half-space; uniform
 * vertical pressure over a circular area at ground surface; center settlement.
 * SI-compatible geotechnical units: kPa, m, kN/m3 not used, kPa modulus.
 */
(function(root){
 'use strict';
 function calculateCircularElasticSettlement(input){
  if(!input || typeof input!=='object') throw new Error('Input object is required.');
  const q=Number(input.net_contact_pressure_kpa), a=Number(input.radius_m), E=Number(input.young_modulus_kpa), nu=Number(input.poisson_ratio);
  if(!Number.isFinite(q)||q<0) throw new Error('Net contact pressure must be finite and non-negative.');
  if(!Number.isFinite(a)||a<=0) throw new Error('Footing radius must be positive.');
  if(!Number.isFinite(E)||E<=0) throw new Error('Young modulus must be positive and use kPa.');
  if(!Number.isFinite(nu)||nu<0||nu>0.5) throw new Error('Poisson ratio must be between 0 and 0.5.');
  const diameter=2*a, settlementM=(2*q*a*(1-nu*nu))/E;
  return {
   method:'Boussinesq elastic half-space solution for center displacement beneath a uniformly loaded flexible circular area',
   location:'center of circular footing at ground surface',
   inputs:{net_contact_pressure_kpa:q,radius_m:a,diameter_m:diameter,young_modulus_kpa:E,poisson_ratio:nu},
   total_immediate_elastic_settlement_mm:settlementM*1000,
   equation:'s0 = 2 q a (1 - ν²) / E = q D (1 - ν²) / E',
   assumptions:['Homogeneous, isotropic, linear-elastic soil half-space with constant Young modulus E and Poisson ratio ν.','Flexible circular footing at ground surface carrying uniform vertical net contact pressure.','Output is vertical displacement at the center; it is not the rigid-footing average settlement.','Small-strain elastic response; q is net contact pressure at the soil surface.'],
   limitations:['Circular footing only; no rectangular/strip/irregular geometry or shape/rigidity/embedment correction.','Homogeneous half-space only; no layered-soil integration or finite compressible-layer correction.','No stress-dependent modulus, nonlinear soil response, anisotropy, groundwater, consolidation or creep.','No eccentricity, inclination, horizontal load, rocking, footing structural flexibility or interaction with adjacent foundations.','No automatic calculation of net contact pressure from structural loads or excavation relief.','Use representative service-strain modulus from appropriate site-specific testing; correlations need project-specific judgment.','Not a code-compliant foundation design or a substitute for independent geotechnical review.']
  };
 }
 const api={calculateCircularElasticSettlement};
 if(typeof module!=='undefined'&&module.exports) module.exports=api;
 root.MASAElasticSettlement=api;
})(typeof globalThis!=='undefined'?globalThis:this);
