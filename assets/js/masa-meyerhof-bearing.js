/* M.A.S.A. geotechnical module — Meyerhof (1963) strip-footing bearing capacity.
 * Scope: general shear, homogeneous dry soil, vertical concentric load, level ground/base.
 * Units: kPa, kN/m3, m, degrees. No settlement or code-specific resistance factors.
 */
(function(root){
  'use strict';
  function calculateMeyerhofStripBearing(input){
    const required=['cohesion_kpa','friction_angle_deg','unit_weight_kn_m3','footing_width_m','foundation_depth_m','factor_of_safety','water_table_below_base_m','applied_gross_pressure_kpa'];
    for(const k of required) if(input[k]===undefined || input[k]===null || !Number.isFinite(Number(input[k]))) throw new Error('Missing or invalid input: '+k);
    const c=Number(input.cohesion_kpa), phi=Number(input.friction_angle_deg), gamma=Number(input.unit_weight_kn_m3), B=Number(input.footing_width_m), D=Number(input.foundation_depth_m), FS=Number(input.factor_of_safety), wt=Number(input.water_table_below_base_m), applied=Number(input.applied_gross_pressure_kpa);
    if(c<0 || gamma<=0 || B<=0 || D<0 || FS<=1 || wt<0 || applied<0) throw new Error('Input outside physical/allowed range.');
    if(phi<0 || phi>45) throw new Error('Friction angle must be between 0 and 45 degrees for this implementation.');
    if(D>B) throw new Error('This implementation restricts embedment depth Df to Df/B <= 1.');
    if(wt<B) throw new Error('Water table must be at least one footing width below the base; groundwater correction is not implemented.');
    const rad=phi*Math.PI/180, t=Math.tan(rad);
    const Nq=phi===0?1:Math.exp(Math.PI*t)*Math.pow(Math.tan(Math.PI/4+rad/2),2);
    const Nc=phi===0?5.14:(Nq-1)/t;
    const Ngamma=phi===0?0:(Nq-1)*Math.tan(1.4*rad);
    const surcharge=gamma*D;
    const cohesionTerm=c*Nc, surchargeTerm=surcharge*Nq, soilWeightTerm=0.5*gamma*B*Ngamma;
    const grossUltimate=cohesionTerm+surchargeTerm+soilWeightTerm;
    const netUltimate=grossUltimate-surcharge;
    const netAllowable=netUltimate/FS;
    const grossAllowable=netAllowable+surcharge;
    const utilization=applied/grossAllowable;
    return {
      method:'Meyerhof (1963) bearing-capacity factors; strip footing; general shear',
      inputs:{cohesion_kpa:c,friction_angle_deg:phi,unit_weight_kn_m3:gamma,footing_width_m:B,foundation_depth_m:D,factor_of_safety:FS,water_table_below_base_m:wt,applied_gross_pressure_kpa:applied},
      factors:{Nc,Nq,Ngamma:Ngamma},
      components_kpa:{cohesion:cohesionTerm,surcharge:surchargeTerm,soil_self_weight:soilWeightTerm},
      surcharge_at_base_kpa:surcharge,
      gross_ultimate_kpa:grossUltimate,
      net_ultimate_kpa:netUltimate,
      net_allowable_kpa:netAllowable,
      gross_allowable_kpa:grossAllowable,
      applied_gross_pressure_kpa:applied,
      bearing_utilization:utilization,
      shear_screening_status:utilization<=1?'within calculated allowable bearing pressure':'exceeds calculated allowable bearing pressure',
      limitations:[
        'Strip footing only; no shape, inclination, eccentricity, slope or layered-soil corrections.',
        'Assumes homogeneous soil, general shear failure, vertical concentric loading and level ground/base.',
        'Groundwater influence is not calculated; water table must be at least B below footing base.',
        'Settlement, differential settlement, liquefaction, cyclic degradation and structural footing design are not assessed.',
        'Use effective-stress parameters for drained analysis; select strength parameters and design factor of safety by the governing project standard.'
      ]
    };
  }
  const api={calculateMeyerhofStripBearing};
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  root.MASAGeotechnicalBearing=api;
})(typeof globalThis!=='undefined'?globalThis:this);
