/* M.A.S.A. — 1D primary consolidation settlement.
 * Layered e-log10(sigma') model; ultimate primary settlement only.
 * Inputs: m, kPa, dimensionless indices and void ratio.
 */
(function(root){
  'use strict';
  function calculatePrimaryConsolidation(input){
    if(!input || !Array.isArray(input.layers) || input.layers.length===0) throw new Error('At least one soil layer is required.');
    const ids=new Set(); let total=0;
    const layers=input.layers.map((layer,index)=>{
      const required=['id','thickness_m','initial_effective_stress_kpa','stress_increment_kpa','preconsolidation_stress_kpa','initial_void_ratio','compression_index','recompression_index'];
      for(const key of required) if(layer[key]===undefined || layer[key]===null || (key!=='id' && !Number.isFinite(Number(layer[key])))) throw new Error('Layer '+(index+1)+': missing or invalid '+key+'.');
      const id=String(layer.id).trim();
      if(!id || ids.has(id)) throw new Error('Layer IDs must be non-empty and unique.');
      ids.add(id);
      const H=Number(layer.thickness_m), s0=Number(layer.initial_effective_stress_kpa), ds=Number(layer.stress_increment_kpa), sp=Number(layer.preconsolidation_stress_kpa), e0=Number(layer.initial_void_ratio), Cc=Number(layer.compression_index), Cr=Number(layer.recompression_index);
      if(H<=0 || s0<=0 || ds<0 || sp<=0 || e0<0 || Cc<=0 || Cr<0 || Cr>Cc) throw new Error('Layer '+id+': parameters outside the physical range (require H>0, σ′0>0, Δσ≥0, e0≥0 and 0≤Cr≤Cc).');
      if(sp + 1e-9 < s0) throw new Error('Layer '+id+': preconsolidation stress must be at least the current effective stress; check OCR and stress history.');
      const sf=s0+ds, denom=1+e0, log10=x=>Math.log(x)/Math.LN10;
      let recompression=0, virgin=0, regime;
      if(ds===0){regime='no stress increment';}
      else if(sf<=sp){recompression=H*Cr/denom*log10(sf/s0);regime='recompression only';}
      else {recompression=H*Cr/denom*log10(sp/s0);virgin=H*Cc/denom*log10(sf/sp);regime=s0<sp?'recompression + virgin compression':'virgin compression';}
      const settlement=recompression+virgin;
      total+=settlement;
      return {id,thickness_m:H,initial_effective_stress_kpa:s0,stress_increment_kpa:ds,final_effective_stress_kpa:sf,preconsolidation_stress_kpa:sp,ocr:sp/s0,regime,recompression_settlement_mm:recompression*1000,virgin_compression_settlement_mm:virgin*1000,total_primary_settlement_mm:settlement*1000};
    });
    return {method:'1D primary consolidation using piecewise e–log10(σ′v) compression curve',settlement_scope:'ultimate primary consolidation; end-of-primary estimate',total_primary_settlement_mm:total*1000,layers,assumptions:['Each layer is represented by a uniform 1D compressibility model with constant Cc, Cr and e0.','Stress increment Δσ is supplied by the user as the average vertical effective stress increase at each layer midpoint.','Preconsolidation stress is interpreted as σ′p and must be ≥ current σ′0.','Primary consolidation is assumed to reach completion; no time-rate calculation is made.'],limitations:['No stress-distribution solver (Boussinesq, 2:1, influence factors or finite elements); calculate and enter Δσ independently.','No coefficient of consolidation Cv, drainage-path, degree-of-consolidation or time-rate analysis.','No secondary compression/creep, destructuration, strain dependency, anisotropy, lateral strain or staged construction.','No groundwater/effective-stress profile generation; σ′0 and Δσ must be geotechnically justified.','Not a substitute for site-specific oedometer interpretation, independent review or project-code design.']};
  }
  const api={calculatePrimaryConsolidation};
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  root.MASAConsolidation=api;
})(typeof globalThis!=='undefined'?globalThis:this);
